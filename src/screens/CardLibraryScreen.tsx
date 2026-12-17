import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CardDisplay, CardFull } from '../components/CardDisplay'
import { CategoryBadge } from '../components/CategoryBadge'
import { cards } from '../hooks/useGameService'
import type { Card, CardCategory } from '../types'

const ALL_CATEGORIES: CardCategory[] = ['starters', 'characters', 'objects', 'phrases', 'states', 'plot_twists']

const CATEGORY_LABELS: Record<CardCategory, string> = {
  starters:    '🌟 Starters',
  characters:  '🐾 Characters',
  objects:     '📦 Objects',
  phrases:     '💬 Phrases',
  states:      '✨ States',
  plot_twists: '⚡ Plot Twists',
}

export function CardLibraryScreen() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState<CardCategory | 'all'>('all')
  const [search, setSearch] = useState('')
  const [focusedCard, setFocusedCard] = useState<Card | null>(null)

  const filtered = useMemo(() => {
    let result = cards
    if (activeCategory !== 'all') {
      result = result.filter(c => c.category === activeCategory)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(c =>
        c.id.toLowerCase().includes(q) ||
        (c.text ?? '').toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q)) ||
        c.category.toLowerCase().includes(q)
      )
    }
    return result
  }, [activeCategory, search])

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = {}
    for (const c of cards) {
      map[c.category] = (map[c.category] ?? 0) + 1
    }
    return map
  }, [])

  return (
    <Layout>
      <PageHeader
        title="Card Library"
        subtitle={`${filtered.length} of ${cards.length} cards`}
        onBack={() => navigate('/')}
      />

      <div className="flex flex-col px-4 gap-3 flex-1 overflow-hidden">

        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-lg">🔍</span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search cards..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink text-lg"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scroll-area" style={{ scrollbarWidth: 'none' }}>
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
              activeCategory === 'all'
                ? 'bg-machine-orange text-white border-machine-orange'
                : 'bg-white text-ink-muted border-paper-200 hover:border-paper-300'
            }`}
          >
            All ({cards.length})
          </button>
          {ALL_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
                activeCategory === cat
                  ? 'bg-machine-orange text-white border-machine-orange'
                  : 'bg-white text-ink-muted border-paper-200 hover:border-paper-300'
              }`}
            >
              {CATEGORY_LABELS[cat]} ({countByCategory[cat] ?? 0})
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-8">
            <span className="text-5xl">🔍</span>
            <p className="font-body text-ink-muted">No cards match your search.</p>
            <button onClick={() => { setSearch(''); setActiveCategory('all') }} className="btn-secondary text-sm">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="flex-1 scroll-area overflow-y-auto pb-2">
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
              {filtered.map(card => (
                <div key={card.id} className="flex justify-center">
                  <CardDisplay card={card} size="sm" onClick={() => setFocusedCard(card)} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {focusedCard && (
        <CardFull card={focusedCard} onClose={() => setFocusedCard(null)} />
      )}
    </Layout>
  )
}
