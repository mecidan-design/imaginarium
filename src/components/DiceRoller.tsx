import React, { useState, useEffect, useRef } from 'react'

interface FaceConfig {
  id: string
  label: string
  emoji: string
  bg: string
  border: string
  textColor: string
  isFullStop?: boolean
}

const FACES: FaceConfig[] = [
  { id: 'characters',  label: 'Character',  emoji: '🐾', bg: '#EDE9FE', border: '#C4B5FD', textColor: '#5B21B6' },
  { id: 'objects',     label: 'Object',     emoji: '📦', bg: '#E0F2FE', border: '#7DD3FC', textColor: '#0369A1' },
  { id: 'phrases',     label: 'Phrase',     emoji: '💬', bg: '#FFE4E6', border: '#FECDD3', textColor: '#BE123C' },
  { id: 'plot_twists', label: 'Plot Twist', emoji: '⚡', bg: '#FFEDD5', border: '#FED7AA', textColor: '#C2410C' },
  { id: 'states',      label: 'State',      emoji: '✨', bg: '#D1FAE5', border: '#6EE7B7', textColor: '#065F46' },
  { id: 'full_stop',   label: 'Full Stop',  emoji: '🏁', bg: '#2D1A0E', border: '#92400E', textColor: '#FEF3C7', isFullStop: true },
]

function DieFace({ face, rolling, size = 'lg' }: { face: FaceConfig; rolling: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const dims    = { sm: 'w-16 h-16', md: 'w-22 h-22', lg: 'w-32 h-32' }
  const emojiFz = { sm: '1.4rem',    md: '1.8rem',     lg: '2.6rem'    }
  const labelFz = { sm: '0.52rem',   md: '0.65rem',    lg: '0.78rem'   }

  return (
    <div
      className={`${dims[size]} rounded-3xl flex flex-col items-center justify-center gap-2 border-2 shadow-card select-none ${rolling ? 'animate-dice-bounce' : 'animate-card-pop'}`}
      style={{ backgroundColor: face.bg, borderColor: face.border, minWidth: size === 'lg' ? '8rem' : undefined }}
      aria-label={`Category die: ${face.label}`}
    >
      <span style={{ fontSize: emojiFz[size], lineHeight: 1 }}>{face.emoji}</span>
      <span
        className="font-display text-center leading-tight px-2"
        style={{ fontSize: labelFz[size], color: face.textColor, fontWeight: 700 }}
      >
        {face.label}
      </span>
    </div>
  )
}

interface DiceRollerProps {
  onClose: () => void
}

const MAX_HISTORY = 7

export function DiceRoller({ onClose }: DiceRollerProps) {
  const [faceIndex, setFaceIndex] = useState(0)
  const [rolling, setRolling]     = useState(false)
  const [hasRolled, setHasRolled] = useState(false)
  const [history, setHistory]     = useState<FaceConfig[]>([])
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function randomIdx() { return Math.floor(Math.random() * FACES.length) }

  function roll() {
    if (rolling) return
    setRolling(true)
    setHasRolled(false)
    let step = 0
    intervalRef.current = setInterval(() => {
      setFaceIndex(randomIdx())
      step++
      if (step >= 12) {
        clearInterval(intervalRef.current!)
        const final = randomIdx()
        setFaceIndex(final)
        setHistory(prev => [FACES[final], ...prev].slice(0, MAX_HISTORY))
        setRolling(false)
        setHasRolled(true)
      }
    }, 65)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const face = FACES[faceIndex]

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />

      <div className="relative w-full max-w-sm rounded-t-3xl border-t-2 border-paper-200 shadow-warm-lg px-6 pt-5 pb-8 animate-slide-up overflow-y-auto"
           style={{ background: '#FFF7EC', maxHeight: '90vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display text-2xl text-ink">🎲 Story Dice</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-paper-200 flex items-center justify-center text-ink-muted hover:bg-paper-300 transition-colors text-lg">✕</button>
        </div>
        <p className="text-xs text-ink-muted font-body mb-4 leading-snug">
          Roll to find out what card type comes next in your story.
        </p>

        {/* Die face — big */}
        <div className="flex justify-center mb-4">
          <DieFace face={face} rolling={rolling} size="lg" />
        </div>

        {/* Result callout */}
        {hasRolled && !rolling && (
          <div
            className="rounded-2xl px-4 py-3 mb-4 text-center animate-card-pop border-2"
            style={face.isFullStop
              ? { background: '#2D1A0E', borderColor: '#92400E' }
              : { background: face.bg, borderColor: face.border }
            }
          >
            {face.isFullStop ? (
              <>
                <p className="font-display text-2xl" style={{ color: '#FEF3C7' }}>The story ends here!</p>
                <p className="text-xs font-body mt-1" style={{ color: '#D97706' }}>Bring your story to a satisfying close.</p>
              </>
            ) : (
              <>
                <p className="font-display text-xl" style={{ color: face.textColor }}>
                  Add a <strong>{face.label}</strong> card!
                </p>
                <p className="text-xs font-body mt-1" style={{ color: face.textColor, opacity: 0.75 }}>
                  Draw a {face.label.toLowerCase()} card and continue your story.
                </p>
              </>
            )}
          </div>
        )}

        {/* Roll button */}
        <button onClick={roll} disabled={rolling} className="btn-primary w-full py-3.5 text-lg mb-5 disabled:opacity-60 disabled:cursor-not-allowed">
          {rolling ? '🎲 Rolling...' : '🎲 Roll the Dice!'}
        </button>

        {/* Face guide */}
        <div className="mb-3">
          <p className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide mb-2">6 faces</p>
          <div className="flex flex-wrap gap-1.5">
            {FACES.map(f => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-body border"
                style={{ backgroundColor: f.bg, borderColor: f.border, color: f.textColor, fontWeight: 700 }}
              >
                {f.emoji} {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div>
            <p className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide mb-2">Recent rolls</p>
            <div className="flex flex-wrap gap-1.5">
              {history.map((h, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-body font-extrabold"
                  style={{ backgroundColor: h.bg, borderColor: h.border, color: h.textColor }}
                >
                  {h.emoji} {h.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
