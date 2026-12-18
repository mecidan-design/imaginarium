import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CategoryBadge } from '../components/CategoryBadge'
import { DECK_THEMES } from '../config/theme'
import { GAME_MODES } from '../config/gameModes'
import { useGame } from '../context/GameContext'
import { cards, repository, teacherSettingsRepository } from '../hooks/useGameService'
import { validateCards } from '../core/cards'
import type { CardCategory, StorySession } from '../types'

const ALL_CATEGORIES: CardCategory[] = [
  'starters',
  'characters',
  'objects',
  'phrases',
  'states',
  'plot_twists',
]

type Tab = 'overview' | 'integrations' | 'sessions' | 'validate'

export function TeacherModeScreen() {
  const navigate = useNavigate()
  const { refreshSettings, currentSession } = useGame()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [sessions, setSessions] = useState<StorySession[]>([])
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  const [teacherEmail, setTeacherEmail] = useState('')
  const [googleClientId, setGoogleClientId] = useState('')
  const [aiWorkerUrl, setAiWorkerUrl] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [workerStatus, setWorkerStatus] = useState<string>('')
  const [testingWorker, setTestingWorker] = useState(false)

  useEffect(() => {
    repository.list().then(setSessions).catch(console.error)
    teacherSettingsRepository
      .get()
      .then(settings => {
        setTeacherEmail(settings.teacherEmail)
        setGoogleClientId(settings.googleClientId ?? '')
        setAiWorkerUrl(settings.aiWorkerUrl ?? '')
      })
      .catch(console.error)
  }, [])

  async function handleSaveIntegrations() {
    await teacherSettingsRepository.save({
      teacherEmail: teacherEmail.trim(),
      saveStoryEmailEnabled: true,
      googleClientId: googleClientId.trim(),
      aiWorkerUrl: aiWorkerUrl.trim(),
      updatedAt: new Date().toISOString(),
    })
    await refreshSettings()
    setSaveMessage('Settings saved on this device!')
    setTimeout(() => setSaveMessage(''), 3500)
  }

  async function handleTestWorker() {
    const url = aiWorkerUrl.trim().replace(/\/$/, '')
    if (!url) {
      setWorkerStatus('Paste your Cloudflare Worker URL first.')
      return
    }
    setTestingWorker(true)
    setWorkerStatus('')
    try {
      const res = await fetch(`${url}/api/health`)
      const data = (await res.json()) as { ok?: boolean; model?: string; configured?: boolean }
      if (res.ok && data.ok) {
        setWorkerStatus(
          data.configured
            ? `✅ Connected! Model: ${data.model ?? 'Gemini'} (API key configured)`
            : '⚠️ Worker reachable, but GEMINI_API_KEY secret is not set yet.'
        )
      } else {
        setWorkerStatus(`❌ Worker responded with HTTP ${res.status}.`)
      }
    } catch {
      setWorkerStatus('❌ Could not reach Worker URL. Check CORS or deployment.')
    } finally {
      setTestingWorker(false)
    }
  }

  function handleValidate() {
    setValidationErrors(validateCards(cards))
    setActiveTab('validate')
  }

  const indexedCount = cards.filter(c => Boolean(c.text)).length
  const firstPersonCount = cards.filter(c => c.voice === 'first_person').length
  const cardCountByCategory = ALL_CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = cards.filter(c => c.category === cat).length
    return acc
  }, {})

  return (
    <Layout wide>
      <PageHeader
        title="Teacher Workshop"
        subtitle="Connect ✦✦✦ AI Spark Worker, Google Gmail Draft OAuth, Projector Mode & Deck Diagnostics"
        onBack={() => navigate('/')}
        right={
          currentSession && (
            <button
              type="button"
              onClick={() => navigate('/projector')}
              className="btn-secondary text-xs sm:text-sm py-2 px-4"
            >
              📽 Open Projector Mode
            </button>
          )
        }
      />

      <div className="px-4 sm:px-6 pb-8 flex flex-col gap-5">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'overview' as Tab, label: '📊 Overview' },
            { id: 'integrations' as Tab, label: '✦ AI Spark & Google Mail' },
            { id: 'sessions' as Tab, label: `📖 Stories (${sessions.length})` },
            { id: 'validate' as Tab, label: '✅ Deck Health' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => (tab.id === 'validate' ? handleValidate() : setActiveTab(tab.id))}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-body font-extrabold border-2 transition-all ${
                activeTab === tab.id
                  ? 'bg-ink text-paper-50 border-ink'
                  : 'bg-paper-50 text-ink-light border-paper-200 hover:border-paper-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-5">
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              <StatCard emoji="🃏" value={cards.length} label="Total Cards" />
              <StatCard emoji="📝" value={indexedCount} label="Indexed with Text" />
              <StatCard emoji="🎭" value={GAME_MODES.length} label="Authentic Modes" />
              <StatCard emoji="🗣️" value={firstPersonCount} label="1st-Person Starters" />
            </div>

            <div className="storybook-surface rounded-3xl p-5 flex flex-col gap-3">
              <h2 className="font-display text-xl text-ink">6 Decks Breakdown</h2>
              {ALL_CATEGORIES.map(cat => {
                const t = DECK_THEMES[cat]
                const count = cardCountByCategory[cat] ?? 0
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <div className="w-36 flex-shrink-0">
                      <CategoryBadge category={cat} size="sm" showCode />
                    </div>
                    <div className="flex-1 bg-paper-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(count / cards.length) * 100}%`,
                          backgroundColor: t.frame,
                        }}
                      />
                    </div>
                    <span className="text-xs font-body font-extrabold text-ink w-8 text-right">
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* AI SPARK & GOOGLE MAIL INTEGRATIONS */}
        {activeTab === 'integrations' && (
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Cloudflare Worker AI Spark */}
            <div className="storybook-surface rounded-3xl p-5 flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✦</span>
                <div>
                  <h2 className="font-display text-xl text-ink">Cloudflare Worker (AI Spark)</h2>
                  <p className="text-xs font-body text-ink-muted">
                    Powers free Gemini-enhanced ✦✦✦ Creative Sparks &amp; deep grammar/sense checks
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
                  Worker Base URL
                </label>
                <input
                  type="url"
                  value={aiWorkerUrl}
                  onChange={e => setAiWorkerUrl(e.target.value)}
                  placeholder="https://imaginarium-ai-spark.your-name.workers.dev"
                  className="px-3.5 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-phrase"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleTestWorker}
                  disabled={testingWorker}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  {testingWorker ? 'Testing...' : '🔌 Test Connection'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveIntegrations}
                  className="btn-primary text-xs py-2 px-4"
                >
                  💾 Save Settings
                </button>
              </div>

              {workerStatus && (
                <p className="text-xs font-body font-bold text-ink bg-paper-100 rounded-2xl px-3 py-2 border border-paper-200">
                  {workerStatus}
                </p>
              )}

              <p className="text-xs font-body text-ink-muted leading-relaxed">
                Leave blank to use the built-in offline evaluator &amp; Creative Spark engine. See{' '}
                <code className="px-1 py-0.5 rounded bg-paper-200 text-ink">worker/README.md</code>{' '}
                to deploy your free Gemini Worker in 3 minutes, or set{' '}
                <code className="px-1 py-0.5 rounded bg-paper-200 text-ink">VITE_AI_WORKER_URL</code>{' '}
                at build time for all students automatically.
              </p>
            </div>

            {/* Google OAuth Gmail Draft */}
            <div className="storybook-surface rounded-3xl p-5 flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <span className="text-2xl">✉️</span>
                <div>
                  <h2 className="font-display text-xl text-ink">Google Mail Drafts (Word Attached)</h2>
                  <p className="text-xs font-body text-ink-muted">
                    Lets students connect Google and open a Gmail draft with their .docx already attached
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
                  Google OAuth Client ID (optional)
                </label>
                <input
                  type="text"
                  value={googleClientId}
                  onChange={e => setGoogleClientId(e.target.value)}
                  placeholder="1234567890-abcdef.apps.googleusercontent.com"
                  className="px-3.5 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-starter"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
                  Optional Teacher Reference Email
                </label>
                <input
                  type="email"
                  value={teacherEmail}
                  onChange={e => setTeacherEmail(e.target.value)}
                  placeholder="teacher@school.edu"
                  className="px-3.5 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-starter"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveIntegrations}
                className="btn-primary text-xs py-2.5 px-5 self-start"
              >
                💾 Save Integration Settings
              </button>

              {saveMessage && (
                <p className="text-xs font-body font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-3 py-2">
                  ✅ {saveMessage}
                </p>
              )}

              <p className="text-xs font-body text-ink-muted leading-relaxed">
                Even without a Google Client ID, students can still download <strong>.docx</strong>,
                download an <strong>.eml draft with Word already attached</strong> (for Outlook / Apple Mail),
                or launch pre-filled Gmail Compose!
              </p>
            </div>
          </div>
        )}

        {/* SAVED STORIES */}
        {activeTab === 'sessions' && (
          <div className="storybook-surface rounded-3xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-ink">Stories Saved on This Device</h2>
              <button
                type="button"
                onClick={() => navigate('/sessions')}
                className="btn-secondary text-xs py-1.5 px-3.5"
              >
                Open Full Gallery →
              </button>
            </div>
            {sessions.length === 0 ? (
              <p className="text-sm font-body text-ink-muted py-4">No stories saved yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {sessions.map(s => (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-paper-50 border border-paper-200 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-base text-ink truncate">
                        {s.title || 'Untitled Story'}
                      </p>
                      <p className="text-xs font-body text-ink-muted">
                        {s.studentName || 'Unnamed student'} · {s.modeId.replace('_', ' ')} ·{' '}
                        {s.cefrLevel ?? 'A2'}
                      </p>
                    </div>
                    {s.evaluation && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-body font-extrabold flex-shrink-0">
                        ★ {s.evaluation.overallStars.toFixed(1)} · 🏅 {s.evaluation.totalMedals}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VALIDATE */}
        {activeTab === 'validate' && (
          <div className="storybook-surface rounded-3xl p-6 text-center flex flex-col items-center gap-3">
            {validationErrors.length === 0 ? (
              <>
                <span className="text-5xl">✅</span>
                <h2 className="font-display text-2xl text-emerald-800">All 299 Cards Valid &amp; Indexed!</h2>
                <p className="text-sm font-body text-ink-muted">
                  {indexedCount}/{cards.length} cards have verified text, tags, and prompt hints.
                </p>
              </>
            ) : (
              <>
                <span className="text-5xl">⚠️</span>
                <h2 className="font-display text-2xl text-rose-800">
                  {validationErrors.length} issues found
                </h2>
                <ul className="text-left text-xs font-body text-rose-900 flex flex-col gap-1 max-w-lg">
                  {validationErrors.map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}

function StatCard({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <div className="storybook-surface rounded-3xl p-4 flex flex-col items-center gap-1 text-center">
      <span className="text-2xl">{emoji}</span>
      <span className="font-display text-3xl text-ink leading-none">{value}</span>
      <span className="text-xs font-body font-bold text-ink-muted">{label}</span>
    </div>
  )
}
