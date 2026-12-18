import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { CardDisplay, CardFull } from '../components/CardDisplay'
import { CEFR_LEVELS, CEFR_LEVEL_ORDER, DECK_THEMES } from '../config/theme'
import { useGame } from '../context/GameContext'
import { cards as allCards } from '../hooks/useGameService'
import { soundService } from '../services/soundService'
import type { Card, CardCategory } from '../types'

const HERO_CATEGORIES: CardCategory[] = ['starters', 'characters', 'objects', 'phrases', 'states', 'plot_twists']

function pickHeroShowcase(seedOffset: number): Card[] {
  const picks: Card[] = []
  for (let i = 0; i < HERO_CATEGORIES.length; i++) {
    const cat = HERO_CATEGORIES[i]
    const pool = allCards.filter(c => c.category === cat && c.text)
    if (pool.length === 0) continue
    const idx = (seedOffset * 7 + i * 13) % pool.length
    picks.push(pool[idx])
  }
  return picks
}

export function HomeScreen() {
  const navigate = useNavigate()
  const { startSession, cefrLevel, setCefrLevel } = useGame()
  const [shuffleSeed, setShuffleSeed] = useState(() => Math.floor(Math.random() * 40))
  const [focusedCard, setFocusedCard] = useState<Card | null>(null)
  const [starting, setStarting] = useState(false)

  const showcaseCards = useMemo(() => pickHeroShowcase(shuffleSeed), [shuffleSeed])

  function handleShufflePreview() {
    soundService.playCardFlip()
    setShuffleSeed(prev => prev + 1)
  }

  async function handleQuickPlay() {
    setStarting(true)
    try {
      await startSession('solo', '', '', cefrLevel)
      navigate('/play')
    } finally {
      setStarting(false)
    }
  }

  return (
    <Layout wide>
      <div className="px-4 sm:px-6 pt-6 sm:pt-10 pb-8 flex flex-col gap-10">
        {/* Hero Tabletop Showcase */}
        <section className="storybook-surface rounded-5xl p-6 sm:p-10 relative overflow-hidden">
          {/* Decorative soft color glows matching the real card decks */}
          <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-deck-starter/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-deck-phrase/15 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-deck-object/10 blur-3xl" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.15fr_0.95fr] items-center">
            {/* Left Copy & Zero-Friction CTAs */}
            <div className="flex flex-col items-start gap-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-paper-100 border border-deck-starter/40 text-xs font-body font-extrabold uppercase tracking-widest text-deck-starter">
                <span>✦</span>
                <span>Mr TeacherDan&apos;s Storybook Studio</span>
                <span>✦</span>
              </div>

              <div>
                <h1
                  className="font-display text-ink leading-[1.02]"
                  style={{ fontSize: 'clamp(2.5rem, 6vw, 4.1rem)' }}
                >
                  Imaginarium{' '}
                  <span className="text-deck-starter">Machine</span>
                </h1>
                <p className="font-body text-base sm:text-lg text-ink-light mt-3 max-w-xl leading-relaxed">
                  Roll the Story Die, flip illustrated cards from <strong>6 enchanted decks</strong>,
                  weave your tale in English, summon <strong>✦✦✦ Creative Sparks</strong>, and unlock{' '}
                  <strong>5/5 Storytelling Medals</strong>.
                </p>
              </div>

              {/* Level Picker Pills */}
              <div className="flex flex-col gap-1.5 w-full">
                <span className="text-[0.7rem] font-body font-extrabold uppercase tracking-wider text-ink-muted">
                  Choose your English level (calibrates feedback &amp; medals)
                </span>
                <div className="flex flex-wrap gap-2">
                  {CEFR_LEVEL_ORDER.map(lvl => {
                    const info = CEFR_LEVELS[lvl]
                    const active = cefrLevel === lvl
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCefrLevel(lvl)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
                          active
                            ? 'bg-ink text-paper-50 border-ink shadow-sm scale-[1.03]'
                            : 'bg-paper-50 text-ink-light border-paper-200 hover:border-paper-300'
                        }`}
                      >
                        {info.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Main Action Buttons — NO name/title barrier! */}
              <div className="flex flex-wrap items-center gap-3 pt-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleQuickPlay}
                  disabled={starting}
                  className="btn-primary text-base sm:text-lg px-7 py-3.5 flex-1 sm:flex-initial"
                >
                  {starting ? '🃏 Dealing cards...' : '🎲 Quick Play Solo'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/modes')}
                  className="btn-secondary text-base px-6 py-3.5 flex-1 sm:flex-initial"
                >
                  🎭 All 7 Modes
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-body font-extrabold text-ink-muted pt-1">
                <span>🃏 299 illustrated cards</span>
                <span>·</span>
                <span>🏆 7 pillars &amp; 5/5 medals</span>
                <span>·</span>
                <span>📄 Word &amp; Gmail draft export</span>
              </div>
            </div>

            {/* Right Interactive Fanned Card Showcase */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-full max-w-md h-[320px] sm:h-[360px] flex items-center justify-center">
                {showcaseCards.slice(0, 5).map((card, i) => {
                  const offsets = [
                    { x: -118, y: 24, rot: -16, z: 10 },
                    { x: -62, y: 6, rot: -8, z: 20 },
                    { x: 0, y: -6, rot: 0, z: 30 },
                    { x: 62, y: 8, rot: 8, z: 20 },
                    { x: 118, y: 26, rot: 16, z: 10 },
                  ][i]
                  return (
                    <div
                      key={`${shuffleSeed}-${card.id}`}
                      style={{
                        transform: `translate(${offsets.x}px, ${offsets.y}px) rotate(${offsets.rot}deg)`,
                        zIndex: offsets.z,
                      }}
                      className="absolute transition-all duration-300 hover:!z-40 hover:scale-105"
                    >
                      <CardDisplay
                        card={card}
                        size="sm"
                        revealOnMount
                        onClick={() => {
                          soundService.playCardFlip()
                          setFocusedCard(card)
                        }}
                      />
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center gap-3 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={handleShufflePreview}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  🔀 Deal Fresh Preview
                </button>
                <span className="text-xs font-body text-ink-muted">
                  Tap any card to inspect its rule &amp; prompt
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* The 6 Enchanted Decks Strip */}
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-display text-2xl text-ink">Inside the Machine: 6 Card Decks</h2>
              <p className="font-body text-sm text-ink-muted">
                Every deck plays a unique role in shaping your English story.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/library')}
              className="text-xs font-body font-extrabold text-deck-starter hover:underline"
            >
              Browse all 299 cards →
            </button>
          </div>

          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {HERO_CATEGORIES.map(cat => {
              const t = DECK_THEMES[cat]
              const count = allCards.filter(c => c.category === cat).length
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate(`/library?category=${cat}`)}
                  className="rounded-3xl p-4 border-2 text-left flex flex-col gap-2 hover:-translate-y-1 transition-all shadow-sm hover:shadow-card"
                  style={{
                    backgroundColor: t.surface,
                    borderColor: t.badgeBorder,
                    color: t.ink,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{t.emoji}</span>
                    <span
                      className="text-[0.65rem] font-display px-2 py-0.5 rounded-full text-paper-50"
                      style={{ backgroundColor: t.frame }}
                    >
                      {count}
                    </span>
                  </div>
                  <p className="font-display text-base leading-tight">{t.pluralLabel}</p>
                  <p className="text-[0.72rem] font-body opacity-85 leading-snug line-clamp-3">
                    {t.ruleSummary}
                  </p>
                </button>
              )
            })}
          </div>
        </section>

        {/* Quick Navigation Feature Cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => navigate('/sessions')}
            className="storybook-surface rounded-3xl p-5 text-left hover:-translate-y-1 transition-all flex items-start gap-3.5"
          >
            <span className="text-3xl">📖</span>
            <div>
              <h3 className="font-display text-lg text-ink">Saved Stories</h3>
              <p className="text-xs font-body text-ink-muted mt-1 leading-snug">
                Reopen past drafts, check earned medals, download Word docs, or send to your teacher.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/rules')}
            className="storybook-surface rounded-3xl p-5 text-left hover:-translate-y-1 transition-all flex items-start gap-3.5"
          >
            <span className="text-3xl">📜</span>
            <div>
              <h3 className="font-display text-lg text-ink">Illustrated Rulebook</h3>
              <p className="text-xs font-body text-ink-muted mt-1 leading-snug">
                Learn the Story Die faces, the 9 mixable genres, and how all 7 classroom modes work.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/teacher')}
            className="storybook-surface rounded-3xl p-5 text-left hover:-translate-y-1 transition-all flex items-start gap-3.5"
          >
            <span className="text-3xl">🍎</span>
            <div>
              <h3 className="font-display text-lg text-ink">Teacher Workshop</h3>
              <p className="text-xs font-body text-ink-muted mt-1 leading-snug">
                Configure ✦✦✦ AI Spark Worker, Google Draft OAuth, Projector Mode, and deck analytics.
              </p>
            </div>
          </button>
        </section>
      </div>

      {focusedCard && <CardFull card={focusedCard} onClose={() => setFocusedCard(null)} />}
    </Layout>
  )
}
