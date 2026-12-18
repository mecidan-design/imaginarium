import React, { useState } from 'react'
import { useGame } from '../context/GameContext'
import { requestCreativeSparks, type SparkResult } from '../services/aiSparkService'
import { soundService } from '../services/soundService'
import type { CefrLevel, GameModeId, SelectedCard, StoryGenreId } from '../types'

interface StorySparkButtonProps {
  storyText: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  level: CefrLevel
  genres?: StoryGenreId[]
  onInsertSpark?: (spark: string) => void
}

/** Iconic three-star (✦✦✦) AI Creative Spark icon */
export function ThreeStarsIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {/* Large main 4-point star */}
      <path d="M10.5 2.5C10.9 6.6 12.4 8.1 16.5 8.5C12.4 8.9 10.9 10.4 10.5 14.5C10.1 10.4 8.6 8.9 4.5 8.5C8.6 8.1 10.1 6.6 10.5 2.5Z" />
      {/* Top-right medium star */}
      <path d="M18.5 11.5C18.75 13.7 19.6 14.55 21.8 14.8C19.6 15.05 18.75 15.9 18.5 18.1C18.25 15.9 17.4 15.05 15.2 14.8C17.4 14.55 18.25 13.7 18.5 11.5Z" />
      {/* Bottom-left small star */}
      <path d="M6.2 15.2C6.4 16.8 7 17.4 8.6 17.6C7 17.8 6.4 18.4 6.2 20C6 18.4 5.4 17.8 3.8 17.6C5.4 17.4 6 16.8 6.2 15.2Z" />
    </svg>
  )
}

export function StorySparkButton({
  storyText,
  selectedCards,
  modeId,
  level,
  genres,
  onInsertSpark,
}: StorySparkButtonProps) {
  const { aiWorkerUrl } = useGame()
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<SparkResult | null>(null)

  async function summonSparks() {
    setLoading(true)
    setOpen(true)
    soundService.playSparkle()
    try {
      const res = await requestCreativeSparks({
        workerUrl: aiWorkerUrl || undefined,
        storyText,
        selectedCards,
        modeId,
        level,
        genres,
      })
      setResult(res)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={summonSparks}
          disabled={loading}
          className="btn-spark text-xs sm:text-sm py-2 px-4 animate-spark-pulse disabled:opacity-70"
        >
          <ThreeStarsIcon className={`w-4 h-4 ${loading ? 'animate-spin-slow' : ''}`} />
          <span>{loading ? 'Conjuring Creative Sparks...' : 'Creative Spark'}</span>
        </button>

        {result && open && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-xs font-body font-extrabold text-ink-muted hover:text-ink"
          >
            Hide sparks ▴
          </button>
        )}
      </div>

      {open && (
        <div className="rounded-3xl border-2 border-deck-phrase/45 bg-gradient-to-br from-[#EFEAF6] via-paper-50 to-[#FDE9D5] p-4 shadow-card animate-card-pop">
          <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <ThreeStarsIcon className="w-4 h-4 text-deck-phrase" />
              <span className="font-display text-base text-ink">
                Mr. Imaginarium&apos;s Creative Sparks
              </span>
              {result && (
                <span className="text-[0.65rem] font-body font-extrabold px-2 py-0.5 rounded-full bg-white/80 border border-deck-phrase/30 text-deck-phrase">
                  {result.source === 'ai' ? 'AI Mentor' : `${level} Story Engine`}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={summonSparks}
              disabled={loading}
              className="text-xs font-body font-extrabold text-deck-phrase hover:underline disabled:opacity-50"
            >
              ↻ 3 Fresh Sparks
            </button>
          </div>

          {loading ? (
            <div className="py-5 text-center text-sm font-body font-bold text-ink-muted">
              ✦ Turning the Imaginarium gears for your story...
            </div>
          ) : result ? (
            <div className="flex flex-col gap-2.5">
              <p className="text-xs font-body font-bold text-ink-light italic">
                {result.encouragement}
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {result.sparks.map((spark, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-white/95 border border-paper-200 p-3 flex flex-col justify-between gap-2 shadow-sm"
                  >
                    <p className="text-xs font-body font-bold text-ink leading-snug">
                      <span className="text-deck-phrase mr-1">✦</span>
                      {spark}
                    </p>
                    {onInsertSpark && (
                      <button
                        type="button"
                        onClick={() => onInsertSpark(spark)}
                        className="self-start text-[0.68rem] font-body font-extrabold text-deck-starter hover:underline"
                      >
                        + Pin idea to notes
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
