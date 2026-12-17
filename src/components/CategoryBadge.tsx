import React from 'react'
import type { CardCategory } from '../types'

const CATEGORY_CONFIG: Record<CardCategory, { emoji: string; label: string; bg: string; text: string; border: string }> = {
  characters:  { emoji: '🐾', label: 'Character',  bg: 'bg-violet-100',  text: 'text-violet-800',  border: 'border-violet-200'  },
  objects:     { emoji: '📦', label: 'Object',      bg: 'bg-sky-100',     text: 'text-sky-800',     border: 'border-sky-200'     },
  phrases:     { emoji: '💬', label: 'Phrase',      bg: 'bg-rose-100',    text: 'text-rose-800',    border: 'border-rose-200'    },
  plot_twists: { emoji: '⚡', label: 'Plot Twist',  bg: 'bg-orange-100',  text: 'text-orange-800',  border: 'border-orange-200'  },
  states:      { emoji: '✨', label: 'State',       bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
  starters:    { emoji: '🌟', label: 'Starter',     bg: 'bg-amber-100',   text: 'text-amber-800',   border: 'border-amber-200'   },
}

export const CATEGORY_STRIP_COLOR: Record<CardCategory, string> = {
  characters:  'bg-violet-400',
  objects:     'bg-sky-400',
  phrases:     'bg-rose-400',
  plot_twists: 'bg-orange-400',
  states:      'bg-emerald-400',
  starters:    'bg-amber-400',
}

interface CategoryBadgeProps {
  category: CardCategory
  size?: 'sm' | 'md'
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const cfg = CATEGORY_CONFIG[category]
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-3 py-1'

  return (
    <span className={`category-badge border ${cfg.bg} ${cfg.text} ${cfg.border} ${sizeClass}`}>
      <span>{cfg.emoji}</span>
      <span>{cfg.label}</span>
    </span>
  )
}

export function getCategoryConfig(category: CardCategory) {
  return CATEGORY_CONFIG[category]
}
