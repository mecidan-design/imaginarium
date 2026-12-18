import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CardDisplay } from '../components/CardDisplay'
import { DECK_THEMES, STORY_DIE_FACES, STORY_GENRES } from '../config/theme'
import { GAME_MODES } from '../config/gameModes'
import { cards as allCards } from '../hooks/useGameService'
import type { CardCategory } from '../types'

type RuleTab = 'basics' | 'decks' | 'modes' | 'medals'

const DECK_ORDER: CardCategory[] = [
  'starters',
  'characters',
  'objects',
  'phrases',
  'states',
  'plot_twists',
]

const MEDAL_SHOWCASE = [
  { emoji: '🃏', pillar: 'Card Mastery', medal: 'Deck Master', desc: 'Weave every drawn card and exact phrase naturally into your tale.' },
  { emoji: '🧭', pillar: 'Story Sense & Flow', medal: 'Plot Architect', desc: 'Build a clear beginning, rising action, and satisfying resolution.' },
  { emoji: '🛡️', pillar: 'Grammar & Accuracy', medal: 'Grammar Guardian', desc: 'Write clean English grammar, tenses, and punctuation for your CEFR level.' },
  { emoji: '✨', pillar: 'Vocabulary Spark', medal: 'Word Alchemist', desc: 'Use rich, varied words and invent fresh ideas beyond repeating cards.' },
  { emoji: '⚡', pillar: 'Imagination & Twists', medal: 'Twist Weaver', desc: 'Surprise readers with creative object uses, bold twists, and a great title.' },
  { emoji: '🎨', pillar: "Show, Don't Tell", medal: 'Scene Painter', desc: 'Reveal feelings through actions, voice, and vivid sensory details.' },
  { emoji: '✍️', pillar: 'Voice & Style', medal: 'Master Storyteller', desc: 'Keep a steady narrative voice (like 1st-person starters) and great rhythm.' },
]

export function RulesScreen() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<RuleTab>('basics')

  return (
    <Layout wide>
      <PageHeader
        title="Illustrated Rulebook"
        subtitle="Instructions to let your imagination fly—straight from the official Imaginarium manual"
        onBack={() => navigate('/')}
        right={
          <button
            type="button"
            onClick={() => navigate('/modes')}
            className="btn-primary text-sm py-2 px-4"
          >
            🎲 Play Now
          </button>
        }
      />

      <div className="px-4 sm:px-6 pb-8 flex flex-col gap-5">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'basics' as RuleTab, label: '📜 Core Rules & Die' },
            { id: 'decks' as RuleTab, label: '🃏 The 6 Decks' },
            { id: 'modes' as RuleTab, label: '🎭 7 Game Modes' },
            { id: 'medals' as RuleTab, label: '🏆 7 Pillars & Medals' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-body font-extrabold border-2 transition-all ${
                tab === t.id
                  ? 'bg-ink text-paper-50 border-ink shadow-sm'
                  : 'bg-paper-50 text-ink-light border-paper-200 hover:border-paper-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: BASICS, DIE & GENRES */}
        {tab === 'basics' && (
          <div className="flex flex-col gap-5">
            <div className="storybook-surface rounded-4xl p-6 grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-3">
                <h2 className="font-display text-2xl text-ink">Golden Rules of the Imaginarium</h2>
                <ul className="flex flex-col gap-2.5 text-sm font-body text-ink-light">
                  <li className="flex gap-2.5">
                    <span>🚫</span>
                    <span><strong>No sneaky shortcuts!</strong> You can&apos;t just &ldquo;kill&rdquo; the main character to end the story—invent a creative twist instead.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span>🤪</span>
                    <span><strong>The sillier, the better!</strong> Humour and nonsense are welcome. Respect every storyteller&apos;s ideas.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span>✍️</span>
                    <span><strong>+5 New Words rule:</strong> Each time you add a card, invent at least 5 new words (just repeating the card text doesn&apos;t count!).</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span>🗣️</span>
                    <span><strong>Keep first-person Starters:</strong> If your Starter uses <em>I / me / my</em> (e.g. &ldquo;In my dreams...&rdquo;), keep telling the story in that same voice.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span>🏷️</span>
                    <span><strong>Title at the end:</strong> Once your adventure is complete, invent the perfect title for it!</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="font-display text-2xl text-ink">About the Story Die</h2>
                <p className="text-sm font-body text-ink-muted">
                  Each face carries a colour and letter code that deals your next card:
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {STORY_DIE_FACES.map(f => (
                    <div
                      key={f.id}
                      className="rounded-2xl p-3 border-2 flex items-center gap-2.5"
                      style={{ backgroundColor: f.bg, borderColor: f.border, color: f.text }}
                    >
                      <span className="w-10 h-10 rounded-xl bg-black/10 flex flex-col items-center justify-center leading-none flex-shrink-0">
                        <span className="font-display text-base">{f.code}</span>
                        <span className="text-[0.55rem] font-body font-extrabold">{f.subCode}</span>
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm leading-tight">{f.label}</p>
                        <p className="text-[0.68rem] font-body opacity-80 leading-tight mt-0.5">
                          {f.isTheEnd ? 'End (Solo) or Wild Card' : `${f.emoji} Draws a card`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 9 Story Genres */}
            <div className="storybook-surface rounded-4xl p-6">
              <h2 className="font-display text-2xl text-ink mb-1">Mix &amp; Match 9 Story Genres</h2>
              <p className="text-sm font-body text-ink-muted mb-4">
                In the Imaginarium you can mix genres any way you like: an adventure with jokes, fantasy with mystery, or a scary tale that turns hilarious!
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {STORY_GENRES.map(g => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-paper-50 border border-paper-200 p-3 flex items-center gap-3"
                  >
                    <span className="text-2xl">{g.emoji}</span>
                    <div>
                      <p className="font-display text-base text-ink leading-tight">{g.label}</p>
                      <p className="text-xs font-body text-ink-muted">{g.vibe}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THE 6 DECKS */}
        {tab === 'decks' && (
          <div className="grid gap-4 md:grid-cols-2">
            {DECK_ORDER.map(cat => {
              const t = DECK_THEMES[cat]
              const sample = allCards.find(c => c.category === cat)
              return (
                <div
                  key={cat}
                  className="rounded-4xl p-5 border-2 flex gap-4 items-center"
                  style={{ backgroundColor: t.surface, borderColor: t.badgeBorder, color: t.ink }}
                >
                  {sample && <CardDisplay card={sample} size="xs" />}
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{t.emoji}</span>
                      <h3 className="font-display text-xl">{t.pluralLabel}</h3>
                    </div>
                    <p className="text-sm font-body leading-snug">{t.ruleSummary}</p>
                    {cat === 'plot_twists' && (
                      <p className="text-xs font-body opacity-85">
                        <strong>Double Plot Twist rule:</strong> Roll two twists in a row? Use both for pure chaos, or save one for the next turn!
                      </p>
                    )}
                    {cat === 'phrases' && (
                      <p className="text-xs font-body opacity-85">
                        <strong>Tip:</strong> Even in a third-person story, a character can say, think, or whisper a first-person phrase in quotes!
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* TAB 3: ALL 7 MODES */}
        {tab === 'modes' && (
          <div className="grid gap-4 md:grid-cols-2">
            {GAME_MODES.map(mode => (
              <div key={mode.id} className="storybook-surface rounded-3xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl text-ink">{mode.name}</h3>
                  <span className="text-xs font-body font-extrabold text-ink-muted">
                    ⏱ {mode.defaultRoundMinutes}m · 👥 {mode.minimumPlayers}+
                  </span>
                </div>
                <p className="text-sm font-body text-ink-light">{mode.shortDescription}</p>
                <ol className="flex flex-col gap-1.5 text-xs font-body text-ink-light">
                  {mode.instructions.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-deck-starter text-white font-display flex items-center justify-center text-[0.7rem] flex-shrink-0">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: 7 PILLARS & MEDALS */}
        {tab === 'medals' && (
          <div className="flex flex-col gap-4">
            <div className="storybook-surface rounded-3xl p-5">
              <h2 className="font-display text-2xl text-ink">How Your Story Is Measured (A1 – B2)</h2>
              <p className="text-sm font-body text-ink-light mt-1">
                When you finish your story, the Imaginarium awards <strong>1 to 5 stars</strong> in 7 storytelling pillars tailored to your English level. Hit <strong>5/5 stars</strong> in any category to unlock its golden <strong>Medal</strong>!
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MEDAL_SHOWCASE.map(m => (
                <div
                  key={m.pillar}
                  className="rounded-3xl p-4 bg-gradient-to-br from-amber-50 via-paper-50 to-paper-100 border-2 border-deck-object/50 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-300/80 text-ink text-[0.68rem] font-body font-extrabold">
                      🏅 {m.medal}
                    </span>
                  </div>
                  <h3 className="font-display text-lg text-ink">{m.pillar}</h3>
                  <p className="text-xs font-body text-ink-light leading-snug">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
