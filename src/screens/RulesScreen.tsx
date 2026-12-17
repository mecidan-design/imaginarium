import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { DEFAULT_GAME_RULES } from '../config/rules'
import { CATEGORIES } from '../config/categories'

const CATEGORY_ICONS: Record<string, string> = {
  characters:  '🐾',
  objects:     '📦',
  phrases:     '💬',
  plot_twists: '⚡',
  states:      '✨',
  starters:    '🌟',
}

const RULE_ITEMS = [
  { emoji: '📝', text: 'Every story needs a title.' },
  { emoji: '🌟', text: 'Use the Starter card as the opening idea.' },
  { emoji: '💬', text: 'Use Phrase cards with the exact words.' },
  { emoji: '🐾', text: 'Character cards are flexible prompts — be creative!' },
  { emoji: '📦', text: 'Object cards should matter in the story.' },
  { emoji: '✨', text: 'State cards should be shown or explained.' },
  { emoji: '⚡', text: 'Plot Twist cards can change the story direction.' },
  { emoji: '🃏', text: 'Blank / Wild cards — you decide how to use them!' },
  { emoji: '🚫', text: 'Avoid endings where the main character simply dies.' },
]

type Tab = 'rules' | 'cards' | 'modes'

export function RulesScreen() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('rules')

  const TABS = [
    { key: 'rules' as Tab, emoji: '📜', label: 'Rules' },
    { key: 'cards' as Tab, emoji: '🃏', label: 'Card Types' },
    { key: 'modes' as Tab, emoji: '🎭', label: 'Modes' },
  ]

  return (
    <Layout>
      <PageHeader
        title="Rules"
        subtitle="How to play the Imaginarium Machine"
        onBack={() => navigate('/')}
      />

      <div className="flex gap-2 px-4 mt-2">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-2xl text-sm font-body font-extrabold border-2 transition-all ${
              activeTab === tab.key
                ? 'bg-machine-orange text-white border-machine-orange'
                : 'bg-white text-ink-muted border-paper-200 hover:bg-paper-100'
            }`}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 scroll-area overflow-y-auto px-4 py-4 pb-2 flex flex-col gap-4">

        {activeTab === 'rules' && (
          <>
            <div className="paper-panel flex flex-col gap-1">
              <p className="text-xs font-body font-extrabold text-machine-orange uppercase tracking-wide">
                ✦ {DEFAULT_GAME_RULES.projectName} ✦
              </p>
              <p className="text-sm text-ink-muted font-body">
                Level: <strong>{DEFAULT_GAME_RULES.learnerLevel}</strong> · Ages: <strong>{DEFAULT_GAME_RULES.ageRange}</strong>
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {RULE_ITEMS.map((rule, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-white rounded-3xl border-2 border-paper-200 shadow-sm">
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 border-2 border-amber-100 flex items-center justify-center text-2xl flex-shrink-0">
                    {rule.emoji}
                  </div>
                  <p className="font-body text-base text-ink leading-snug pt-1.5">{rule.text}</p>
                </div>
              ))}
            </div>

            <div className="paper-panel bg-emerald-50 border-emerald-200 flex flex-col gap-2">
              <h3 className="font-display text-lg text-emerald-800">Teacher Notes</h3>
              {DEFAULT_GAME_RULES.teacherNotes.map((note, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-0.5">💡</span>
                  <p className="text-sm font-body text-emerald-900 leading-snug">{note}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'cards' && (
          <div className="flex flex-col gap-3">
            {CATEGORIES.map(cat => (
              <div key={cat.key} className="flex items-start gap-4 p-4 bg-white rounded-3xl border-2 border-paper-200 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-paper-100 border-2 border-paper-200 flex items-center justify-center text-2xl flex-shrink-0">
                  {CATEGORY_ICONS[cat.key] ?? '🃏'}
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl text-ink">{cat.label}</h3>
                  <p className="font-body text-sm text-ink-muted mt-0.5 leading-snug">{cat.beginnerMeaning}</p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-3xl border-2 border-amber-200 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-200 flex items-center justify-center text-2xl flex-shrink-0">
                🃏
              </div>
              <div className="flex-1">
                <h3 className="font-display text-xl text-amber-800">Wild Card</h3>
                <p className="font-body text-sm text-amber-700 mt-0.5 leading-snug">
                  A blank card with no picture. You decide how to use it in your story!
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'modes' && (
          <div className="flex flex-col gap-3">
            {MODES_GUIDE.map(mode => (
              <div key={mode.id} className="p-4 bg-white rounded-3xl border-2 border-paper-200 shadow-sm flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{mode.emoji}</span>
                  <div>
                    <h3 className="font-display text-xl text-ink">{mode.name}</h3>
                    <div className="flex gap-2 text-xs text-ink-muted font-body font-extrabold mt-0.5">
                      <span>⏱ {mode.time} min</span>
                      <span>·</span>
                      <span>👥 {mode.players}</span>
                    </div>
                  </div>
                </div>
                <p className="font-body text-sm text-ink leading-snug">{mode.description}</p>
              </div>
            ))}

            <div className="mt-2">
              <button onClick={() => navigate('/modes')} className="btn-primary w-full py-3">
                🎲 Start Playing Now!
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

const MODES_GUIDE = [
  { id: 'solo',           emoji: '✏️',  name: 'Solo',           time: 8,  players: 'Solo',        description: 'One student creates a complete story from the selected cards.' },
  { id: 'pass_along',     emoji: '🔄',  name: 'Pass-Along',     time: 10, players: '2+ students',  description: 'Students add to the same story one sentence at a time.' },
  { id: 'echo',           emoji: '🔁',  name: 'Echo',           time: 6,  players: '1+',           description: 'Students repeat a story pattern and add a new detail each time.' },
  { id: 'reverse_ending', emoji: '⏪',  name: 'Reverse Ending', time: 8,  players: '1+',           description: 'Invent the ending first, then explain how the story got there.' },
  { id: 'free',           emoji: '🎨',  name: 'Free',           time: 10, players: '1+',           description: 'Students choose how to use the cards — very flexible.' },
  { id: 'drawing',        emoji: '🖍️', name: 'Drawing',        time: 12, players: '1+',           description: 'Draw a scene inspired by the cards, then explain it.' },
  { id: 'acting',         emoji: '🎭',  name: 'Acting',         time: 8,  players: '2+',           description: 'Act out a short scene using the cards.' },
]
