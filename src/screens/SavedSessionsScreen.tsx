import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CategoryBadge } from '../components/CategoryBadge'
import { repository } from '../hooks/useGameService'
import { useGame } from '../context/GameContext'
import { downloadStoryDocx } from '../utils/docxExport'
import type { StorySession } from '../types'
import { resolveCardImage } from '../services/cardImages'

export function SavedSessionsScreen() {
  const navigate = useNavigate()
  const { setCurrentSession } = useGame()
  const [sessions, setSessions] = useState<StorySession[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    repository.list()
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
    <Layout>
      <PageHeader
        title="Saved Stories"
        subtitle={`${sessions.length} story${sessions.length !== 1 ? 's' : ''} saved`}
        onBack={() => navigate('/')}
      />

      <div className="flex-1 scroll-area overflow-y-auto px-4 py-3 flex flex-col gap-3">

        {loading && (
          <div className="flex justify-center py-8">
            <span className="text-3xl animate-spin-slow">⚙️</span>
          </div>
        )}

        {!loading && sessions.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <span className="text-6xl">📭</span>
            <h2 className="font-display text-2xl text-ink">No saved stories</h2>
            <p className="font-body text-ink-muted text-sm leading-snug">
              Start a game and save your story to see it here.
            </p>
            <button onClick={() => navigate('/modes')} className="btn-primary">
              🎲 Start Playing!
            </button>
          </div>
        )}

        {!loading && sessions.map(session => (
          <div key={session.id} className="card-panel p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg text-ink leading-tight truncate">{session.title}</h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  {getModeDisplay(session.modeId)} · {session.studentName ? `${session.studentName} · ` : ''}{formatDate(session.updatedAt)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(session.id)}
                disabled={deleting === session.id}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-rose-50 text-rose-400 hover:text-rose-600 transition-colors flex-shrink-0 disabled:opacity-50"
              >
                {deleting === session.id ? '…' : '🗑'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[...new Set(session.selectedCards.map(sc => sc.card.category))].map(cat => (
                <CategoryBadge key={cat} category={cat} size="sm" />
              ))}
            </div>

            {session.notes.trim() && (
              <p className="text-sm text-ink-muted italic line-clamp-2 leading-snug">
                "{session.notes.trim()}"
              </p>
            )}

            <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1 scroll-area" style={{ scrollbarWidth: 'none' }}>
              {session.selectedCards.slice(0, 6).map(({ card }) => (
                <img
                  key={card.id}
                  src={resolveCardImage(card.image)}
                  alt=""
                  className="w-12 h-12 object-contain rounded-xl border border-paper-200 bg-paper-50 flex-shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button onClick={() => handleOpen(session)} className="btn-primary flex-1 py-2.5 text-sm">
                📖 Open Story
              </button>
              <button
                onClick={() => downloadStoryDocx({
                  title: session.title,
                  studentName: session.studentName,
                  modeId: session.modeId,
                  date: formatDate(session.updatedAt),
                  storyText: session.storyText ?? session.notes,
                  selectedCards: session.selectedCards,
                })}
                className="px-3 py-2.5 rounded-2xl border-2 border-sky-200 bg-sky-50 text-sky-800 font-body font-extrabold text-sm hover:bg-sky-100 transition-colors active:scale-95 flex-shrink-0"
                title="Download as Word (.docx)"
              >
                📄
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}

function getModeDisplay(modeId: string): string {
  const emojis: Record<string, string> = {
    solo: '✏️', pass_along: '🔄', echo: '🔁',
    reverse_ending: '⏪', free: '🎨', drawing: '🖍️', acting: '🎭',
  }
  const names: Record<string, string> = {
    solo: 'Solo', pass_along: 'Pass-Along', echo: 'Echo',
    reverse_ending: 'Reverse Ending', free: 'Free', drawing: 'Drawing', acting: 'Acting',
  }
  return `${emojis[modeId] ?? '🎲'} ${names[modeId] ?? modeId}`
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}
