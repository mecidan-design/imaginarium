import React from 'react'
import type { GameMode } from '../types'

const MODE_EMOJIS: Record<string, string> = {
  solo:           '✏️',
  pass_along:     '🔄',
  echo:           '🔁',
  reverse_ending: '⏪',
  free:           '🎨',
  drawing:        '🖍️',
  acting:         '🎭',
}

const MODE_COLORS: Record<string, { bg: string; border: string; accent: string; icon: string }> = {
  solo:           { bg: 'bg-amber-50',   border: 'border-amber-200',   accent: 'text-amber-700',   icon: 'bg-amber-100'   },
  pass_along:     { bg: 'bg-sky-50',     border: 'border-sky-200',     accent: 'text-sky-700',     icon: 'bg-sky-100'     },
  echo:           { bg: 'bg-violet-50',  border: 'border-violet-200',  accent: 'text-violet-700',  icon: 'bg-violet-100'  },
  reverse_ending: { bg: 'bg-rose-50',    border: 'border-rose-200',    accent: 'text-rose-700',    icon: 'bg-rose-100'    },
  free:           { bg: 'bg-emerald-50', border: 'border-emerald-200', accent: 'text-emerald-700', icon: 'bg-emerald-100' },
  drawing:        { bg: 'bg-orange-50',  border: 'border-orange-200',  accent: 'text-orange-700',  icon: 'bg-orange-100'  },
  acting:         { bg: 'bg-pink-50',    border: 'border-pink-200',    accent: 'text-pink-700',    icon: 'bg-pink-100'    },
}

const MODE_CATEGORIES: Record<string, { label: string; emoji: string }[]> = {
  solo:           [{ label: 'Starter', emoji: '🌟' }, { label: 'Object', emoji: '📦' }, { label: 'State', emoji: '✨' }],
  pass_along:     [{ label: 'Phrase', emoji: '💬' }, { label: 'Character', emoji: '🐾' }],
  echo:           [{ label: 'Starter', emoji: '🌟' }, { label: 'Character', emoji: '🐾' }],
  reverse_ending: [{ label: 'Plot Twist', emoji: '⚡' }, { label: 'State', emoji: '✨' }],
  free:           [{ label: 'Any cards', emoji: '🃏' }],
  drawing:        [{ label: 'Object', emoji: '📦' }, { label: 'Character', emoji: '🐾' }],
  acting:         [{ label: 'Phrase', emoji: '💬' }, { label: 'State', emoji: '✨' }, { label: 'Object', emoji: '📦' }],
}

interface ModeCardProps {
  mode: GameMode
  onSelect: (mode: GameMode) => void
  selected?: boolean
}

export function ModeCard({ mode, onSelect, selected = false }: ModeCardProps) {
  const emoji = MODE_EMOJIS[mode.id] ?? '🎲'
  const colors = MODE_COLORS[mode.id] ?? { bg: 'bg-paper-100', border: 'border-paper-200', accent: 'text-ink', icon: 'bg-paper-200' }
  const categories = MODE_CATEGORIES[mode.id] ?? []

  return (
    <button
      onClick={() => onSelect(mode)}
      className={`
        w-full text-left p-4 rounded-3xl border-2 transition-all duration-150
        ${colors.bg} ${colors.border}
        ${selected ? 'ring-4 ring-machine-orange ring-offset-2 shadow-warm' : 'hover:shadow-card'}
        active:scale-95
      `}
    >
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 rounded-2xl ${colors.icon} flex items-center justify-center text-2xl flex-shrink-0 border ${colors.border}`}>
          {emoji}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display text-lg text-ink leading-tight">{mode.name}</h3>
            {selected && (
              <span className="text-xs bg-machine-orange text-white px-2 py-0.5 rounded-full font-body font-extrabold">
                Selected!
              </span>
            )}
          </div>
          <p className="text-sm text-ink-muted mt-1 leading-snug">{mode.shortDescription}</p>

          <div className={`flex items-center gap-3 mt-2 text-xs font-body font-extrabold ${colors.accent}`}>
            <span>⏱ {mode.defaultRoundMinutes} min</span>
            <span>👥 {mode.minimumPlayers === 1 ? 'Solo or group' : `${mode.minimumPlayers}+ players`}</span>
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3 pl-1">
          {categories.map(cat => (
            <span
              key={cat.label}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/70 rounded-full text-xs font-body font-extrabold text-ink-muted border border-paper-200"
            >
              {cat.emoji} {cat.label}
            </span>
          ))}
        </div>
      )}

      <p className="text-xs text-ink-muted mt-2.5 italic leading-snug pl-1">
        💡 {mode.classroomUse}
      </p>
    </button>
  )
}
