import React from 'react'
import { DECK_THEMES } from '../config/theme'
import type { GameMode, GameModeId } from '../types'

const MODE_VISUALS: Record<
  GameModeId,
  { emoji: string; accent: string; surface: string; border: string; tag: string }
> = {
  solo: {
    emoji: '✍️',
    accent: '#D9814C',
    surface: '#FDE9D5',
    border: '#E4A374',
    tag: 'Turn-by-Turn Dice',
  },
  pass_along: {
    emoji: '🔄',
    accent: '#8FA373',
    surface: '#EEF3E4',
    border: '#B1C494',
    tag: 'Group Relay',
  },
  echo: {
    emoji: '🗣️',
    accent: '#9279B4',
    surface: '#EFEAF6',
    border: '#B8A4D4',
    tag: 'Oral Memory Chain',
  },
  reverse_ending: {
    emoji: '⏪',
    accent: '#667A8E',
    surface: '#EBF0F4',
    border: '#9BB0C2',
    tag: 'Backwards Mystery',
  },
  free: {
    emoji: '✨',
    accent: '#E0AE42',
    surface: '#FDF4DC',
    border: '#E8C56E',
    tag: '9-Genre Sandbox',
  },
  drawing: {
    emoji: '🎨',
    accent: '#C78A32',
    surface: '#FBF0D9',
    border: '#DFB165',
    tag: 'Sketch + Story',
  },
  acting: {
    emoji: '🎭',
    accent: '#B05D72',
    surface: '#F8EAEE',
    border: '#D9A3B0',
    tag: 'Live Stage + 30s Finale',
  },
}

interface ModeCardProps {
  mode: GameMode
  onPlay: (mode: GameMode) => void
  loading?: boolean
}

export function ModeCard({ mode, onPlay, loading = false }: ModeCardProps) {
  const vis = MODE_VISUALS[mode.id]

  return (
    <button
      type="button"
      onClick={() => onPlay(mode)}
      disabled={loading}
      className="group w-full text-left storybook-surface rounded-3xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 hover:shadow-card-hover transition-all duration-200 active:scale-[0.98] disabled:opacity-60 relative overflow-hidden"
    >
      {/* Subtle top ribbon */}
      <div
        className="absolute top-0 inset-x-0 h-1.5"
        style={{ backgroundColor: vis.accent }}
      />

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 flex-shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform"
            style={{ backgroundColor: vis.surface, borderColor: vis.border }}
          >
            {vis.emoji}
          </div>
          <span
            className="text-[0.68rem] font-body font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border"
            style={{ backgroundColor: vis.surface, borderColor: vis.border, color: '#2B1C12' }}
          >
            {vis.tag}
          </span>
        </div>

        <div>
          <h3 className="font-display text-xl text-ink group-hover:text-machine-orange transition-colors">
            {mode.name}
          </h3>
          <p className="font-body text-sm text-ink-light mt-1 leading-snug">
            {mode.shortDescription}
          </p>
        </div>

        {/* Starting decks preview */}
        <div className="flex flex-wrap gap-1.5">
          {mode.requiredCategories.map(cat => {
            const t = DECK_THEMES[cat]
            return (
              <span
                key={cat}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.7rem] font-body font-extrabold border"
                style={{
                  backgroundColor: t.badgeBg,
                  borderColor: t.badgeBorder,
                  color: t.badgeText,
                }}
              >
                {t.emoji} {t.label}
              </span>
            )
          })}
        </div>
      </div>

      {/* Footer row */}
      <div className="pt-3 border-t border-paper-200 flex items-center justify-between gap-2 text-xs font-body font-extrabold">
        <div className="flex items-center gap-3 text-ink-muted">
          <span>⏱ {mode.defaultRoundMinutes}m</span>
          <span>👥 {mode.minimumPlayers === 1 ? '1+ players' : `${mode.minimumPlayers}+ players`}</span>
        </div>
        <span
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-white transition-transform group-hover:translate-x-0.5"
          style={{ backgroundColor: vis.accent }}
        >
          {loading ? 'Dealing…' : 'Deal Cards →'}
        </span>
      </div>
    </button>
  )
}
