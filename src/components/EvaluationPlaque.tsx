import React, { useEffect } from 'react'
import { CEFR_LEVELS } from '../config/theme'
import { soundService } from '../services/soundService'
import type { StoryEvaluation } from '../types'

interface EvaluationPlaqueProps {
  evaluation: StoryEvaluation
  title: string
  setTitle: (title: string) => void
  studentName: string
  setStudentName: (name: string) => void
  onClose: () => void
  onDownloadWord: () => void
  onOpenSendModal: () => void
  onRequestAiReeval?: () => void
  aiLoading?: boolean
  aiAvailable?: boolean
  onKeepWritingWithSpark?: (spark: string) => void
}

function StarRow({ stars }: { stars: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${stars} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className={`text-lg leading-none transition-transform ${
            n <= stars ? 'text-amber-500 drop-shadow-sm scale-105' : 'text-paper-300'
          }`}
        >
          ★
        </span>
      ))}
    </div>
  )
}

export function EvaluationPlaque({
  evaluation,
  title,
  setTitle,
  studentName,
  setStudentName,
  onClose,
  onDownloadWord,
  onOpenSendModal,
  onRequestAiReeval,
  aiLoading = false,
  aiAvailable = false,
  onKeepWritingWithSpark,
}: EvaluationPlaqueProps) {
  useEffect(() => {
    soundService.playFanfare()
  }, [])

  const earnedMedals = evaluation.categories.filter(c => c.earnedMedal)
  const levelInfo = CEFR_LEVELS[evaluation.level]

  return (
    <div
      className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl my-auto rounded-4xl border-4 border-deck-object bg-paper-50 shadow-2xl overflow-hidden animate-card-pop max-h-[92vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Ceremonial Plaque Banner */}
        <div
          className="px-6 py-5 text-paper-50 relative overflow-hidden flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #2B1C12 0%, #4A3121 55%, #75480E 100%)',
          }}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-paper-50/15 border border-paper-50/25 text-[0.7rem] font-body font-extrabold uppercase tracking-widest text-amber-200 mb-2">
                <span>🏆 Story Evaluation Plaque</span>
                <span>·</span>
                <span>{levelInfo.label}</span>
                {evaluation.source === 'ai' && <span>· ✦✦✦ AI Enhanced</span>}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight text-paper-50">
                {title.trim() ? `"${title.trim()}"` : 'Your Imaginarium Tale'}
              </h2>
              <p className="font-body text-sm text-paper-200 mt-1 max-w-xl">
                {evaluation.encouragement}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Overall score medallion */}
              <div className="rounded-3xl bg-paper-50/10 border-2 border-amber-300/60 px-4 py-2.5 text-center backdrop-blur-sm">
                <p className="font-display text-3xl text-amber-300 leading-none">
                  {evaluation.overallStars.toFixed(1)}
                  <span className="text-base text-paper-200">/5</span>
                </p>
                <p className="text-[0.68rem] font-body font-extrabold uppercase tracking-wider text-paper-200 mt-1">
                  {earnedMedals.length} {earnedMedals.length === 1 ? 'Medal' : 'Medals'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-paper-50/15 hover:bg-paper-50/25 text-paper-50 flex items-center justify-center font-extrabold transition-colors"
                aria-label="Close evaluation plaque"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Unlocked 5/5 Medals Shelf */}
          {earnedMedals.length > 0 && (
            <div className="mt-4 pt-3 border-t border-paper-50/15 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-body font-extrabold uppercase tracking-wider text-amber-200 mr-1">
                🏅 Earned 5/5 Medals:
              </span>
              {earnedMedals.map((cat, idx) => (
                <span
                  key={cat.id}
                  style={{ animationDelay: `${idx * 90}ms` }}
                  className="animate-medal-pop inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-ink font-body font-extrabold text-xs shadow-md border border-amber-500"
                >
                  <span>{cat.medalEmoji}</span>
                  <span>{cat.medalName}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Plaque Body */}
        <div className="flex-1 overflow-y-auto scroll-area p-5 sm:p-6 flex flex-col gap-5 bg-storybook">
          {/* Name your story & author right here before saving/exporting */}
          <div className="storybook-surface rounded-3xl p-4 grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
                ✨ Story Title (give your tale a name!)
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., The Blue Dog on the Flying Carpet"
                maxLength={90}
                className="px-3.5 py-2 rounded-2xl border-2 border-paper-200 bg-white font-display text-base text-ink focus:outline-none focus:border-deck-starter"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
                ✍️ Author / Student Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={e => setStudentName(e.target.value)}
                placeholder="Your name (for Word & Email)"
                maxLength={80}
                className="px-3.5 py-2 rounded-2xl border-2 border-paper-200 bg-white font-body font-bold text-base text-ink focus:outline-none focus:border-deck-starter"
              />
            </div>
          </div>

          {/* 7 Categories Grid (1–5 Stars + 5/5 Medal Badge) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <h3 className="font-display text-xl text-ink">
                7 Storytelling Pillars
              </h3>
              <div className="flex items-center gap-2 text-xs font-body font-extrabold text-ink-muted">
                <span>📝 {evaluation.wordCount} words</span>
                <span>·</span>
                <span>💬 {evaluation.sentenceCount} sentences</span>
                <span>·</span>
                <span>🌈 {Math.round(evaluation.uniqueWordRatio * 100)}% unique words</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {evaluation.categories.map(cat => (
                <div
                  key={cat.id}
                  className={`rounded-3xl p-4 border-2 flex flex-col justify-between gap-2.5 transition-all ${
                    cat.earnedMedal
                      ? 'bg-gradient-to-br from-amber-50 via-paper-50 to-amber-100/70 border-deck-object shadow-warm'
                      : 'bg-paper-50 border-paper-200 shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xl">{cat.medalEmoji}</span>
                        <h4 className="font-display text-base text-ink leading-tight">
                          {cat.label}
                        </h4>
                      </div>
                      <span className="text-xs font-body font-extrabold text-ink-muted">
                        {cat.stars}/5
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <StarRow stars={cat.stars} />
                      {cat.earnedMedal && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/90 text-ink text-[0.65rem] font-body font-extrabold border border-amber-600/40 animate-medal-pop">
                          🏅 {cat.medalName}
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-body text-ink-light leading-snug mt-0.5">
                      {cat.summary}
                    </p>
                  </div>

                  <p className="text-[0.72rem] font-body font-bold text-ink-muted pt-2 border-t border-paper-200/80 leading-snug">
                    💡 {cat.tip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Story Sense & Grammar Coach */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-2.5">
              <h3 className="font-display text-lg text-ink flex items-center gap-2">
                <span>🧭</span> Story Sense &amp; Card Check
              </h3>
              <p className="text-sm font-body text-ink-light leading-relaxed">
                {evaluation.senseSummary}
              </p>
              {evaluation.cardChecks.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {evaluation.cardChecks.map(cc => (
                    <span
                      key={cc.cardId}
                      title={cc.note}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-body font-extrabold border ${
                        cc.detected
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-paper-100 border-paper-300 text-ink-muted'
                      }`}
                    >
                      <span>{cc.detected ? '✓' : '○'}</span>
                      <span className="truncate max-w-[160px]">{cc.label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg text-ink flex items-center gap-2">
                  <span>🛡️</span> Grammar &amp; Sense Coach
                </h3>
                {aiAvailable && onRequestAiReeval && evaluation.source !== 'ai' && (
                  <button
                    type="button"
                    onClick={onRequestAiReeval}
                    disabled={aiLoading}
                    className="btn-spark px-3 py-1 text-xs"
                  >
                    {aiLoading ? '✦ Checking...' : '✦✦✦ Deep AI Check'}
                  </button>
                )}
              </div>

              {evaluation.grammarIssues.length === 0 ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-body text-emerald-900">
                  🌟 Clean writing! No obvious grammar or sense snags detected at {evaluation.level} level.
                </div>
              ) : (
                <ul className="flex flex-col gap-2 max-h-48 overflow-y-auto scroll-area pr-1">
                  {evaluation.grammarIssues.slice(0, 6).map((issue, idx) => (
                    <li
                      key={`${issue.excerpt}-${idx}`}
                      className="rounded-2xl bg-paper-50 border border-paper-200 px-3 py-2 text-xs font-body"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="line-through text-rose-700 font-bold">
                          {issue.excerpt}
                        </span>
                        <span className="text-ink-muted">→</span>
                        <span className="text-emerald-700 font-extrabold">{issue.suggestion}</span>
                      </div>
                      <p className="text-ink-muted mt-0.5 leading-snug">{issue.explanation}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Keep Writing / Sequel Sparks */}
          {evaluation.nextSparks.length > 0 && (
            <div className="rounded-3xl p-4 border-2 border-deck-phrase/40 bg-gradient-to-r from-[#EFEAF6] via-paper-50 to-[#FDE9D5]">
              <h3 className="font-display text-lg text-ink flex items-center gap-2 mb-2.5">
                <span>✦✦✦</span> Want to Keep Writing? Try One of These Sparks!
              </h3>
              <div className="grid gap-2 sm:grid-cols-3">
                {evaluation.nextSparks.map((spark, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onKeepWritingWithSpark?.(spark)}
                    className="text-left rounded-2xl bg-white/90 hover:bg-white border border-paper-200 hover:border-deck-phrase p-3 text-xs font-body font-bold text-ink transition-all hover:-translate-y-0.5 shadow-sm"
                  >
                    <span className="text-deck-phrase mr-1">✦</span>
                    {spark}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <div className="px-5 py-4 bg-paper-100 border-t-2 border-paper-200 flex items-center justify-between gap-2 flex-wrap flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary text-sm py-2.5">
            ✏️ Keep Editing
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onDownloadWord}
              className="btn-secondary text-sm py-2.5 border-deck-twist/40"
            >
              📄 Download Word (.docx)
            </button>
            <button
              type="button"
              onClick={onOpenSendModal}
              className="btn-primary text-sm py-2.5"
            >
              ✉️ Send to Teacher
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
