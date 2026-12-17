import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import { CATEGORY_STRIP_COLOR } from '../components/CategoryBadge'
import type { SelectedCard } from '../types'
import { resolveCardImage } from '../services/cardImages'

type ProjectorView = 'title' | 'cards' | 'rules' | 'instructions'

const VIEW_ORDER: ProjectorView[] = ['title', 'cards', 'rules', 'instructions']

export function ProjectorModeScreen() {
  const navigate = useNavigate()
  const { currentSession } = useGame()
  const [view, setView] = useState<ProjectorView>('title')
  const [cardIndex, setCardIndex] = useState(0)
  const [imgError, setImgError] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  useEffect(() => {
    function onFsChange() { setIsFullscreen(!!document.fullscreenElement) }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (!currentSession) return
    const cards = currentSession.selectedCards
    if (e.key === 'ArrowRight') {
      if (view === 'cards') {
        if (cardIndex < cards.length - 1) { setCardIndex(i => i + 1); setImgError(false) }
        else { setView('rules') }
      } else {
        const idx = VIEW_ORDER.indexOf(view)
        if (idx < VIEW_ORDER.length - 1) setView(VIEW_ORDER[idx + 1])
      }
    } else if (e.key === 'ArrowLeft') {
      if (view === 'cards') {
        if (cardIndex > 0) { setCardIndex(i => i - 1); setImgError(false) }
        else { setView('title') }
      } else {
        const idx = VIEW_ORDER.indexOf(view)
        if (idx > 0) setView(VIEW_ORDER[idx - 1])
      }
    } else if (e.key === '1') setView('title')
    else if (e.key === '2') { setView('cards'); setCardIndex(0); setImgError(false) }
    else if (e.key === '3') setView('rules')
    else if (e.key === '4') setView('instructions')
    else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
    else if (e.key === 'Escape' && !document.fullscreenElement) navigate('/play')
  }, [view, cardIndex, currentSession, navigate])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  if (!currentSession) {
    return (
      <div className="min-h-screen bg-ink flex flex-col items-center justify-center gap-6 text-paper-100">
        <span className="text-7xl">📽</span>
        <h2 className="font-display text-4xl">No active game</h2>
        <button onClick={() => navigate('/modes')} className="btn-primary text-xl py-5 px-10">
          Start a game first
        </button>
      </div>
    )
  }

  const session = currentSession
  const cards = session.selectedCards
  const currentCard: SelectedCard | undefined = cards[cardIndex]

  const modeEmojis: Record<string, string> = {
    solo: '✏️', pass_along: '🔄', echo: '🔁',
    reverse_ending: '⏪', free: '🎨', drawing: '🖍️', acting: '🎭',
  }

  return (
    <div className="min-h-screen bg-[#1A0E06] text-paper-100 flex flex-col" style={{ fontFamily: 'Fredoka One, cursive' }}>

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-black/40 border-b border-white/10 flex-shrink-0">
        <button
          onClick={() => navigate('/play')}
          className="text-sm text-paper-200 hover:text-white border border-white/20 rounded-full px-4 py-1.5 font-body font-extrabold transition-colors"
        >
          ← Exit
        </button>

        <div className="flex gap-2">
          {VIEW_ORDER.map((v, i) => (
            <button
              key={v}
              onClick={() => { setView(v); if (v === 'cards') { setCardIndex(0); setImgError(false) } }}
              className={`text-sm px-4 py-1.5 rounded-full font-body font-extrabold transition-all capitalize ${
                view === v
                  ? 'bg-machine-amber text-ink'
                  : 'text-paper-200 hover:text-white border border-white/20'
              }`}
            >
              <span className="text-xs opacity-60 mr-1">{i + 1}</span>
              {v === 'title' ? '🏷 Title' : v === 'cards' ? '🃏 Cards' : v === 'rules' ? '📌 Rules' : '📋 How to Play'}
            </button>
          ))}
        </div>

        <button
          onClick={toggleFullscreen}
          className="text-sm text-paper-200 hover:text-white border border-white/20 rounded-full px-4 py-1.5 font-body font-extrabold transition-colors"
          title="Toggle fullscreen (F)"
        >
          {isFullscreen ? '⊠ Exit Full' : '⛶ Fullscreen'}
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-6 gap-6">

        {/* TITLE VIEW */}
        {view === 'title' && (
          <div className="text-center max-w-3xl animate-card-pop">
            <p className="text-machine-amber text-base font-body font-extrabold uppercase tracking-widest mb-5">
              ✦ Mr TeacherDan's Imaginarium Machine ✦
            </p>
            <h1
              className="font-display text-white leading-tight"
              style={{ fontSize: 'clamp(3.5rem, 10vw, 7rem)' }}
            >
              {session.title}
            </h1>
            {session.studentName && (
              <p className="text-paper-100 text-2xl font-body font-extrabold mt-4">
                Student's name: {session.studentName}
              </p>
            )}
            <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
              <span className="bg-white/10 border border-white/20 rounded-full px-6 py-2.5 text-base font-body font-extrabold">
                {modeEmojis[session.modeId]} {session.modeId.replace(/_/g, ' ')}
              </span>
              <span className="bg-white/10 border border-white/20 rounded-full px-6 py-2.5 text-base font-body font-extrabold">
                🃏 {cards.length} cards
              </span>
            </div>
            <p className="text-paper-300/50 text-sm font-body mt-8">Press → or click <strong>Cards</strong> to begin</p>
          </div>
        )}

        {/* CARDS VIEW */}
        {view === 'cards' && (
          <div className="w-full max-w-lg flex flex-col items-center gap-6 animate-card-pop">
            {currentCard && (
              <div className="bg-white rounded-3xl overflow-hidden shadow-warm-lg w-full max-w-sm">
                <div className={`h-3 w-full ${CATEGORY_STRIP_COLOR[currentCard.card.category]}`} />
                <div className="p-5">
                  {!imgError ? (
                    <img
                      src={resolveCardImage(currentCard.card.image)}
                      alt={currentCard.card.text ?? `${currentCard.card.category} card`}
                      className="w-full object-contain rounded-2xl"
                      style={{ maxHeight: '60vh' }}
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="h-64 flex items-center justify-center text-8xl">
                      {getCategoryEmoji(currentCard.card.category)}
                    </div>
                  )}
                  {currentCard.card.text && (
                    <p className="font-body font-extrabold text-rose-800 text-2xl text-center mt-5 leading-snug">
                      "{currentCard.card.text}"
                    </p>
                  )}
                  <div className="flex justify-center mt-4">
                    <span className="bg-ink/10 text-ink rounded-full px-5 py-1.5 text-base font-body font-extrabold capitalize">
                      {currentCard.card.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center gap-5">
              <button
                onClick={() => { setCardIndex(i => Math.max(0, i - 1)); setImgError(false) }}
                disabled={cardIndex === 0}
                className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors disabled:opacity-25 text-3xl"
              >
                ‹
              </button>
              <div className="flex gap-2.5">
                {cards.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setCardIndex(i); setImgError(false) }}
                    className={`rounded-full transition-all ${
                      i === cardIndex ? 'bg-machine-amber w-5 h-5 scale-125' : 'bg-white/30 hover:bg-white/50 w-3.5 h-3.5'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => { setCardIndex(i => Math.min(cards.length - 1, i + 1)); setImgError(false) }}
                disabled={cardIndex === cards.length - 1}
                className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors disabled:opacity-25 text-3xl"
              >
                ›
              </button>
            </div>
            <p className="text-paper-200 text-base font-body">Card {cardIndex + 1} of {cards.length} · ← → to navigate</p>
          </div>
        )}

        {/* RULES VIEW */}
        {view === 'rules' && (
          <div className="w-full max-w-2xl flex flex-col gap-5 animate-card-pop">
            <h2 className="font-display text-5xl text-machine-amber text-center">Story Rules</h2>
            <div className="flex flex-col gap-3">
              {session.constraints.map((constraint, i) => (
                <div key={i} className="flex items-start gap-5 bg-white/5 border border-white/10 rounded-2xl p-5">
                  <span className="text-machine-amber text-3xl flex-shrink-0 font-display leading-none mt-1">{i + 1}.</span>
                  <p className="font-body text-white text-xl leading-snug">{constraint}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INSTRUCTIONS VIEW */}
        {view === 'instructions' && (
          <div className="w-full max-w-2xl flex flex-col gap-5 animate-card-pop">
            <h2 className="font-display text-5xl text-machine-amber text-center">
              {modeEmojis[session.modeId]} How to Play
            </h2>
            <div className="flex flex-col gap-3">
              {getModeInstructions(session.modeId).map((inst, i) => (
                <div key={i} className="flex items-start gap-5 bg-white/5 border border-white/10 rounded-2xl p-6">
                  <span className="w-12 h-12 rounded-full bg-machine-orange flex items-center justify-center font-display text-2xl flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="font-body text-white text-2xl leading-snug mt-1.5">{inst}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom card strip */}
      {view !== 'title' && (
        <div className="flex items-center justify-center gap-2 px-6 py-3 bg-black/40 border-t border-white/10 overflow-x-auto flex-shrink-0">
          {cards.map(({ card }, i) => (
            <button
              key={card.id}
              onClick={() => { setCardIndex(i); setImgError(false); setView('cards') }}
              className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                i === cardIndex && view === 'cards'
                  ? 'border-machine-amber scale-110 shadow-warm'
                  : 'border-white/20 hover:border-white/50'
              }`}
            >
              <img
                src={resolveCardImage(card.image)}
                alt=""
                className="w-full h-full object-contain bg-white/10"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Keyboard hint bar */}
      <div className="text-center py-1.5 bg-black/60 text-paper-300/40 text-xs font-body">
        ← → navigate · 1-4 switch view · F fullscreen · Esc exit
      </div>
    </div>
  )
}

function getCategoryEmoji(category: string): string {
  const map: Record<string, string> = {
    characters: '🐾', objects: '📦', phrases: '💬',
    plot_twists: '⚡', states: '✨', starters: '🌟',
  }
  return map[category] ?? '🃏'
}

function getModeInstructions(modeId: string): string[] {
  const map: Record<string, string[]> = {
    solo:           ['Give your story a title.', 'Use the starter as the opening idea.', 'Make the object important.', 'Show or explain the state.'],
    pass_along:     ['The first student starts the story.', 'Each student adds one sentence.', 'The phrase must be used exactly.', 'Give the story a title together.'],
    echo:           ['One student says a simple sentence.', 'The next student repeats the idea and adds a detail.', 'Keep the language A2-friendly.'],
    reverse_ending: ['Start by imagining the ending.', 'Work backward to explain what happened.', 'Avoid simple or lazy endings.'],
    free:           ['Choose a title.', 'Use at least two cards.', 'Tell, write, draw, or act the story.'],
    drawing:        ['Draw one important scene.', 'Give the drawing a title.', 'Explain how each card appears in the picture.'],
    acting:         ['Give the scene a title.', 'Use the phrase card exactly.', 'Show the state with voice, face, or movement.', 'Make the object important.'],
  }
  return map[modeId] ?? ['Give your story a title.', 'Use your cards to create a story.']
}
