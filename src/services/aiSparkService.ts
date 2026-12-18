import {
  clampStars,
  evaluateStoryLocally,
  generateLocalSparks,
} from '../engine/evaluator'
import type {
  CategoryEvaluation,
  CefrLevel,
  EvaluationCategoryId,
  GameModeId,
  GrammarIssue,
  SelectedCard,
  StoryEvaluation,
  StoryGenreId,
} from '../types'

// ---------------------------------------------------------------------------
// Public Types
// ---------------------------------------------------------------------------

export interface SparkResult {
  sparks: string[]
  encouragement: string
  source: 'ai' | 'local'
}

export interface RequestCreativeSparksParams {
  workerUrl?: string
  storyText: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  level: CefrLevel
  genres?: StoryGenreId[]
}

export interface RequestEnhancedEvaluationParams {
  workerUrl?: string
  storyText: string
  title: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  level: CefrLevel
  genres?: StoryGenreId[]
}

// ---------------------------------------------------------------------------
// Internal Validation & Serialization Helpers
// ---------------------------------------------------------------------------

const SPARK_TIMEOUT_MS = 12_000
const EVALUATE_TIMEOUT_MS = 18_000

const VALID_ISSUE_KINDS: ReadonlySet<GrammarIssue['kind']> = new Set([
  'grammar',
  'mechanics',
  'style',
  'sense',
])

const VALID_CATEGORY_IDS: ReadonlySet<EvaluationCategoryId> = new Set([
  'card_mastery',
  'story_sense',
  'grammar_accuracy',
  'vocabulary_spark',
  'imagination_twists',
  'show_dont_tell',
  'voice_style',
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function normalizeWorkerBaseUrl(workerUrl?: string): string | null {
  const trimmed = workerUrl?.trim()
  if (!trimmed) return null
  if (!/^https?:\/\/.+/i.test(trimmed)) return null
  return trimmed.replace(/\/+$/, '')
}

function serializeCardsForWorker(selectedCards: SelectedCard[]) {
  return selectedCards.map((item) => ({
    id: item.card.id,
    category: item.category,
    text: item.customWildText?.trim() || item.card.text || null,
    promptHint: item.card.promptHint ?? null,
    voice: item.card.voice,
    wildcard: item.card.wildcard,
    tags: item.card.tags,
  }))
}

async function postJsonWithTimeout(
  url: string,
  payload: Record<string, unknown>,
  timeoutMs: number
): Promise<unknown> {
  const controller = new AbortController()
  const timeoutId = globalThis.setTimeout(() => {
    controller.abort()
  }, timeoutMs)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`Worker responded with HTTP ${response.status}`)
    }

    return (await response.json()) as unknown
  } finally {
    globalThis.clearTimeout(timeoutId)
  }
}

function extractValidStrings(value: unknown, maxCount: number): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const item of value) {
    if (isNonEmptyString(item)) {
      const cleaned = item.trim()
      if (!out.includes(cleaned)) {
        out.push(cleaned)
      }
    }
    if (out.length >= maxCount) break
  }
  return out
}

function parseAiGrammarIssues(value: unknown): GrammarIssue[] {
  if (!Array.isArray(value)) return []
  const parsed: GrammarIssue[] = []
  const seen = new Set<string>()

  for (const raw of value) {
    if (!isRecord(raw)) continue
    const excerpt = isNonEmptyString(raw.excerpt) ? raw.excerpt.trim() : ''
    const suggestion = isNonEmptyString(raw.suggestion) ? raw.suggestion.trim() : ''
    const explanation = isNonEmptyString(raw.explanation) ? raw.explanation.trim() : ''
    const rawKind = typeof raw.kind === 'string' ? raw.kind.trim() : 'grammar'
    const kind: GrammarIssue['kind'] = VALID_ISSUE_KINDS.has(
      rawKind as GrammarIssue['kind']
    )
      ? (rawKind as GrammarIssue['kind'])
      : 'grammar'

    if (!excerpt || !suggestion || !explanation) continue
    const key = `${kind}::${excerpt.toLowerCase()}::${suggestion.toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)

    parsed.push({ excerpt, suggestion, explanation, kind })
    if (parsed.length >= 12) break
  }

  return parsed
}

function mergeGrammarIssues(
  aiIssues: GrammarIssue[],
  localIssues: GrammarIssue[]
): GrammarIssue[] {
  const merged: GrammarIssue[] = []
  const seen = new Set<string>()

  const pushUnique = (issue: GrammarIssue) => {
    const key = `${issue.excerpt.toLowerCase()}::${issue.suggestion.toLowerCase()}`
    if (seen.has(key)) return
    seen.add(key)
    merged.push(issue)
  }

  for (const issue of aiIssues) {
    pushUnique(issue)
  }
  // Keep critical local mechanics/sense catches that AI might skip
  for (const issue of localIssues) {
    if (merged.length >= 12) break
    if (issue.kind === 'sense' || issue.kind === 'mechanics' || aiIssues.length === 0) {
      pushUnique(issue)
    }
  }

  return merged.slice(0, 12)
}

interface RawAiCategoryPatch {
  id: EvaluationCategoryId
  stars: 1 | 2 | 3 | 4 | 5
  summary?: string
  tip?: string
}

function parseAiCategories(value: unknown): Map<EvaluationCategoryId, RawAiCategoryPatch> {
  const map = new Map<EvaluationCategoryId, RawAiCategoryPatch>()
  if (!Array.isArray(value)) return map

  for (const raw of value) {
    if (!isRecord(raw)) continue
    const rawId = typeof raw.id === 'string' ? raw.id.trim() : ''
    if (!VALID_CATEGORY_IDS.has(rawId as EvaluationCategoryId)) continue
    const id = rawId as EvaluationCategoryId

    const rawStars =
      typeof raw.stars === 'number' && Number.isFinite(raw.stars)
        ? raw.stars
        : null
    if (rawStars === null) continue

    map.set(id, {
      id,
      stars: clampStars(rawStars),
      summary: isNonEmptyString(raw.summary) ? raw.summary.trim() : undefined,
      tip: isNonEmptyString(raw.tip) ? raw.tip.trim() : undefined,
    })
  }

  return map
}

// ---------------------------------------------------------------------------
// 1. Creative Sparks Service (AI Worker + Instant Local Fallback)
// ---------------------------------------------------------------------------

export async function requestCreativeSparks(
  params: RequestCreativeSparksParams
): Promise<SparkResult> {
  const { workerUrl, storyText, selectedCards, modeId, level, genres } = params
  const localFallback = generateLocalSparks({
    storyText,
    selectedCards,
    modeId,
    level,
    genres,
  })

  const baseUrl = normalizeWorkerBaseUrl(workerUrl)
  if (!baseUrl) {
    return {
      ...localFallback,
      source: 'local',
    }
  }

  try {
    const data = await postJsonWithTimeout(
      `${baseUrl}/api/spark`,
      {
        storyText,
        selectedCards: serializeCardsForWorker(selectedCards),
        modeId,
        level,
        genres: genres ?? [],
      },
      SPARK_TIMEOUT_MS
    )

    if (!isRecord(data)) {
      return { ...localFallback, source: 'local' }
    }

    const aiSparks = extractValidStrings(data.sparks, 3)
    if (aiSparks.length === 0) {
      return { ...localFallback, source: 'local' }
    }

    // Pad gracefully if the worker returned fewer than 3 sparks
    const sparks = [...aiSparks]
    for (const fallbackSpark of localFallback.sparks) {
      if (sparks.length >= 3) break
      if (!sparks.includes(fallbackSpark)) {
        sparks.push(fallbackSpark)
      }
    }

    const encouragement = isNonEmptyString(data.encouragement)
      ? data.encouragement.trim()
      : localFallback.encouragement

    return {
      sparks: sparks.slice(0, 3),
      encouragement,
      source: 'ai',
    }
  } catch {
    return {
      ...localFallback,
      source: 'local',
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Enhanced Story Evaluation Service (Local Baseline + AI Semantic Merge)
// ---------------------------------------------------------------------------

export async function requestEnhancedEvaluation(
  params: RequestEnhancedEvaluationParams
): Promise<StoryEvaluation> {
  const { workerUrl, storyText, title, selectedCards, modeId, level, genres } = params

  // Always compute deterministic local baseline first
  const localBaseline = evaluateStoryLocally({
    storyText,
    title,
    selectedCards,
    modeId,
    level,
    genres,
  })

  const baseUrl = normalizeWorkerBaseUrl(workerUrl)
  if (!baseUrl) {
    return localBaseline
  }

  try {
    const data = await postJsonWithTimeout(
      `${baseUrl}/api/evaluate`,
      {
        storyText,
        title,
        selectedCards: serializeCardsForWorker(selectedCards),
        modeId,
        level,
        genres: genres ?? [],
        localChecks: {
          wordCount: localBaseline.wordCount,
          sentenceCount: localBaseline.sentenceCount,
          newWordsSinceLastCard: localBaseline.newWordsSinceLastCard,
          cardChecks: localBaseline.cardChecks,
        },
      },
      EVALUATE_TIMEOUT_MS
    )

    if (!isRecord(data)) {
      return localBaseline
    }

    const aiCategoryMap = parseAiCategories(data.categories)
    const aiSenseSummary = isNonEmptyString(data.senseSummary)
      ? data.senseSummary.trim()
      : null
    const aiEncouragement = isNonEmptyString(data.encouragement)
      ? data.encouragement.trim()
      : null

    // Require meaningful AI content before marking source as 'ai'
    if (aiCategoryMap.size === 0 && !aiSenseSummary && !aiEncouragement) {
      return localBaseline
    }

    // Merge all 7 canonical categories, preserving exact labels/medals and enforcing earnedMedal === (stars === 5)
    const mergedCategories: CategoryEvaluation[] = localBaseline.categories.map(
      (baseCat) => {
        const aiPatch = aiCategoryMap.get(baseCat.id)
        if (!aiPatch) {
          return {
            ...baseCat,
            earnedMedal: baseCat.stars === 5,
          }
        }

        // Guard card_mastery so AI never awards 5 stars when deterministic card checks found missing cards or non-exact phrases
        let finalStars: 1 | 2 | 3 | 4 | 5 = aiPatch.stars
        if (baseCat.id === 'card_mastery' && localBaseline.cardChecks.length > 0) {
          const allDetected = localBaseline.cardChecks.every((c) => c.detected)
          const allPhrasesExact = localBaseline.cardChecks
            .filter((c) => c.category === 'phrases')
            .every((c) => c.exactMatch === true)
          if ((!allDetected || !allPhrasesExact) && finalStars === 5) {
            finalStars = 4
          }
        }

        return {
          id: baseCat.id,
          label: baseCat.label,
          medalName: baseCat.medalName,
          medalEmoji: baseCat.medalEmoji,
          stars: finalStars,
          earnedMedal: finalStars === 5,
          summary: aiPatch.summary ?? baseCat.summary,
          tip: aiPatch.tip ?? baseCat.tip,
        }
      }
    )

    const overallStars =
      Math.round(
        (mergedCategories.reduce((sum, c) => sum + c.stars, 0) /
          mergedCategories.length) *
          10
      ) / 10
    const totalMedals = mergedCategories.filter((c) => c.earnedMedal).length

    const aiIssues = parseAiGrammarIssues(data.grammarIssues)
    const mergedIssues = mergeGrammarIssues(aiIssues, localBaseline.grammarIssues)

    const aiSparks = extractValidStrings(data.nextSparks, 3)
    const nextSparks =
      aiSparks.length >= 3
        ? aiSparks.slice(0, 3)
        : [
            ...aiSparks,
            ...localBaseline.nextSparks.filter((s) => !aiSparks.includes(s)),
          ].slice(0, 3)

    return {
      level: localBaseline.level,
      overallStars,
      totalMedals,
      categories: mergedCategories,
      cardChecks: localBaseline.cardChecks,
      grammarIssues: mergedIssues,
      wordCount: localBaseline.wordCount,
      sentenceCount: localBaseline.sentenceCount,
      uniqueWordRatio: localBaseline.uniqueWordRatio,
      newWordsSinceLastCard: localBaseline.newWordsSinceLastCard,
      senseSummary: aiSenseSummary ?? localBaseline.senseSummary,
      encouragement: aiEncouragement ?? localBaseline.encouragement,
      nextSparks,
      source: 'ai',
      evaluatedAt: new Date().toISOString(),
    }
  } catch {
    return localBaseline
  }
}
