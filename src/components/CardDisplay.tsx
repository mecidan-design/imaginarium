import React, { useState } from 'react'
import { CategoryBadge, CATEGORY_STRIP_COLOR } from './CategoryBadge'
import type { Card } from '../types'
import { resolveCardImage } from '../services/cardImages'

interface CardDisplayProps {
  card: Card
  onClick?: () => void
  size?: 'sm' | 'md' | 'lg' | 'xl'
  selected?: boolean
  showCategory?: boolean
}

const SIZE_CONFIG = {
  sm:  { outer: 'w-28',  img: 'h-24', text: 'text-xs',   badge: 'sm' as const },
  md:  { outer: 'w-36',  img: 'h-32', text: 'text-xs',   badge: 'sm' as const },
  lg:  { outer: 'w-48',  img: 'h-44', text: 'text-sm',   badge: 'md' as const },
  xl:  { outer: 'w-64',  img: 'h-56', text: 'text-base', badge: 'md' as const },
}

/* Thicker category strip height per size */
const STRIP_HEIGHT: Record<string, string> = { sm: 'h-1.5', md: 'h-2', lg: 'h-2.5', xl: 'h-3' }

export function CardDisplay({ card, onClick, size = 'md', selected = false, showCategory = true }: CardDisplayProps) {
  const [imgError, setImgError] = useState(false)
  const cfg = SIZE_CONFIG[size]
  const stripColor = CATEGORY_STRIP_COLOR[card.category]
  const stripH = STRIP_HEIGHT[size]

  return (
    <div
      onClick={onClick}
      className={`
        story-card ${cfg.outer} flex-shrink-0 relative
        ${onClick ? 'cursor-pointer' : ''}
        ${selected ? 'ring-4 ring-machine-orange ring-offset-2 shadow-warm' : ''}
      `}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      {/* Category colour strip */}
      <div className={`${stripH} w-full ${stripColor} flex-shrink-0`} />

      {/* Image area */}
      <div className={`${cfg.img} w-full bg-gradient-to-b from-paper-50 to-paper-100 flex items-center justify-center flex-shrink-0`}>
        {!imgError ? (
          <img
            src={resolveCardImage(card.image)}
            alt={card.text ?? `${card.category} card`}
            className="w-full h-full object-contain p-1.5"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-3 text-center">
            <span className="text-3xl">{getCategoryEmoji(card.category)}</span>
            <span className={`${cfg.text} text-ink-muted font-body`}>{card.id}</span>
          </div>
        )}
      </div>

      {/* Phrase text */}
      {card.text && (
        <div className="px-2 py-1.5 bg-gradient-to-r from-rose-50 to-pink-50 border-t border-rose-100">
          <p className={`${cfg.text} font-body font-extrabold text-rose-800 text-center leading-snug`}>
            "{card.text}"
          </p>
        </div>
      )}

      {/* Category badge */}
      {showCategory && (
        <div className="px-2 pb-2 pt-1 flex justify-center">
          <CategoryBadge category={card.category} size={cfg.badge} />
        </div>
      )}

      {/* Wildcard star badge */}
      {card.wildcard && (
        <div className="absolute top-2 right-2 bg-amber-400 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-sm font-body font-extrabold">
          ★
        </div>
      )}
    </div>
  )
}

function getCategoryEmoji(category: string): string {
  const map: Record<string, string> = {
    characters: '🐾', objects: '📦', phrases: '💬',
    plot_twists: '⚡', states: '✨', starters: '🌟',
  }
  return map[category] ?? '🃏'
}

interface CardFullProps {
  card: Card
  onClose?: () => void
}

export function CardFull({ card, onClose }: CardFullProps) {
  const [imgError, setImgError] = useState(false)
  const stripColor = CATEGORY_STRIP_COLOR[card.category]

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-warm-lg overflow-hidden max-w-sm w-full animate-card-pop"
        onClick={e => e.stopPropagation()}
        style={{ border: '2px solid #EDCFA0' }}
      >
        <div className={`h-3 w-full ${stripColor}`} />
        <div className="flex flex-col items-center p-6 gap-4">
          {!imgError ? (
            <img
              src={resolveCardImage(card.image)}
              alt={card.text ?? `${card.category} card`}
              className="w-full max-h-80 object-contain rounded-2xl"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-48 flex items-center justify-center">
              <span className="text-6xl">{getCategoryEmoji(card.category)}</span>
            </div>
          )}
          {card.text && (
            <p className="font-body font-extrabold text-xl text-rose-800 text-center">"{card.text}"</p>
          )}
          <CategoryBadge category={card.category} />
          {onClose && (
            <button onClick={onClose} className="btn-secondary text-sm">Close ✕</button>
          )}
        </div>
      </div>
    </div>
  )
}
