import React, { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CardDisplay, CardFull } from '../components/CardDisplay'
import { DECK_THEMES } from '../config/theme'
import { cards } from '../hooks/useGameService'
import { soundService } from '../services/soundService'
import type { Card, CardCategory } from '../types'

const ALL_CATEGORIES: CardCategory[] = [
  'starters',
  'characters',
  'objects',
  'phrases',
  'states',
  'plot_twists',
]

export function CardLibraryScreen() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialCat = searchParams.get('category') as CardCategory | null

  const [activeCategory, setActiveCategory] = useState<CardCategory | 'all'>(
    initialCat && ALL_CATEGORIES.includes(initialCat) ? initialCat : 'all'
  )
  const [search, setSearch] = useState('')
  const [uniqueOnly, setUniqueOnly] = useState(true)
  const [focusedCard, setFocusedCard] = useState<Card | null>(null)

  const baseCards = useMemo(() => {
    if (!uniqueOnly) return cards
    const seen = new Set<string>()
    return cards.filter(c => {
      const key = `${c.category}::${(c.text ?? c.id).toLowerCase()}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [uniqueOnly])

  const filtered = useMemo(() => {
    let result = baseCards
    if (activeCategory !== 'all') {
      result = result.filter(c => c.category === activeCategory)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        c =>
          (c.text ?? '').toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.tags.some(t => t.toLowerCase().includes(q)) ||
          (c.promptHint ?? '').toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      )
    }
    return result
  }, [baseCards, activeCategory, search])

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = {}
    for (const c of baseCards) {
      map[c.category] = (map[c.category] ?? 0) + 1
    }
    return map
  }, [baseCards])

  function drawSurprise() {
    if (filtered.length === 0) return
    soundService.playCardFlip()
    const randomCard = filtered[Math.floor(Math.random() * filtered.length)]
    setFocusedCard(randomCard)
  }

  return (
    <Layout wide>
      <PageHeader
        title="The Imaginarium Deck"
        subtitle={`Showing ${filtered.length} of ${baseCards.length} ${uniqueOnly ? 'unique' : 'total'} cards (searchable by text & tags)`}
        onBack={() => navigate('/')}
        right={
          <button
            type="button"
            onClick={drawSurprise}
            className="btn-primary text-xs sm:text-sm py-2 px-4"
          >
            🎲 Surprise Card
          </button>
        }
      />

      <div className="px-4 sm:px-6 pb-8 flex flex-col gap-4">
        {/* Search & Unique Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted">🔍</span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search cards by text or keyword (e.g., "dragon", "carpet", "swear", "bored")...'
              className="w-full pl-10 pr-10 py-2.5 rounded-2xl border-2 border-paper-200 bg-paper-50 font-body text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-deck-starter"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink font-extrabold"
              >
                ✕
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-paper-50 border-2 border-paper-200 text-xs font-body font-extrabold text-ink-light cursor-pointer select-none">
            <input
              type="checkbox"
              checked={uniqueOnly}
              onChange={e => setUniqueOnly(e.target.checked)}
              className="accent-deck-starter"
            />
            Hide duplicate prints ({cards.length} total)
          </label>
        </div>

        {/* Authentic 6-Deck Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scroll-area">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
              activeCategory === 'all'
                ? 'bg-ink text-paper-50 border-ink shadow-sm'
                : 'bg-paper-50 text-ink-muted border-paper-200 hover:border-paper-300'
            }`}
          >
            All ({baseCards.length})
          </button>
          {ALL_CATEGORIES.map(cat => {
            const t = DECK_THEMES[cat]
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all"
                style={
                  active
                    ? { backgroundColor: t.frame, borderColor: t.frame, color: '#FFFDF9' }
                    : { backgroundColor: t.surface, borderColor: t.badgeBorder, color: t.ink }
                }
              >
                {t.emoji} {t.pluralLabel} ({countByCategory[cat] ?? 0})
              </button>
            )
          })}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="storybook-surface rounded-4xl p-12 text-center flex flex-col items-center gap-3">
            <span className="text-5xl">🔍</span>
            <p className="font-display text-xl text-ink">No cards match &ldquo;{search}&rdquo;</p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setActiveCategory('all')
              }}
              className="btn-secondary text-sm"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 justify-items-center">
            {filtered.map(card => (
              <CardDisplay
                key={card.id}
                card={card}
                size="sm"
                customCaption={card.text ?? card.id}
                onClick={() => {
                  soundService.playCardFlip()
                  setFocusedCard(card)
                }}
              />
            ))}
          </div>
        )}
      </div>

      {focusedCard && <CardFull card={focusedCard} onClose={() => setFocusedCard(null)} />}
    </Layout>
  )
}
