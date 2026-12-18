import React from 'react'
import { DECK_THEMES } from '../config/theme'
import type { CardCategory } from '../types'

export const CATEGORY_STRIP_COLOR: Record<CardCategory, string> = {
  characters: 'bg-[#8FA373]',
  objects: 'bg-[#E0AE42]',
  phrases: 'bg-[#9279B4]',
  plot_twists: 'bg-[#667A8E]',
  states: 'bg-[#C78A32]',
  starters: 'bg-[#D9814C]',
}

interface CategoryBadgeProps {
  category: CardCategory
  size?: 'xs' | 'sm' | 'md'
  showCode?: boolean
}

export function CategoryBadge({ category, size = 'md', showCode = false }: CategoryBadgeProps) {
  const theme = DECK_THEMES[category]
  const sizeClass =
    size === 'xs'
      ? 'text-[0.65rem] px-2 py-0.5'
      : size === 'sm'
        ? 'text-xs px-2.5 py-0.5'
        : 'text-xs px-3 py-1'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-body font-extrabold border leading-tight ${sizeClass}`}
      style={{
        backgroundColor: theme.badgeBg,
        borderColor: theme.badgeBorder,
        color: theme.badgeText,
      }}
    >
      <span aria-hidden="true">{theme.emoji}</span>
      <span>{theme.label}</span>
      {showCode && (
        <span className="opacity-65 text-[0.65rem] ml-0.5">({theme.dieCode})</span>
      )}
    </span>
  )
}

export function getCategoryConfig(category: CardCategory) {
  return DECK_THEMES[category]
}
