/**
 * Mr TeacherDan's Imaginarium Machine — AI Spark & Story Evaluation Worker
 *
 * Stateless Cloudflare Worker proxy for the Google Gemini REST API.
 * - Keeps GEMINI_API_KEY strictly server-side via Wrangler secrets.
 * - Enforces CORS allowlist, 32 KB request size cap, structured JSON logging,
 *   timeout guards, and strict schema validation / star clamping.
 */

export interface Env {
  /** Provided via `npx wrangler secret put GEMINI_API_KEY` (or `.dev.vars` locally). */
  GEMINI_API_KEY: string;
  /** Optional model override from wrangler.jsonc `vars`. Defaults to `gemini-2.5-flash`. */
  GEMINI_MODEL?: string;
  /** Comma-separated list of permitted browser origins. */
  ALLOWED_ORIGINS?: string;
}

type CefrLevel = "A1" | "A2" | "B1" | "B2";

type EvaluationCategoryId =
  | "card_mastery"
  | "story_sense"
  | "grammar_accuracy"
  | "vocabulary_spark"
  | "imagination_twists"
  | "show_dont_tell"
  | "voice_style";

type GrammarIssueKind = "grammar" | "mechanics" | "style" | "sense";

type StarRating = 1 | 2 | 3 | 4 | 5;

interface SparkCardInput {
  category: string;
  text: string | null;
  promptHint?: string;
}

interface SparkRequestBody {
  modeId: string;
  cefrLevel: CefrLevel;
  storyText: string;
  cards: SparkCardInput[];
  genres?: string[];
}

interface SparkResponseBody {
  sparks: [string, string, string];
  encouragement: string;
}

interface EvaluateCardInput {
  category: string;
  text: string | null;
  voice?: string | null;
}

interface EvaluateRequestBody {
  modeId: string;
  cefrLevel: CefrLevel;
  title: string;
  storyText: string;
  cards: EvaluateCardInput[];
}

interface EvaluatedCategoryOutput {
  id: EvaluationCategoryId;
  stars: StarRating;
  summary: string;
  tip: string;
}

interface GrammarIssueOutput {
  excerpt: string;
  suggestion: string;
  explanation: string;
  kind: GrammarIssueKind;
}

interface EvaluateResponseBody {
  categories: EvaluatedCategoryOutput[];
  grammarIssues: GrammarIssueOutput[];
  senseSummary: string;
  encouragement: string;
  nextSparks: [string, string, string];
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
    finishReason?: string;
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

interface CorsResolution {
  allowed: boolean;
  allowOriginHeader: string | null;
}

const SERVICE_NAME = "imaginarium-ai-spark";
const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";
const DEFAULT_ALLOWED_ORIGINS = [
  "https://mecidesign.com",
  "https://mecidan-design.github.io",
  "http://localhost:5173",
  "http://localhost:3001",
] as const;

const MAX_BODY_BYTES = 32 * 1024; // 32 KB hard limit
const GEMINI_TIMEOUT_MS = 25_000;
const MAX_CARDS_PER_REQUEST = 25;
const MAX_GRAMMAR_ISSUES = 6;

const VALID_CEFR_LEVELS: readonly CefrLevel[] = ["A1", "A2", "B1", "B2"];

const EVALUATION_CATEGORY_IDS: readonly EvaluationCategoryId[] = [
  "card_mastery",
  "story_sense",
  "grammar_accuracy",
  "vocabulary_spark",
  "imagination_twists",
  "show_dont_tell",
  "voice_style",
];

const VALID_GRAMMAR_ISSUE_KINDS: readonly GrammarIssueKind[] = [
  "grammar",
  "mechanics",
  "style",
  "sense",
];

const CEFR_RUBRIC_HINTS: Record<CefrLevel, string> = {
  A1: "A1 Explorer (beginner, ~35+ words): celebrate short, clear sentences, basic past/present verbs, and essential everyday words. Keep feedback ultra-simple and encouraging.",
  A2: "A2 Adventurer (elementary, ~65+ words): expect connected events with basic connectors (and, but, because, then, suddenly), simple past narrative, and clear feelings. Keep feedback warm and easy to read.",
  B1: "B1 Chronicler (intermediate, ~110+ words): expect cohesive paragraphs, cause-and-effect, dialogue or character reactions, varied connectors, and satisfying plot twists.",
  B2: "B2 Grand Author (upper-intermediate, ~165+ words): expect vivid imagery, strong show-don't-tell, rich vocabulary, nuanced voice/tone, and well-crafted pacing.",
};

const CATEGORY_FALLBACKS: Record<
  EvaluationCategoryId,
  { summary: string; tip: string }
> = {
  card_mastery: {
    summary: "You wove your Imaginarium cards into the adventure with care.",
    tip: "Try giving each card an active role that changes what happens next.",
  },
  story_sense: {
    summary: "Your story moves from scene to scene in a clear, readable way.",
    tip: "Check that every jump in time or place has a short bridge sentence so readers follow along.",
  },
  grammar_accuracy: {
    summary: "Your sentences communicate your ideas clearly for your level.",
    tip: "Read your story aloud once to catch verb tenses, articles, or missing punctuation.",
  },
  vocabulary_spark: {
    summary: "You chose expressive words that bring your story world to life.",
    tip: "Swap one everyday verb or adjective for a sharper, more surprising word.",
  },
  imagination_twists: {
    summary: "Your imagination shines with fun ideas and playful energy.",
    tip: "Add one unexpected detail or surprise turn right before the ending.",
  },
  show_dont_tell: {
    summary: "You let readers picture moments in the scene.",
    tip: "Instead of only naming a feeling, show a character's face, voice, or action.",
  },
  voice_style: {
    summary: "Your storyteller voice feels lively and engaging.",
    tip: "Keep your narrator's perspective (I vs. he/she) steady from start to finish.",
  },
};

// ---------------------------------------------------------------------------
// Structured Logging Helpers (no secrets, no module-level mutable state)
// ---------------------------------------------------------------------------

function logInfo(event: string, fields: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      level: "info",
      service: SERVICE_NAME,
      event,
      timestamp: new Date().toISOString(),
      ...fields,
    })
  );
}

function logError(event: string, fields: Record<string, unknown>): void {
  console.error(
    JSON.stringify({
      level: "error",
      service: SERVICE_NAME,
      event,
      timestamp: new Date().toISOString(),
      ...fields,
    })
  );
}

// ---------------------------------------------------------------------------
// CORS & Response Helpers
// ---------------------------------------------------------------------------

function parseAllowedOrigins(raw?: string): ReadonlySet<string> {
  if (!raw || raw.trim().length === 0) {
    return new Set<string>(DEFAULT_ALLOWED_ORIGINS);
  }
  const parsed = raw
    .split(",")
    .map((entry) => entry.trim().replace(/\/+$/, ""))
    .filter((entry) => entry.length > 0);
  return new Set<string>(parsed.length > 0 ? parsed : DEFAULT_ALLOWED_ORIGINS);
}

function resolveCors(request: Request, env: Env): CorsResolution {
  const originHeader = request.headers.get("Origin");
  if (!originHeader) {
    // Non-browser client (curl, health monitor, direct navigation)
    return { allowed: true, allowOriginHeader: null };
  }

  const normalizedOrigin = originHeader.trim().replace(/\/+$/, "");
  const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);

  if (allowedOrigins.has("*")) {
    return { allowed: true, allowOriginHeader: "*" };
  }

  if (allowedOrigins.has(normalizedOrigin)) {
    return { allowed: true, allowOriginHeader: normalizedOrigin };
  }

  // Allow `Origin: null` for offline single-file HTML demos opened via file://
  // (stateless API: no cookies or Access-Control-Allow-Credentials header).
  if (normalizedOrigin === "null") {
    return { allowed: true, allowOriginHeader: "null" };
  }

  return { allowed: false, allowOriginHeader: null };
}

function buildCorsHeaders(cors: CorsResolution, requestId: string): Headers {
  const headers = new Headers();
  headers.set("Vary", "Origin");
  headers.set("X-Request-Id", requestId);
  if (cors.allowOriginHeader) {
    headers.set("Access-Control-Allow-Origin", cors.allowOriginHeader);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return headers;
}

function jsonResponse(
  payload: unknown,
  status: number,
  cors: CorsResolution,
  requestId: string
): Response {
  const headers = buildCorsHeaders(cors, requestId);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(payload), { status, headers });
}

function errorResponse(
  message: string,
  status: number,
  cors: CorsResolution,
  requestId: string,
  code?: string
): Response {
  return jsonResponse(
    {
      ok: false,
      error: message,
      ...(code ? { code } : {}),
      requestId,
    },
    status,
    cors,
    requestId
  );
}

// ---------------------------------------------------------------------------
// Bounded Request Body Reader (32 KB strict cap via streaming reader)
// ---------------------------------------------------------------------------

class HttpRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "HttpRequestError";
    this.status = status;
    this.code = code;
  }
}

async function readBoundedJsonBody(request: Request): Promise<unknown> {
  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader !== null) {
    const declaredBytes = Number.parseInt(contentLengthHeader, 10);
    if (!Number.isNaN(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      throw new HttpRequestError(
        `Request body exceeds the ${MAX_BODY_BYTES / 1024} KB limit.`,
        413,
        "PAYLOAD_TOO_LARGE"
      );
    }
  }

  if (!request.body) {
    throw new HttpRequestError("Request body is required.", 400, "EMPTY_BODY");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > MAX_BODY_BYTES) {
          await reader.cancel("Request body exceeded maximum allowed bytes");
          throw new HttpRequestError(
            `Request body exceeds the ${MAX_BODY_BYTES / 1024} KB limit.`,
            413,
            "PAYLOAD_TOO_LARGE"
          );
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) {
    throw new HttpRequestError("Request body is empty.", 400, "EMPTY_BODY");
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const decoded = new TextDecoder("utf-8", { fatal: false, ignoreBOM: false }).decode(combined);
  try {
    return JSON.parse(decoded) as unknown;
  } catch {
    throw new HttpRequestError("Request body must be valid JSON.", 400, "INVALID_JSON");
  }
}

// ---------------------------------------------------------------------------
// Input Validation & Sanitization Helpers
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeCefrLevel(value: unknown): CefrLevel {
  if (typeof value === "string") {
    const upper = value.trim().toUpperCase();
    if ((VALID_CEFR_LEVELS as readonly string[]).includes(upper)) {
      return upper as CefrLevel;
    }
  }
  return "A2";
}

function readCleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().slice(0, maxLength);
}

function parseSparkRequest(raw: unknown): SparkRequestBody {
  if (!isRecord(raw)) {
    throw new HttpRequestError("Body must be a JSON object.", 400, "INVALID_PAYLOAD");
  }

  const modeId = readCleanString(raw.modeId, 40) || "solo";
  const cefrLevel = normalizeCefrLevel(raw.cefrLevel);
  const storyText = typeof raw.storyText === "string" ? raw.storyText.slice(0, 12_000) : "";

  const cards: SparkCardInput[] = [];
  if (Array.isArray(raw.cards)) {
    for (const item of raw.cards.slice(0, MAX_CARDS_PER_REQUEST)) {
      if (!isRecord(item)) {
        continue;
      }
      const category = readCleanString(item.category, 40) || "card";
      const text =
        typeof item.text === "string" && item.text.trim().length > 0
          ? item.text.trim().slice(0, 240)
          : null;
      const promptHint = readCleanString(item.promptHint, 240);
      cards.push({
        category,
        text,
        ...(promptHint ? { promptHint } : {}),
      });
    }
  }

  const genres: string[] = [];
  if (Array.isArray(raw.genres)) {
    for (const genre of raw.genres.slice(0, 10)) {
      const cleaned = readCleanString(genre, 40);
      if (cleaned) {
        genres.push(cleaned);
      }
    }
  }

  return {
    modeId,
    cefrLevel,
    storyText,
    cards,
    ...(genres.length > 0 ? { genres } : {}),
  };
}

function parseEvaluateRequest(raw: unknown): EvaluateRequestBody {
  if (!isRecord(raw)) {
    throw new HttpRequestError("Body must be a JSON object.", 400, "INVALID_PAYLOAD");
  }

  const modeId = readCleanString(raw.modeId, 40) || "solo";
  const cefrLevel = normalizeCefrLevel(raw.cefrLevel);
  const title = readCleanString(raw.title, 200);
  const storyText =
    typeof raw.storyText === "string" ? raw.storyText.trim().slice(0, 16_000) : "";

  if (storyText.length === 0) {
    throw new HttpRequestError(
      "storyText is required and cannot be empty.",
      400,
      "MISSING_STORY_TEXT"
    );
  }

  const cards: EvaluateCardInput[] = [];
  if (Array.isArray(raw.cards)) {
    for (const item of raw.cards.slice(0, MAX_CARDS_PER_REQUEST)) {
      if (!isRecord(item)) {
        continue;
      }
      const category = readCleanString(item.category, 40) || "card";
      const text =
        typeof item.text === "string" && item.text.trim().length > 0
          ? item.text.trim().slice(0, 240)
          : null;
      const voice =
        typeof item.voice === "string" && item.voice.trim().length > 0
          ? item.voice.trim().slice(0, 30)
          : null;
      cards.push({ category, text, voice });
    }
  }

  return { modeId, cefrLevel, title, storyText, cards };
}

// ---------------------------------------------------------------------------
// Prompt Builders & Gemini REST Client
// ---------------------------------------------------------------------------

function resolveModel(env: Env): string {
  const configured = env.GEMINI_MODEL?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_GEMINI_MODEL;
}

function isCardLikelyMentioned(storyText: string, cardText: string | null): boolean {
  if (!cardText || storyText.trim().length === 0) {
    return false;
  }
  const normalizedStory = storyText.toLowerCase();
  const normalizedCard = cardText.toLowerCase().trim();
  if (normalizedStory.includes(normalizedCard)) {
    return true;
  }
  const keywords = normalizedCard
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4);
  if (keywords.length === 0) {
    return false;
  }
  const matches = keywords.filter((word) => normalizedStory.includes(word)).length;
  return matches >= Math.ceil(keywords.length * 0.6);
}

function buildSparkPrompts(input: SparkRequestBody): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = [
    "You are Mr. Imaginarium, a warm, playful, encouraging English creative-writing mentor for students playing 'Mr TeacherDan's Imaginarium Machine'.",
    `Adapt your English vocabulary and sentence complexity strictly to CEFR level ${input.cefrLevel}.`,
    CEFR_RUBRIC_HINTS[input.cefrLevel],
    "Your job is to offer 3 concrete, imaginative, kid-friendly 'What happens next?' story sparks that directly connect to what the student has already written AND weave in any unused cards.",
    "Rules:",
    "- Keep each spark to 1-2 short, vivid sentences (under 28 words each).",
    "- Reference specific details from the student's current story and unused cards when available.",
    "- If a card is a 'phrases' card, suggest how a character could say, whisper, or think the EXACT phrase.",
    "- If a card is a 'states' card, suggest a way to SHOW the feeling/state through action.",
    "- Never write the whole story for the student—only give exciting springboards!",
    "- Avoid violent or simplistic death endings.",
    'Return ONLY valid JSON matching exactly: { "sparks": [string, string, string], "encouragement": string }',
  ].join("\n");

  const cardLines =
    input.cards.length > 0
      ? input.cards.map((card, index) => {
          const label = card.text ?? "(Wildcard — student invents this!)";
          const used = isCardLikelyMentioned(input.storyText, card.text);
          const status = used ? "likely used" : "NOT YET USED — try to include!";
          const hint = card.promptHint ? ` | Hint: ${card.promptHint}` : "";
          return `${index + 1}. [${card.category}] ${label} (${status})${hint}`;
        })
      : ["(No cards drawn yet — suggest playful openings or next twists.)"];

  const userPrompt = [
    `Game mode: ${input.modeId}`,
    `CEFR level: ${input.cefrLevel}`,
    input.genres && input.genres.length > 0
      ? `Selected genres: ${input.genres.join(", ")}`
      : "Selected genres: open choice",
    "",
    "Drawn cards:",
    ...cardLines,
    "",
    "Student's story so far:",
    input.storyText.trim().length > 0
      ? input.storyText
      : "(The student has not written anything yet—help them launch their opening scene!)",
  ].join("\n");

  return { systemPrompt, userPrompt };
}

function buildEvaluatePrompts(input: EvaluateRequestBody): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = [
    "You are Mr. Imaginarium, a warm, insightful, kid-friendly English creative-writing teacher evaluating a student's story from 'Mr TeacherDan's Imaginarium Machine'.",
    `Calibrate ALL scores, tips, and language strictly to CEFR level ${input.cefrLevel}:`,
    CEFR_RUBRIC_HINTS[input.cefrLevel],
    "",
    "Game rules to check fairly:",
    "- Starters: if a starter card has first_person voice (I/my), check if the student kept the same narrator voice.",
    "- Phrases: exact words should appear naturally (spoken, whispered, thought, or remembered).",
    "- Characters: flexible prompts—creative twists (robot, dragon, pet) are encouraged!",
    "- Objects: should actually matter to the plot.",
    "- States (feelings/states): best when shown through action or explained, not merely named.",
    "- Plot twists: should change direction or surprise the reader.",
    "- Avoid simplistic sudden death endings; reward clever resolutions.",
    "",
    "You MUST evaluate BOTH English language accuracy AND whether the story actually makes logical sense (coherence, cause-and-effect, clear pronouns, connected scenes).",
    "",
    "Return ONLY valid JSON with this exact structure:",
    "{",
    '  "categories": [',
    '    { "id": "card_mastery", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "story_sense", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "grammar_accuracy", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "vocabulary_spark", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "imagination_twists", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "show_dont_tell", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" },',
    '    { "id": "voice_style", "stars": 1-5 integer, "summary": "1 warm sentence", "tip": "1 concrete actionable tip" }',
    "  ],",
    '  "grammarIssues": [',
    '    { "excerpt": "short exact quote from the story", "suggestion": "corrected/clearer version", "explanation": "brief friendly explanation", "kind": "grammar" | "mechanics" | "style" | "sense" }',
    "  ],",
    '  "senseSummary": "1-2 encouraging sentences explaining whether the story makes sense and flows well",',
    '  "encouragement": "warm celebration tailored to the student\'s CEFR level and specific story moments",',
    '  "nextSparks": ["concrete sequel/next-scene idea 1", "idea 2", "idea 3"]',
    "}",
    "",
    "Constraints:",
    "- Include ALL 7 categories with the exact IDs listed above.",
    "- Every `stars` value MUST be an integer from 1 to 5 (be fair and encouraging, not harsh, while honest about real issues).",
    "- `grammarIssues` must contain 0 to 6 items max. Include real grammar/mechanics/style fixes AND any logical/story-sense confusion (with kind: 'sense'). Only quote text that actually appears in the story.",
    "- `nextSparks` must have exactly 3 concrete ideas referencing this story's characters or world.",
  ].join("\n");

  const cardLines =
    input.cards.length > 0
      ? input.cards.map((card, index) => {
          const label = card.text ?? "(Wildcard)";
          const voiceNote = card.voice ? ` | voice: ${card.voice}` : "";
          return `${index + 1}. [${card.category}] ${label}${voiceNote}`;
        })
      : ["(No cards recorded for this session.)"];

  const userPrompt = [
    `Game mode: ${input.modeId}`,
    `CEFR level: ${input.cefrLevel}`,
    `Title: ${input.title || "(Untitled story)"}`,
    "",
    "Session cards:",
    ...cardLines,
    "",
    "Student's complete story:",
    input.storyText,
  ].join("\n");

  return { systemPrompt, userPrompt };
}

interface GeminiCallOptions {
  model: string;
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxOutputTokens: number;
}

async function discoverBestFlashModel(apiKey: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
    };
    const candidates = (data.models ?? [])
      .filter(
        (m) =>
          typeof m.name === "string" &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent")
      )
      .map((m) => (m.name as string).replace(/^models\//, ""));

    const preferredOrder = [
      (n: string) => n === "gemini-flash-latest",
      (n: string) => /^gemini-[\d.]+-flash$/.test(n) && !n.includes("2.0"),
      (n: string) => /^gemini-[\d.]+-flash-lite$/.test(n),
      (n: string) => n.includes("flash") && !n.includes("image") && !n.includes("audio") && !n.includes("tts"),
      (n: string) => n.startsWith("gemini-"),
    ];

    for (const matcher of preferredOrder) {
      const hits = candidates.filter(matcher).sort().reverse();
      if (hits.length > 0) return hits[0];
    }
    return null;
  } catch {
    return null;
  }
}

async function callGeminiJson(
  options: GeminiCallOptions,
  allowModelFallback = true,
  disableThinking = true
): Promise<unknown> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    options.model
  )}:generateContent?key=${encodeURIComponent(options.apiKey)}`;

  const generationConfig: Record<string, unknown> = {
    responseMimeType: "application/json",
    temperature: options.temperature,
    maxOutputTokens: options.maxOutputTokens,
  };
  if (disableThinking && options.model.includes("flash")) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: options.systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: options.userPrompt }],
          },
        ],
        generationConfig,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new HttpRequestError(
        "The AI mentor took too long to respond. Please try again.",
        504,
        "UPSTREAM_TIMEOUT"
      );
    }
    throw new HttpRequestError(
      "Could not reach the Gemini AI service.",
      502,
      "UPSTREAM_NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let parsedEnvelope: GeminiGenerateContentResponse;
  try {
    parsedEnvelope = (await upstreamResponse.json()) as GeminiGenerateContentResponse;
  } catch {
    throw new HttpRequestError(
      "Received an unreadable response from the Gemini AI service.",
      502,
      "UPSTREAM_INVALID_JSON"
    );
  }

  if (!upstreamResponse.ok) {
    const upstreamStatus = upstreamResponse.status;
    if (upstreamStatus === 400 && disableThinking) {
      return callGeminiJson(options, allowModelFallback, false);
    }
    if ((upstreamStatus === 503 || upstreamStatus === 429) && allowModelFallback) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return callGeminiJson(options, false, disableThinking);
    }
    if (upstreamStatus === 404 && allowModelFallback) {
      const discovered = await discoverBestFlashModel(options.apiKey);
      if (discovered && discovered !== options.model) {
        return callGeminiJson({ ...options, model: discovered }, false, disableThinking);
      }
    }
    if (upstreamStatus === 429) {
      throw new HttpRequestError(
        "The AI mentor is momentarily busy (rate limit). Please wait a few seconds and try again.",
        429,
        "UPSTREAM_RATE_LIMIT"
      );
    }
    if (upstreamStatus === 401 || upstreamStatus === 403) {
      throw new HttpRequestError(
        "Gemini API authentication failed. Please check the worker's GEMINI_API_KEY secret.",
        502,
        "UPSTREAM_AUTH_ERROR"
      );
    }
    const detail = parsedEnvelope.error?.message ? ` (${parsedEnvelope.error.message})` : "";
    throw new HttpRequestError(
      `Gemini AI service returned status ${upstreamStatus}${detail}.`,
      502,
      "UPSTREAM_ERROR"
    );
  }

  const candidate = parsedEnvelope.candidates?.[0];
  if (!candidate) {
    throw new HttpRequestError(
      "Gemini did not return a response candidate.",
      502,
      "UPSTREAM_EMPTY_CANDIDATE"
    );
  }

  if (candidate.finishReason === "SAFETY") {
    throw new HttpRequestError(
      "The AI mentor could not respond to this prompt because of classroom safety filters.",
      422,
      "CONTENT_FILTERED"
    );
  }

  const rawText = (candidate.content?.parts ?? [])
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim();

  if (rawText.length === 0) {
    throw new HttpRequestError(
      "Gemini returned an empty response.",
      502,
      "UPSTREAM_EMPTY_TEXT"
    );
  }

  const cleanedJson = stripMarkdownCodeFences(rawText);
  try {
    return JSON.parse(cleanedJson) as unknown;
  } catch {
    throw new HttpRequestError(
      "Gemini returned malformed JSON.",
      502,
      "UPSTREAM_MALFORMED_JSON"
    );
  }
}

function stripMarkdownCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

// ---------------------------------------------------------------------------
// Response Normalizers & Star Clamping
// ---------------------------------------------------------------------------

function clampStars(value: unknown): StarRating {
  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number.parseFloat(value)
        : Number.NaN;
  if (!Number.isFinite(numeric)) {
    return 3;
  }
  const rounded = Math.round(numeric);
  if (rounded <= 1) return 1;
  if (rounded === 2) return 2;
  if (rounded === 3) return 3;
  if (rounded === 4) return 4;
  return 5;
}

function normalizeThreeStrings(
  raw: unknown,
  fallbacks: readonly [string, string, string]
): [string, string, string] {
  const list: string[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string") {
        const cleaned = item.trim().slice(0, 320);
        if (cleaned.length > 0) {
          list.push(cleaned);
        }
      }
      if (list.length === 3) {
        break;
      }
    }
  }
  while (list.length < 3) {
    list.push(fallbacks[list.length]);
  }
  return [list[0], list[1], list[2]];
}

function normalizeSparkResponse(raw: unknown): SparkResponseBody {
  const fallbackSparks: readonly [string, string, string] = [
    "Suddenly, one of your characters notices a strange clue hiding right under their feet—what is it?",
    "Let an object from your cards do something unexpected just when your hero needs help!",
    "Have a character whisper a secret line that changes everyone's plan.",
  ];
  const fallbackEncouragement =
    "Your story world is already sparking with magic—pick a prompt and see where it leads!";

  if (!isRecord(raw)) {
    return {
      sparks: [...fallbackSparks] as [string, string, string],
      encouragement: fallbackEncouragement,
    };
  }

  const sparks = normalizeThreeStrings(raw.sparks, fallbackSparks);
  const encouragement =
    readCleanString(raw.encouragement, 400) || fallbackEncouragement;

  return { sparks, encouragement };
}

function normalizeGrammarIssueKind(value: unknown): GrammarIssueKind {
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    if ((VALID_GRAMMAR_ISSUE_KINDS as readonly string[]).includes(lower)) {
      return lower as GrammarIssueKind;
    }
  }
  return "grammar";
}

function normalizeEvaluateResponse(raw: unknown): EvaluateResponseBody {
  const rawRecord = isRecord(raw) ? raw : {};

  // Index any returned categories by their canonical ID
  const returnedById = new Map<EvaluationCategoryId, Record<string, unknown>>();
  if (Array.isArray(rawRecord.categories)) {
    for (const entry of rawRecord.categories) {
      if (!isRecord(entry) || typeof entry.id !== "string") {
        continue;
      }
      const id = entry.id.trim() as EvaluationCategoryId;
      if ((EVALUATION_CATEGORY_IDS as readonly string[]).includes(id)) {
        returnedById.set(id, entry);
      }
    }
  }

  // Guarantee exact 7 categories in canonical order with clamped 1..5 integer stars
  const categories: EvaluatedCategoryOutput[] = EVALUATION_CATEGORY_IDS.map((id) => {
    const candidate = returnedById.get(id);
    const fallback = CATEGORY_FALLBACKS[id];
    return {
      id,
      stars: clampStars(candidate?.stars),
      summary: readCleanString(candidate?.summary, 320) || fallback.summary,
      tip: readCleanString(candidate?.tip, 320) || fallback.tip,
    };
  });

  // Validate and cap grammarIssues at 6 items
  const grammarIssues: GrammarIssueOutput[] = [];
  if (Array.isArray(rawRecord.grammarIssues)) {
    for (const item of rawRecord.grammarIssues) {
      if (!isRecord(item)) {
        continue;
      }
      const excerpt = readCleanString(item.excerpt, 240);
      const suggestion = readCleanString(item.suggestion, 280);
      const explanation = readCleanString(item.explanation, 320);
      if (!excerpt || !suggestion || !explanation) {
        continue;
      }
      grammarIssues.push({
        excerpt,
        suggestion,
        explanation,
        kind: normalizeGrammarIssueKind(item.kind),
      });
      if (grammarIssues.length >= MAX_GRAMMAR_ISSUES) {
        break;
      }
    }
  }

  const senseSummary =
    readCleanString(rawRecord.senseSummary, 500) ||
    "Your story has a clear thread from beginning to end and keeps the reader curious about what happens next.";

  const encouragement =
    readCleanString(rawRecord.encouragement, 500) ||
    "Bravo, storyteller! You brought your Imaginarium cards to life with real creativity.";

  const nextSparks = normalizeThreeStrings(rawRecord.nextSparks, [
    "Write Chapter 2: what happens the very next morning after your ending?",
    "Retell one key moment from a different character's point of view.",
    "Draw one surprise Plot Twist card and imagine how it would reopen the adventure!",
  ]);

  return {
    categories,
    grammarIssues,
    senseSummary,
    encouragement,
    nextSparks,
  };
}

// ---------------------------------------------------------------------------
// Route Handlers
// ---------------------------------------------------------------------------

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

async function handleSpark(
  request: Request,
  env: Env,
  cors: CorsResolution,
  requestId: string
): Promise<Response> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      "AI Spark is not configured yet. Ask the teacher to set GEMINI_API_KEY on the worker.",
      503,
      cors,
      requestId,
      "AI_NOT_CONFIGURED"
    );
  }

  const rawBody = await readBoundedJsonBody(request);
  const input = parseSparkRequest(rawBody);
  const model = resolveModel(env);
  const { systemPrompt, userPrompt } = buildSparkPrompts(input);

  const geminiJson = await callGeminiJson({
    model,
    apiKey,
    systemPrompt,
    userPrompt,
    temperature: 0.85,
    maxOutputTokens: 500,
  });

  const normalized = normalizeSparkResponse(geminiJson);
  logInfo("spark_completed", {
    requestId,
    model,
    modeId: input.modeId,
    cefrLevel: input.cefrLevel,
    cardCount: input.cards.length,
    storyLength: input.storyText.length,
  });

  return jsonResponse(normalized, 200, cors, requestId);
}

async function handleEvaluate(
  request: Request,
  env: Env,
  cors: CorsResolution,
  requestId: string
): Promise<Response> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      "AI Evaluation is not configured yet. Ask the teacher to set GEMINI_API_KEY on the worker.",
      503,
      cors,
      requestId,
      "AI_NOT_CONFIGURED"
    );
  }

  const rawBody = await readBoundedJsonBody(request);
  const input = parseEvaluateRequest(rawBody);
  const model = resolveModel(env);
  const { systemPrompt, userPrompt } = buildEvaluatePrompts(input);

  const geminiJson = await callGeminiJson({
    model,
    apiKey,
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    maxOutputTokens: 1400,
  });

  const normalized = normalizeEvaluateResponse(geminiJson);
  logInfo("evaluate_completed", {
    requestId,
    model,
    modeId: input.modeId,
    cefrLevel: input.cefrLevel,
    cardCount: input.cards.length,
    storyLength: input.storyText.length,
    grammarIssueCount: normalized.grammarIssues.length,
  });

  return jsonResponse(normalized, 200, cors, requestId);
}

// ---------------------------------------------------------------------------
// Cloudflare Worker Entrypoint
// ---------------------------------------------------------------------------

export default {
  async fetch(
    request: Request,
    env: Env,
    _ctx: ExecutionContext
  ): Promise<Response> {
    const startedAt = Date.now();
    const requestId = crypto.randomUUID();
    const url = new URL(request.url);
    const pathname = normalizePathname(url.pathname);
    const cors = resolveCors(request, env);

    // Reject disallowed browser origins explicitly
    if (!cors.allowed) {
      logError("cors_origin_rejected", {
        requestId,
        method: request.method,
        path: pathname,
        origin: request.headers.get("Origin"),
      });
      return errorResponse(
        "Origin is not allowed by this Imaginarium AI Worker.",
        403,
        cors,
        requestId,
        "CORS_ORIGIN_DENIED"
      );
    }

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(cors, requestId),
      });
    }

    try {
      let response: Response;

      if (pathname === "/api/health") {
        if (request.method !== "GET") {
          response = errorResponse(
            "Method not allowed. Use GET for /api/health.",
            405,
            cors,
            requestId,
            "METHOD_NOT_ALLOWED"
          );
        } else {
          const model = resolveModel(env);
          const configured = Boolean(
            env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0
          );
          response = jsonResponse(
            {
              ok: true,
              service: SERVICE_NAME,
              model,
              configured,
            },
            200,
            cors,
            requestId
          );
        }
      } else if (pathname === "/api/spark") {
        if (request.method !== "POST") {
          response = errorResponse(
            "Method not allowed. Use POST for /api/spark.",
            405,
            cors,
            requestId,
            "METHOD_NOT_ALLOWED"
          );
        } else {
          response = await handleSpark(request, env, cors, requestId);
        }
      } else if (pathname === "/api/evaluate") {
        if (request.method !== "POST") {
          response = errorResponse(
            "Method not allowed. Use POST for /api/evaluate.",
            405,
            cors,
            requestId,
            "METHOD_NOT_ALLOWED"
          );
        } else {
          response = await handleEvaluate(request, env, cors, requestId);
        }
      } else {
        response = errorResponse(
          `Unknown endpoint: ${pathname}`,
          404,
          cors,
          requestId,
          "NOT_FOUND"
        );
      }

      logInfo("request_finished", {
        requestId,
        method: request.method,
        path: pathname,
        status: response.status,
        durationMs: Date.now() - startedAt,
      });

      return response;
    } catch (error) {
      if (error instanceof HttpRequestError) {
        logError("request_error", {
          requestId,
          method: request.method,
          path: pathname,
          status: error.status,
          code: error.code,
          message: error.message,
          durationMs: Date.now() - startedAt,
        });
        return errorResponse(
          error.message,
          error.status,
          cors,
          requestId,
          error.code
        );
      }

      const message =
        error instanceof Error ? error.message : "Unexpected server error";
      logError("unhandled_exception", {
        requestId,
        method: request.method,
        path: pathname,
        error: message,
        durationMs: Date.now() - startedAt,
      });

      return errorResponse(
        "An unexpected error occurred in the Imaginarium AI Worker.",
        500,
        cors,
        requestId,
        "INTERNAL_ERROR"
      );
    }
  },
} satisfies ExportedHandler<Env>;
