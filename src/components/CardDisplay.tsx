import React, { useState } from 'react'
import { DECK_THEMES } from '../config/theme'
import { resolveCardImage } from '../services/cardImages'
import type { Card, CardCategory } from '../types'
import { CategoryBadge } from './CategoryBadge'

/** Ornamental Art Nouveau card back matching the real deck palette */
export function CardBack({ category, className = '' }: { category: CardCategory; className?: string }) {
  const theme = DECK_THEMES[category]
  return (
    <div
      className={`w-full h-full rounded-2xl p-2 flex flex-col items-center justify-center relative overflow-hidden select-none ${className}`}
      style={{
        backgroundColor: theme.frame,
        boxShadow: 'inset 0 0 0 2px rgba(255,253,248,0.45)',
      }}
    >
      <div
        className="w-full h-full rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 relative"
        style={{
          borderColor: 'rgba(255, 250, 240, 0.72)',
          background: `radial-gradient(circle at 50% 45%, rgba(255,253,248,0.18), rgba(43,28,18,0.12))`,
        }}
      >
        {/* Corner botanical dots */}
        <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-paper-50/70" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-paper-50/70" />
        <span className="absolute bottom-1.5 left-1.5 w-2 h-2 rounded-full bg-paper-50/70" />
        <span className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-paper-50/70" />

        <span className="text-2xl drop-shadow-sm">{theme.emoji}</span>
        <span className="font-display text-sm tracking-wider text-paper-50/95 uppercase">
          {theme.dieCode}
        </span>
        <span className="font-body text-[0.62rem] font-extrabold uppercase tracking-widest text-paper-50/80 text-center px-1 leading-tight">
          {theme.label}
        </span>
      </div>
    </div>
  )
}

interface CardDisplayProps {
  card: Card
  onClick?: () => void
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  selected?: boolean
  usedInStory?: boolean
  exactMatch?: boolean
  revealOnMount?: boolean
  locked?: boolean
  onRemove?: () => void
  onHold?: () => void
  onSwap?: () => void
  customCaption?: string
}

const SIZE_CLASSES = {
  xs: 'w-24',
  sm: 'w-32',
  md: 'w-40',
  lg: 'w-48',
  xl: 'w-60',
}

export function CardDisplay({
  card,
  onClick,
  size = 'md',
  selected = false,
  usedInStory = false,
  exactMatch,
  revealOnMount = false,
  locked = false,
  onRemove,
  onHold,
  onSwap,
  customCaption,
}: CardDisplayProps) {
  const [imgError, setImgError] = useState(false)
  const theme = DECK_THEMES[card.category]

  const cardWidth = SIZE_CLASSES[size]

  return (
    <div className={`${cardWidth} flex-shrink-0 group relative ${revealOnMount ? 'animate-deal-in' : ''}`}>
      {/* Quick floating controls */}
      <div className="absolute -top-2 -right-2 z-30 flex items-center gap-1">
        {usedInStory && (
          <span
            title={
              card.category === 'phrases' && exactMatch === false
                ? 'Mentioned—try using the exact phrase!'
                : 'Woven into your story!'
            }
            className={`px-2 py-0.5 rounded-full text-[0.65rem] font-body font-extrabold shadow-md border border-white flex items-center gap-0.5 ${
              card.category === 'phrases' && exactMatch === false
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-600 text-white'
            }`}
          >
            {card.category === 'phrases' && exactMatch === false ? '≈ Almost' : '✓ Used'}
          </span>
        )}
        {locked && (
          <span
            title="Fixed card for this mode"
            className="px-2 py-0.5 rounded-full text-[0.65rem] font-body font-extrabold bg-ink text-paper-50 shadow-md border border-paper-300"
          >
            🔒
          </span>
        )}
        {!locked && onRemove && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onRemove()
            }}
            className="w-6 h-6 rounded-full bg-rose-600 text-white border-2 border-white shadow-md flex items-center justify-center text-xs font-extrabold hover:bg-rose-700 active:scale-90 transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            aria-label={`Remove ${card.text ?? card.id}`}
            title="Remove card"
          >
            ×
          </button>
        )}
      </div>

      {/* Crisp Illustrated Storybook Card (front artwork always visible & tactile) */}
      <div
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={onClick ? e => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
        className={`relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-paper-50 shadow-card group-hover:shadow-card-hover transition-all duration-200 ${
          onClick ? 'cursor-pointer hover:-translate-y-1.5 hover:rotate-[-0.8deg]' : ''
        } ${selected ? 'ring-4 ring-machine-orange ring-offset-2 ring-offset-paper-100' : ''}`}
        style={{
          boxShadow: usedInStory
            ? `0 8px 22px -6px ${theme.glow}, 0 0 0 2.5px #10B981`
            : `0 8px 22px -6px ${theme.glow}, 0 2px 6px rgba(43,28,18,0.12)`,
        }}
      >
        {!imgError ? (
          <img
            src={resolveCardImage(card.image)}
            alt={card.text ?? `${theme.label} card`}
            loading="lazy"
            className="w-full h-full object-cover select-none"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center p-3 text-center gap-2 border-4 rounded-2xl"
            style={{ backgroundColor: theme.surface, borderColor: theme.frame, color: theme.ink }}
          >
            <span className="text-4xl">{theme.emoji}</span>
            <p className="font-display text-sm leading-snug">{card.text ?? card.id}</p>
          </div>
        )}

        {/* Subtle hover overlay with category pill & zoom hint */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
          <span className="text-[0.65rem] font-body font-extrabold text-paper-50 tracking-wide truncate">
            {theme.emoji} {theme.label}
          </span>
          <span className="text-[0.65rem] text-paper-100">🔍</span>
        </div>
      </div>

      {/* Optional card micro-actions (Hold / Swap) */}
      {(onHold || onSwap || customCaption) && (
        <div className="mt-1.5 flex items-center justify-center gap-1 flex-wrap">
          {customCaption && (
            <span className="text-[0.68rem] font-body font-extrabold text-ink-muted truncate max-w-full">
              {customCaption}
            </span>
          )}
          {onHold && !locked && (
            <button
              type="button"
              onClick={onHold}
              className="text-[0.68rem] font-body font-extrabold px-2 py-0.5 rounded-full bg-paper-50 border border-paper-300 text-ink-light hover:bg-paper-200 transition-colors"
              title="Keep this card in your Hold Pocket for later (1× per game)"
            >
              📌 Hold
            </button>
          )}
          {onSwap && !locked && (
            <button
              type="button"
              onClick={onSwap}
              className="text-[0.68rem] font-body font-extrabold px-2 py-0.5 rounded-full bg-paper-50 border border-paper-300 text-ink-light hover:bg-paper-200 transition-colors"
              title="Swap this card once per story"
            >
              🔀 Swap
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Stacked physical deck button for drawing cards from any of the 6 decks */
export function DeckStackButton({
  category,
  onDraw,
  count,
  disabled = false,
  highlight = false,
}: {
  category: CardCategory
  onDraw: () => void
  count?: number
  disabled?: boolean
  highlight?: boolean
}) {
  const theme = DECK_THEMES[category]
  return (
    <button
      type="button"
      onClick={onDraw}
      disabled={disabled}
      className={`deck-stack relative rounded-2xl p-2.5 text-left flex flex-col justify-between gap-1.5 border-2 transition-all active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed ${
        highlight ? 'ring-4 ring-machine-orange ring-offset-2 ring-offset-paper-100' : ''
      }`}
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.frame,
        color: theme.ink,
      }}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-lg leading-none">{theme.emoji}</span>
        <span
          className="text-[0.65rem] font-display px-1.5 py-0.5 rounded-md text-paper-50"
          style={{ backgroundColor: theme.frame }}
        >
          {theme.dieCode}
        </span>
      </div>
      <div>
        <p className="font-display text-xs sm:text-sm leading-tight">{theme.label}</p>
        {typeof count === 'number' && (
          <p className="text-[0.65rem] font-body font-bold opacity-75">
            {count > 0 ? `${count} drawn` : '+ Draw'}
          </p>
        )}
      </div>
    </button>
  )
}

interface CardFullProps {
  card: Card
  onClose: () => void
  onCopyText?: (text: string) => void
}

export function CardFull({ card, onClose, onCopyText }: CardFullProps) {
  const [imgError, setImgError] = useState(false)
  const [copied, setCopied] = useState(false)
  const theme = DECK_THEMES[card.category]

  function handleCopy() {
    if (!card.text) return
    navigator.clipboard?.writeText(card.text).catch(() => {})
    onCopyText?.(card.text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="storybook-surface rounded-4xl max-w-md w-full p-5 sm:p-6 flex flex-col items-center gap-4 animate-card-pop max-h-[92vh] overflow-y-auto scroll-area"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between gap-2">
          <CategoryBadge category={card.category} showCode />
          {card.voice === 'first_person' && (
            <span className="text-xs font-body font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              🗣️ Keep 1st Person (I / my)
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-paper-200 hover:bg-paper-300 text-ink flex items-center justify-center font-extrabold transition-colors"
            aria-label="Close card preview"
          >
            ✕
          </button>
        </div>

        {/* Large card artwork */}
        <div
          className="w-60 sm:w-64 aspect-[2/3] rounded-3xl overflow-hidden shadow-card-hover bg-paper-50"
          style={{ boxShadow: `0 16px 36px -8px ${theme.glow}` }}
        >
          {!imgError ? (
            <img
              src={resolveCardImage(card.image)}
              alt={card.text ?? theme.label}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-3">
              <span className="text-6xl">{theme.emoji}</span>
              <p className="font-display text-2xl text-ink">{card.text}</p>
            </div>
          )}
        </div>

        {/* Exact text + prompt hint + rule */}
        <div className="w-full flex flex-col gap-2.5 text-center">
          {card.text && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <p className="font-display text-xl text-ink">
                {card.category === 'phrases' ? `"${card.text}"` : card.text}
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-body font-extrabold px-2.5 py-1 rounded-full bg-paper-200 hover:bg-paper-300 text-ink transition-colors"
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
          )}

          {card.promptHint && (
            <div
              className="rounded-2xl px-4 py-2.5 border text-sm font-body font-bold leading-snug"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.badgeBorder,
                color: theme.ink,
              }}
            >
              💡 {card.promptHint}
            </div>
          )}

          <p className="text-xs font-body text-ink-muted leading-snug">
            {theme.ruleSummary}
          </p>
        </div>
      </div>
    </div>
  )
}
