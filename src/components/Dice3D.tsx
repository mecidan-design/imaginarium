import React, { useEffect, useRef, useState } from 'react'
import { STORY_DIE_FACES, type DieFaceDefinition } from '../config/theme'
import { soundService } from '../services/soundService'
import type { DiceFaceId } from '../types'

interface Dice3DProps {
  /** Called right after the die lands with the rolled face */
  onRollResult: (face: DieFaceDefinition) => void
  /** If true, The End acts as a Wild Card (Pass-Along & Echo modes) */
  endIsWild?: boolean
  /** Disable rolling (e.g. Reverse Ending mode doesn't use dice) */
  disabled?: boolean
  /** Label shown on button */
  buttonLabel?: string
  /** Optional history of previous rolls */
  history?: DiceFaceId[]
  /** Compact inline style for sidebars/stage */
  compact?: boolean
}

export function Dice3D({
  onRollResult,
  endIsWild = false,
  disabled = false,
  buttonLabel = 'Roll the Story Die',
  history = [],
  compact = false,
}: Dice3DProps) {
  const [faceIndex, setFaceIndex] = useState(0)
  const [rolling, setRolling] = useState(false)
  const [lastLanded, setLastLanded] = useState<DieFaceDefinition | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  function handleRoll() {
    if (rolling || disabled) return
    setRolling(true)

    let step = 0
    const totalSteps = 12

    function tick() {
      step++
      const idx = Math.floor(Math.random() * STORY_DIE_FACES.length)
      setFaceIndex(idx)
      soundService.playDiceTap(0.85 + Math.random() * 0.35)

      if (step < totalSteps) {
        const delay = 45 + step * 12 // decelerates like a real wooden die
        timerRef.current = window.setTimeout(tick, delay)
      } else {
        const finalIndex = Math.floor(Math.random() * STORY_DIE_FACES.length)
        const face = STORY_DIE_FACES[finalIndex]
        setFaceIndex(finalIndex)
        setLastLanded(face)
        setRolling(false)
        soundService.playDiceLand(Boolean(face.isTheEnd && !endIsWild))
        onRollResult(face)
      }
    }

    tick()
  }

  const face = STORY_DIE_FACES[faceIndex]

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Tactile wooden octagon/rounded die cube */}
      <button
        type="button"
        onClick={handleRoll}
        disabled={rolling || disabled}
        aria-label="Roll the Story Die"
        className={`relative group focus:outline-none disabled:opacity-50 ${
          rolling ? 'animate-dice-tumble' : 'hover:scale-105 active:scale-95 transition-transform'
        }`}
      >
        {/* Outer wooden rim */}
        <div
          className={`${
            compact ? 'w-24 h-24 rounded-3xl p-2' : 'w-28 h-28 rounded-[1.8rem] p-2.5'
          } flex items-center justify-center transition-colors duration-200`}
          style={{
            background: 'linear-gradient(145deg, #F6E9D2 0%, #DFC398 100%)',
            boxShadow:
              '0 10px 24px -6px rgba(43,28,18,0.28), inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -3px 6px rgba(133,103,80,0.35)',
          }}
        >
          {/* Inner colored face badge matching Rules/IMG_9120.jpg */}
          <div
            className="w-full h-full rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 select-none"
            style={{
              backgroundColor: face.bg,
              borderColor: face.border,
              color: face.text,
              boxShadow: 'inset 0 2px 6px rgba(43,28,18,0.08)',
            }}
          >
            <span className={compact ? 'text-xl leading-none' : 'text-2xl leading-none'}>
              {face.emoji}
            </span>
            <span className={`font-display leading-none ${compact ? 'text-lg' : 'text-xl'}`}>
              {face.code}
            </span>
            <span className="text-[0.6rem] font-body font-extrabold uppercase tracking-wider opacity-80">
              {face.isTheEnd && endIsWild ? 'WILD' : face.subCode}
            </span>
          </div>
        </div>
      </button>

      {/* Roll action button */}
      <button
        type="button"
        onClick={handleRoll}
        disabled={rolling || disabled}
        className="btn-primary w-full py-2.5 text-sm sm:text-base disabled:opacity-60"
      >
        {rolling ? '🎲 Rolling...' : `🎲 ${buttonLabel}`}
      </button>

      {/* Last landed feedback banner */}
      {lastLanded && !rolling && (
        <div
          className="w-full rounded-2xl px-3 py-2 border-2 text-center animate-card-pop"
          style={{
            backgroundColor: lastLanded.bg,
            borderColor: lastLanded.border,
            color: lastLanded.text,
          }}
        >
          {lastLanded.isTheEnd ? (
            endIsWild ? (
              <>
                <p className="font-display text-sm">✨ Wild Card Rolled!</p>
                <p className="text-xs font-body opacity-85">Pick a card from ANY deck below.</p>
              </>
            ) : (
              <>
                <p className="font-display text-sm">🏁 The End!</p>
                <p className="text-xs font-body opacity-85">
                  Bring your tale to a memorable finale, then click Finish Story!
                </p>
              </>
            )
          ) : (
            <>
              <p className="font-display text-sm">
                {lastLanded.emoji} {lastLanded.label} dealt!
              </p>
              <p className="text-[0.72rem] font-body opacity-85">
                Weave it in with at least 5 new words.
              </p>
            </>
          )}
        </div>
      )}

      {/* Roll history trail */}
      {history.length > 0 && (
        <div className="w-full">
          <p className="text-[0.65rem] font-body font-extrabold uppercase tracking-wider text-ink-muted mb-1">
            Dice trail ({history.length})
          </p>
          <div className="flex flex-wrap gap-1">
            {history.slice(-8).map((id, i) => {
              const f = STORY_DIE_FACES.find(x => x.id === id)
              if (!f) return null
              return (
                <span
                  key={`${id}-${i}`}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[0.65rem] font-body font-extrabold border"
                  style={{ backgroundColor: f.bg, borderColor: f.border, color: f.text }}
                  title={f.label}
                >
                  {f.emoji} {f.code}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
