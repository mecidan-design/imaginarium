import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import { DECK_THEMES } from '../config/theme'
import { GAME_MODES } from '../config/gameModes'
import { resolveCardImage } from '../services/cardImages'
import type { SelectedCard } from '../types'

type ProjectorView = 'title' | 'cards' | 'rules' | 'instructions'
const VIEW_ORDER: ProjectorView[] = ['title', 'cards', 'rules', 'instructions']

export function ProjectorModeScreen() {
  const navigate = useNavigate()
  const { currentSession } = useGame()
  const [view, setView] = useState<ProjectorView>('cards')
  const [cardIndex, setCardIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (!currentSession) return
      const cards = currentSession.selectedCards
      if (e.key === 'ArrowRight') {
        if (view === 'cards') {
          if (cardIndex < cards.length - 1) setCardIndex(i => i + 1)
          else setView('rules')
        } else {
          const idx = VIEW_ORDER.indexOf(view)
          if (idx < VIEW_ORDER.length - 1) setView(VIEW_ORDER[idx + 1])
        }
      } else if (e.key === 'ArrowLeft') {
        if (view === 'cards') {
          if (cardIndex > 0) setCardIndex(i => i - 1)
          else setView('title')
        } else {
          const idx = VIEW_ORDER.indexOf(view)
          if (idx > 0) setView(VIEW_ORDER[idx - 1])
        }
      } else if (e.key === '1') setView('title')
      else if (e.key === '2') {
        setView('cards')
        setCardIndex(0)
      } else if (e.key === '3') setView('rules')
      else if (e.key === '4') setView('instructions')
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
      else if (e.key === 'Escape' && !document.fullscreenElement) navigate('/play')
    },
    [view, cardIndex, currentSession, navigate]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  if (!currentSession) {
    return (
      <div className="min-h-screen bg-[#1C120B] text-paper-100 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center gap-5 p-6 text-center">
          <span className="text-7xl">📽</span>
          <h2 className="font-display text-4xl">No active story on the table</h2>
          <button
            type="button"
            onClick={() => navigate('/modes')}
            className="btn-primary text-lg py-3.5 px-8"
          >
            Start a Game First
          </button>
        </div>
        <footer className="w-full text-center py-2.5 text-xs font-body text-paper-300/60 border-t border-white/10">
          <a
            href="https://mecidan-design.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            Created by Prof. Dan Mecikovsky
          </a>
        </footer>
      </div>
    )
  }

  const cards = currentSession.selectedCards
  const currentCard: SelectedCard | undefined = cards[cardIndex]
  const mode = GAME_MODES.find(m => m.id === currentSession.modeId)

  return (
    <div
      className="h-screen overflow-hidden text-paper-100 flex flex-col"
      style={{
        background: 'radial-gradient(circle at 50% 20%, #342114 0%, #1A1009 75%)',
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-black/35 border-b border-white/10 gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => navigate('/play')}
          className="text-xs sm:text-sm text-paper-200 hover:text-white border border-white/20 rounded-full px-4 py-1.5 font-body font-extrabold"
        >
          ← Back to Table
        </button>

        <div className="flex gap-1.5 flex-wrap">
          {VIEW_ORDER.map((v, i) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setView(v)
                if (v === 'cards') setCardIndex(0)
              }}
              className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-full font-body font-extrabold transition-all ${
                view === v
                  ? 'bg-deck-object text-ink shadow-md'
                  : 'text-paper-200 hover:text-white border border-white/20'
              }`}
            >
              <span className="opacity-60 mr-1">{i + 1}</span>
              {v === 'title'
                ? '🏷 Title'
                : v === 'cards'
                  ? '🃏 Cards'
                  : v === 'rules'
                    ? '📌 Rules'
                    : '📋 How to Play'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="text-xs sm:text-sm text-paper-200 hover:text-white border border-white/20 rounded-full px-4 py-1.5 font-body font-extrabold"
        >
          {isFullscreen ? '⊠ Exit Full' : '⛶ Fullscreen'}
        </button>
      </div>

      {/* Stage */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 py-3 gap-3 overflow-y-auto">
        {view === 'title' && (
          <div className="text-center max-w-3xl animate-card-pop">
            <p className="text-deck-object text-sm font-body font-extrabold uppercase tracking-widest mb-4">
              ✦ Mr TeacherDan&apos;s Imaginarium Machine ✦
            </p>
            <h1
              className="font-display text-white leading-tight"
              style={{ fontSize: 'clamp(2.8rem, 8vw, 5.8rem)' }}
            >
              {currentSession.title || 'Story in Progress'}
            </h1>
            {currentSession.studentName && (
              <p className="text-paper-200 text-2xl font-body font-bold mt-4">
                by {currentSession.studentName}
              </p>
            )}
            <div className="flex items-center justify-center gap-3 mt-7 flex-wrap">
              <span className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-body font-extrabold">
                🎭 {mode?.name ?? currentSession.modeId}
              </span>
              <span className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-body font-extrabold">
                🃏 {cards.length} cards
              </span>
              <span className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-body font-extrabold">
                📚 Level {currentSession.cefrLevel ?? 'A2'}
              </span>
            </div>
          </div>
        )}

        {view === 'cards' && currentCard && (
          <div className="flex flex-col items-center gap-3 animate-card-pop max-w-xl w-full">
            <div className="h-[52vh] max-h-[440px] aspect-[2/3] rounded-3xl overflow-hidden shadow-2xl border-2 border-white/15 bg-paper-50">
              <img
                src={resolveCardImage(currentCard.card.image)}
                alt={currentCard.card.text ?? currentCard.category}
                className="w-full h-full object-cover"
              />
            </div>

            {currentCard.card.promptHint && (
              <p className="text-center font-body text-lg text-paper-200 max-w-lg">
                💡 {currentCard.card.promptHint}
              </p>
            )}

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setCardIndex(i => Math.max(0, i - 1))}
                disabled={cardIndex === 0}
                className="w-12 h-12 rounded-full bg-white/10 border border-white/20 text-2xl disabled:opacity-25 hover:bg-white/20"
              >
                ‹
              </button>
              <span className="font-body font-extrabold text-sm text-paper-200">
                {DECK_THEMES[currentCard.category].emoji} {DECK_THEMES[currentCard.category].label}{' '}
                · Card {cardIndex + 1} / {cards.length}
              </span>
              <button
                type="button"
                onClick={() => setCardIndex(i => Math.min(cards.length - 1, i + 1))}
                disabled={cardIndex === cards.length - 1}
                className="w-12 h-12 rounded-full bg-white/10 border border-white/20 text-2xl disabled:opacity-25 hover:bg-white/20"
              >
                ›
              </button>
            </div>
          </div>
        )}

        {view === 'rules' && (
          <div className="w-full max-w-2xl flex flex-col gap-4 animate-card-pop">
            <h2 className="font-display text-4xl text-deck-object text-center">Story Rules</h2>
            {currentSession.constraints.map((c, i) => (
              <div
                key={i}
                className="flex items-start gap-4 bg-white/5 border border-white/15 rounded-2xl p-4"
              >
                <span className="font-display text-2xl text-deck-object">{i + 1}.</span>
                <p className="font-body text-lg text-white leading-snug">{c}</p>
              </div>
            ))}
          </div>
        )}

        {view === 'instructions' && (
          <div className="w-full max-w-2xl flex flex-col gap-4 animate-card-pop">
            <h2 className="font-display text-4xl text-deck-object text-center">
              {mode?.name ?? 'How to Play'}
            </h2>
            {(mode?.instructions ?? []).map((inst, i) => (
              <div
                key={i}
                className="flex items-start gap-4 bg-white/5 border border-white/15 rounded-2xl p-4"
              >
                <span className="w-10 h-10 rounded-full bg-deck-starter flex items-center justify-center font-display text-xl flex-shrink-0">
                  {i + 1}
                </span>
                <p className="font-body text-xl text-white leading-snug pt-1">{inst}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-black/35 border-t border-white/10 overflow-x-auto">
        {cards.map(({ card }, i) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              setCardIndex(i)
              setView('cards')
            }}
            className={`w-10 h-14 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
              i === cardIndex && view === 'cards'
                ? 'border-deck-object scale-110'
                : 'border-white/20 opacity-70 hover:opacity-100'
            }`}
          >
            <img src={resolveCardImage(card.image)} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {/* Permanent Mandatory Signature Footer */}
      <footer className="w-full text-center py-2 px-4 bg-black/55 text-paper-300/60 text-xs font-body flex items-center justify-center gap-4 flex-wrap">
        <span>← → navigate · 1–4 views · F fullscreen · Esc exit</span>
        <span>·</span>
        <a
          href="https://mecidan-design.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'inherit', textDecoration: 'none', borderBottom: '1px dotted currentColor' }}
        >
          Created by Prof. Dan Mecikovsky
        </a>
      </footer>
    </div>
  )
}
