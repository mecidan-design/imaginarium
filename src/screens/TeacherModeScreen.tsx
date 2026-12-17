import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CategoryBadge } from '../components/CategoryBadge'
import { cards, repository, teacherSettingsRepository } from '../hooks/useGameService'
import { GAME_MODES } from '../config/gameModes'
import { DEFAULT_GAME_RULES } from '../config/rules'
import { validateCards } from '../core/cards'
import type { StorySession, CardCategory } from '../types'

const ALL_CATEGORIES: CardCategory[] = ['starters', 'characters', 'objects', 'phrases', 'states', 'plot_twists']

type Tab = 'overview' | 'sessions' | 'rules' | 'email' | 'validate'

export function TeacherModeScreen() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [sessions, setSessions] = useState<StorySession[]>([])
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [teacherEmail, setTeacherEmail] = useState('')
  const [emailEnabled, setEmailEnabled] = useState(true)
  const [emailSaveMessage, setEmailSaveMessage] = useState('')

  useEffect(() => {
    repository.list().then(setSessions).catch(console.error)
    teacherSettingsRepository.get().then(settings => {
      setTeacherEmail(settings.teacherEmail)
      setEmailEnabled(settings.saveStoryEmailEnabled)
    }).catch(console.error)
  }, [])

  function handleValidate() {
    const errors = validateCards(cards)
    setValidationErrors(errors)
    setActiveTab('validate')
  }

  async function handleDeleteSession(id: string) {
    setIsDeleting(id)
    try {
      await repository.remove(id)
      setSessions(prev => prev.filter(s => s.id !== id))
    } finally {
      setIsDeleting(null)
    }
  }

  async function handleSaveTeacherEmail() {
    await teacherSettingsRepository.save({
      teacherEmail,
      saveStoryEmailEnabled: emailEnabled,
      updatedAt: new Date().toISOString(),
    })
    setEmailSaveMessage('Teacher email settings saved on this device.')
    setTimeout(() => setEmailSaveMessage(''), 4000)
  }

  const cardCountByCategory = ALL_CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = cards.filter(c => c.category === cat).length
    return acc
  }, {})

  const a2Count = cards.filter(c => c.a2Level).length
  const wildcardCount = cards.filter(c => c.wildcard).length
  const phraseCount = cards.filter(c => c.text !== null).length

  const TABS: { key: Tab; label: string; emoji: string }[] = [
    { key: 'overview',  label: 'Overview',  emoji: '📊' },
    { key: 'sessions',  label: 'Sessions',  emoji: '📂' },
    { key: 'rules',     label: 'Rules',     emoji: '📜' },
    { key: 'email',     label: 'Email',     emoji: '@' },
    { key: 'validate',  label: 'Validate',  emoji: '✅' },
  ]

  return (
    <Layout>
      <PageHeader
        title="Teacher Mode"
        subtitle="Classroom tools and card data"
        onBack={() => navigate('/')}
      />

      <div className="flex gap-1 px-4 mt-2">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => tab.key === 'validate' ? handleValidate() : setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-2xl text-xs font-body font-extrabold border-2 transition-all ${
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

        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <StatCard emoji="🃏" value={cards.length}      label="Total Cards"      color="bg-amber-50 border-amber-200"   />
              <StatCard emoji="🎭" value={GAME_MODES.length} label="Game Modes"       color="bg-violet-50 border-violet-200" />
              <StatCard emoji="✅" value={a2Count}           label="A2 Level Cards"   color="bg-emerald-50 border-emerald-200"/>
              <StatCard emoji="🃏" value={wildcardCount}     label="Wild Cards"       color="bg-sky-50 border-sky-200"       />
              <StatCard emoji="💬" value={phraseCount}       label="Phrase Cards"     color="bg-rose-50 border-rose-200"     />
              <StatCard emoji="📂" value={sessions.length}   label="Saved Sessions"  color="bg-orange-50 border-orange-200" />
            </div>

            <div className="paper-panel flex flex-col gap-3">
              <h2 className="section-title text-lg">Cards by Category</h2>
              {ALL_CATEGORIES.map(cat => (
                <div key={cat} className="flex items-center gap-3">
                  <CategoryBadge category={cat} size="sm" />
                  <div className="flex-1 bg-paper-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-machine-orange rounded-full"
                      style={{ width: `${((cardCountByCategory[cat] ?? 0) / cards.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-body font-extrabold text-ink-muted w-6 text-right">
                    {cardCountByCategory[cat] ?? 0}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <button onClick={handleValidate} className="btn-secondary w-full py-3 text-sm">
                ✅ Validate all card data
              </button>
              <button onClick={() => navigate('/library')} className="btn-secondary w-full py-3 text-sm">
                📚 Browse Card Library
              </button>
              <button onClick={() => navigate('/modes')} className="btn-primary w-full py-3 text-sm">
                🎲 Start a New Session
              </button>
            </div>
          </>
        )}

        {activeTab === 'sessions' && (
          <>
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <span className="text-5xl">📂</span>
                <p className="font-body text-ink-muted">No saved sessions yet.</p>
                <button onClick={() => navigate('/modes')} className="btn-primary text-sm">Start Playing!</button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {sessions.map(session => (
                  <div key={session.id} className="card-panel p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-base text-ink truncate">{session.title}</h3>
                        <p className="text-xs text-ink-muted mt-0.5">
                          {session.modeId.replace('_', ' ')} · {formatDate(session.createdAt)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteSession(session.id)}
                        disabled={isDeleting === session.id}
                        className="text-rose-400 hover:text-rose-600 text-sm flex-shrink-0 disabled:opacity-50"
                      >
                        {isDeleting === session.id ? '...' : '🗑'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[...new Set(session.selectedCards.map(sc => sc.card.category))].map(cat => (
                        <CategoryBadge key={cat} category={cat} size="sm" />
                      ))}
                    </div>
                    {session.notes && (
                      <p className="text-xs text-ink-muted italic line-clamp-2">"{session.notes}"</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'rules' && (
          <div className="flex flex-col gap-3">
            <div className="paper-panel flex flex-col gap-3">
              <h2 className="section-title text-lg">Game Rules</h2>
              <div className="flex flex-col gap-2">
                {(Object.keys(DEFAULT_GAME_RULES) as (keyof typeof DEFAULT_GAME_RULES)[])
                  .filter(key => typeof DEFAULT_GAME_RULES[key] === 'boolean')
                  .map(key => (
                    <div key={key} className="flex items-center gap-3 py-1.5 border-b border-paper-200 last:border-0">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                        DEFAULT_GAME_RULES[key] ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {DEFAULT_GAME_RULES[key] ? '✓' : '✗'}
                      </span>
                      <span className="font-body text-sm text-ink capitalize">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="paper-panel flex flex-col gap-2">
              <h2 className="section-title text-lg">Teacher Notes</h2>
              {DEFAULT_GAME_RULES.teacherNotes.map((note, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-machine-orange mt-0.5">💡</span>
                  <p className="font-body text-sm text-ink leading-snug">{note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'email' && (
          <div className="flex flex-col gap-3">
            <div className="paper-panel flex flex-col gap-3">
              <h2 className="section-title text-lg">Teacher Email</h2>
              <p className="font-body text-sm text-ink-muted leading-snug">
                This email is saved only on this device in browser local storage. It is used when Save Story tries to send a DOCX copy.
              </p>
              <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
                Teacher email address
              </label>
              <input
                type="email"
                value={teacherEmail}
                onChange={e => setTeacherEmail(e.target.value)}
                placeholder="teacher@example.com"
                className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors"
              />
              <label className="flex items-center gap-2 font-body text-sm text-ink">
                <input
                  type="checkbox"
                  checked={emailEnabled}
                  onChange={e => setEmailEnabled(e.target.checked)}
                />
                Try to email saved stories when email sending is configured
              </label>
              <button onClick={handleSaveTeacherEmail} className="btn-primary w-full py-3 text-sm">
                Save Teacher Email
              </button>
              {emailSaveMessage && (
                <p className="font-body text-xs text-emerald-700">{emailSaveMessage}</p>
              )}
            </div>

            <div className="paper-panel flex flex-col gap-2">
              <h2 className="section-title text-lg">Important</h2>
              <p className="font-body text-sm text-ink-muted leading-snug">
                Saving the email here is only one part. Automatic email also needs the optional local email server and SMTP settings. If those are not configured, Save Story still saves locally.
              </p>
              <p className="font-body text-xs text-ink-muted leading-snug">
                Storage key: imaginarium.teacherSettings
              </p>
            </div>
          </div>
        )}

        {activeTab === 'validate' && (
          <div className="flex flex-col gap-3">
            {validationErrors.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center paper-panel">
                <span className="text-5xl">✅</span>
                <h2 className="font-display text-xl text-emerald-700">All cards valid!</h2>
                <p className="font-body text-sm text-ink-muted">{cards.length} cards checked · No errors found.</p>
              </div>
            ) : (
              <>
                <div className="paper-panel bg-rose-50 border-rose-200">
                  <p className="font-body font-extrabold text-rose-800 text-sm">
                    ⚠️ {validationErrors.length} issue{validationErrors.length > 1 ? 's' : ''} found
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {validationErrors.map((err, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 bg-rose-50 rounded-2xl border border-rose-200">
                      <span className="text-rose-500 flex-shrink-0">⚠️</span>
                      <p className="font-body text-xs text-rose-900">{err}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
            <button onClick={handleValidate} className="btn-secondary w-full py-3 text-sm">🔄 Run Again</button>
          </div>
        )}
      </div>
    </Layout>
  )
}

function StatCard({ emoji, value, label, color }: { emoji: string; value: number; label: string; color: string }) {
  return (
    <div className={`flex flex-col items-center gap-1 p-4 rounded-3xl border-2 ${color}`}>
      <span className="text-2xl">{emoji}</span>
      <span className="font-display text-2xl text-ink leading-none">{value}</span>
      <span className="font-body text-xs text-ink-muted text-center leading-tight">{label}</span>
    </div>
  )
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return iso
  }
}
