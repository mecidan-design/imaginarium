import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CategoryBadge } from '../components/CategoryBadge'
import { repository } from '../hooks/useGameService'
import { useGame } from '../context/GameContext'
import { downloadStoryDocx, getModeDisplayName } from '../utils/docxExport'
import { resolveCardImage } from '../services/cardImages'
import type { StorySession } from '../types'

export function SavedSessionsScreen() {
  const navigate = useNavigate()
  const { setCurrentSession } = useGame()
  const [sessions, setSessions] = useState<StorySession[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    repository
      .list()
      .then(list => setSessions(list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  function handleOpen(session: StorySession) {
    setCurrentSession(session)
    navigate('/play')
  }

  async function handleDelete(id: string) {
    setDeleting(id)
    try {
      await repository.remove(id)
      setSessions(prev => prev.filter(s => s.id !== id))
    } finally {
      setDeleting(null)
    }
  }

  return (
    <Layout wide>
      <PageHeader
        title="Saved Stories"
        subtitle={`${sessions.length} ${sessions.length === 1 ? 'story' : 'stories'} saved in this browser`}
        onBack={() => navigate('/')}
        right={
          <button
            type="button"
            onClick={() => navigate('/modes')}
            className="btn-primary text-sm py-2 px-4"
          >
            🎲 New Story
          </button>
        }
      />

      <div className="px-4 sm:px-6 pb-8 pt-2">
        {loading && (
          <div className="flex justify-center py-14">
            <span className="text-4xl animate-spin-slow">⚙️</span>
          </div>
        )}

        {!loading && sessions.length === 0 && (
          <div className="storybook-surface rounded-4xl p-12 text-center flex flex-col items-center gap-4 max-w-lg mx-auto">
            <span className="text-6xl">📖</span>
            <h2 className="font-display text-2xl text-ink">Your bookshelf is empty</h2>
            <p className="font-body text-sm text-ink-muted leading-relaxed">
              Deal some cards and start writing! Your stories auto-save right here on this device.
            </p>
            <button type="button" onClick={() => navigate('/modes')} className="btn-primary">
              🎲 Start a New Story
            </button>
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map(session => {
              const medals = session.evaluation?.categories.filter(c => c.earnedMedal) ?? []
              return (
                <div
                  key={session.id}
                  className="storybook-surface rounded-3xl p-5 flex flex-col justify-between gap-3.5"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg text-ink leading-tight truncate">
                          {session.title || 'Untitled Story'}
                        </h3>
                        <p className="text-xs font-body text-ink-muted mt-0.5">
                          {getModeDisplayName(session.modeId)}
                          {session.cefrLevel ? ` · ${session.cefrLevel}` : ''}
                          {session.studentName ? ` · ${session.studentName}` : ''}
                          {' · '}
                          {formatDate(session.updatedAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(session.id)}
                        disabled={deleting === session.id}
                        className="w-8 h-8 rounded-full hover:bg-rose-50 text-rose-400 hover:text-rose-600 flex items-center justify-center flex-shrink-0 transition-colors"
                        title="Delete saved story"
                        aria-label="Delete saved story"
                      >
                        {deleting === session.id ? '…' : '🗑'}
                      </button>
                    </div>

                    {/* Evaluation stars & medals summary if evaluated */}
                    {session.evaluation && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-body font-extrabold">
                          ★ {session.evaluation.overallStars.toFixed(1)}/5
                        </span>
                        {medals.length > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-300/70 border border-amber-500/40 text-ink text-xs font-body font-extrabold">
                            🏅 {medals.length} {medals.length === 1 ? 'Medal' : 'Medals'}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Mini card art preview */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 scroll-area">
                      {session.selectedCards.slice(0, 6).map(({ card }) => (
                        <img
                          key={card.id}
                          src={resolveCardImage(card.image)}
                          alt={card.text ?? card.category}
                          className="w-11 h-16 object-cover rounded-lg border border-paper-300 shadow-sm flex-shrink-0"
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {[...new Set(session.selectedCards.map(sc => sc.card.category))].map(cat => (
                        <CategoryBadge key={cat} category={cat} size="xs" />
                      ))}
                    </div>

                    {session.notes.trim() && (
                      <p className="text-xs font-body text-ink-light italic line-clamp-3 leading-relaxed">
                        &ldquo;{session.notes.trim()}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-paper-200">
                    <button
                      type="button"
                      onClick={() => handleOpen(session)}
                      className="btn-primary flex-1 py-2 text-xs sm:text-sm"
                    >
                      📖 Open Table
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadStoryDocx({
                          title: session.title || 'Untitled Story',
                          studentName: session.studentName || undefined,
                          modeId: session.modeId,
                          cefrLevel: session.cefrLevel,
                          genres: session.genres,
                          date: formatDate(session.updatedAt),
                          storyText: session.storyText ?? session.notes,
                          selectedCards: session.selectedCards,
                          evaluation: session.evaluation,
                        })
                      }
                      className="btn-secondary px-3.5 py-2 text-xs sm:text-sm"
                      title="Download Word (.docx)"
                    >
                      📄 Word
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}
