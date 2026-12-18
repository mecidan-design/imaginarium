import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { CardFull } from '../components/CardDisplay'
import { EvaluationPlaque } from '../components/EvaluationPlaque'
import { SendStoryModal } from '../components/SendStoryModal'
import { GAME_MODES } from '../config/gameModes'
import { useGame } from '../context/GameContext'
import { buildStoryConstraints } from '../engine/constraints'
import {
  checkCardUsage,
  countNewWordsSinceLastCard,
  countWords,
  evaluateStoryLocally,
} from '../engine/evaluator'
import { drawRandomCardFromDeck } from '../engine/gameEngine'
import { cards as allCards, saveStoryService } from '../hooks/useGameService'
import { requestEnhancedEvaluation } from '../services/aiSparkService'
import { soundService } from '../services/soundService'
import { downloadStoryDocx } from '../utils/docxExport'
import type { Card, CardCategory, DiceFaceId, SelectedCard, StoryEvaluation, StoryGenreId } from '../types'
import { ModeSpecificPlayArea } from './play/modeLayouts'

export function GameplayScreen() {
  const navigate = useNavigate()
  const {
    currentSession,
    setCurrentSession,
    updateCurrentSession,
    reshuffleSession,
    cefrLevel,
    aiWorkerUrl,
  } = useGame()

  const [focusedCard, setFocusedCard] = useState<Card | null>(null)
  const [notes, setNotes] = useState(currentSession?.notes ?? '')
  const [title, setTitle] = useState(currentSession?.title ?? '')
  const [studentName, setStudentName] = useState(currentSession?.studentName ?? '')
  const [showPlaque, setShowPlaque] = useState(false)
  const [showSendModal, setShowSendModal] = useState(false)
  const [evaluation, setEvaluation] = useState<StoryEvaluation | null>(
    currentSession?.evaluation ?? null
  )
  const [evaluatingAi, setEvaluatingAi] = useState(false)
  const [savedToast, setSavedToast] = useState(false)

  // Sync local editor state when switching sessions
  useEffect(() => {
    if (!currentSession) return
    setNotes(currentSession.notes ?? '')
    setTitle(currentSession.title ?? '')
    setStudentName(currentSession.studentName ?? '')
    setEvaluation(currentSession.evaluation ?? null)
  }, [currentSession?.id])

  // Debounced auto-save so students NEVER lose a single word
  useEffect(() => {
    if (!currentSession) return
    const timer = window.setTimeout(() => {
      updateCurrentSession(prev => ({
        ...prev,
        title,
        studentName,
        notes,
        storyText: notes,
        cefrLevel,
      }))
    }, 500)
    return () => window.clearTimeout(timer)
  }, [notes, title, studentName, cefrLevel])

  const wordCount = useMemo(() => countWords(notes), [notes])
  const cardChecks = useMemo(
    () =>
      currentSession
        ? checkCardUsage(notes, currentSession.selectedCards)
        : [],
    [notes, currentSession?.selectedCards]
  )
  const newWordsSinceLastCard = useMemo(
    () =>
      currentSession
        ? countNewWordsSinceLastCard(notes, currentSession.selectedCards)
        : 0,
    [notes, currentSession?.selectedCards]
  )

  if (!currentSession) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center flex-1 gap-4 px-6 py-20 text-center">
          <span className="text-6xl">🃏</span>
          <h2 className="font-display text-3xl text-ink">No cards on the table yet</h2>
          <p className="font-body text-ink-muted text-sm max-w-sm">
            Pick any of the 7 Imaginarium modes and your starting cards will deal immediately!
          </p>
          <button
            type="button"
            onClick={() => navigate('/modes')}
            className="btn-primary text-base py-3 px-7"
          >
            🎲 Choose a Mode
          </button>
        </div>
      </Layout>
    )
  }

  const session = currentSession
  const currentMode = GAME_MODES.find(m => m.id === session.modeId)

  function drawCard(category: CardCategory): SelectedCard | null {
    const picked = drawRandomCardFromDeck(allCards, category, session.selectedCards, wordCount)
    if (!picked) return null
    soundService.playCardFlip()
    updateCurrentSession(prev => {
      const nextCards = [...prev.selectedCards, picked]
      return {
        ...prev,
        selectedCards: nextCards,
        constraints: buildStoryConstraints(nextCards),
      }
    })
    return picked
  }

  function removeCard(cardId: string) {
    updateCurrentSession(prev => {
      const nextCards = prev.selectedCards.filter(sc => sc.card.id !== cardId)
      return {
        ...prev,
        selectedCards: nextCards,
        constraints: buildStoryConstraints(nextCards),
      }
    })
  }

  function swapCard(cardId: string) {
    const target = session.selectedCards.find(sc => sc.card.id === cardId)
    if (!target) return
    const replacement = drawRandomCardFromDeck(
      allCards,
      target.category,
      session.selectedCards,
      wordCount
    )
    if (!replacement) return
    soundService.playCardFlip()
    updateCurrentSession(prev => {
      const nextCards = prev.selectedCards.map(sc =>
        sc.card.id === cardId ? replacement : sc
      )
      return {
        ...prev,
        selectedCards: nextCards,
        usedSwap: true,
        constraints: buildStoryConstraints(nextCards),
      }
    })
  }

  function holdCard(selected: SelectedCard) {
    if (session.usedHold || session.heldCard) return
    soundService.playCardFlip()
    updateCurrentSession(prev => ({
      ...prev,
      selectedCards: prev.selectedCards.filter(sc => sc.card.id !== selected.card.id),
      heldCard: selected,
      usedHold: true,
    }))
  }

  function releaseHeldCard() {
    if (!session.heldCard) return
    const released: SelectedCard = {
      ...session.heldCard,
      wordCountAtDraw: wordCount,
    }
    soundService.playCardFlip()
    updateCurrentSession(prev => {
      const nextCards = [...prev.selectedCards, released]
      return {
        ...prev,
        selectedCards: nextCards,
        heldCard: null,
        constraints: buildStoryConstraints(nextCards),
      }
    })
  }

  function recordDiceRoll(faceId: DiceFaceId) {
    updateCurrentSession(prev => ({
      ...prev,
      diceHistory: [...(prev.diceHistory ?? []), faceId],
    }))
  }

  function toggleGenre(genreId: StoryGenreId) {
    updateCurrentSession(prev => {
      const current = prev.genres ?? []
      const exists = current.includes(genreId)
      return {
        ...prev,
        genres: exists ? current.filter(g => g !== genreId) : [...current, genreId],
      }
    })
  }

  function setDrawingDataUrl(dataUrl: string) {
    updateCurrentSession(prev => ({ ...prev, drawingDataUrl: dataUrl }))
  }

  async function handleSaveNow() {
    const res = await saveStoryService.saveStory(
      {
        ...session,
        title: title.trim(),
        studentName: studentName.trim(),
        notes,
        storyText: notes,
        cefrLevel,
        evaluation: evaluation ?? session.evaluation,
      },
      notes
    )
    setCurrentSession(res.session)
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2200)
  }

  async function handleReshuffle() {
    await reshuffleSession(session.modeId, '', studentName.trim() || undefined, cefrLevel)
    setNotes('')
    setTitle('')
    setEvaluation(null)
  }

  async function handleFinishStory() {
    // Compute instant local 7-category evaluation immediately so plaque pops open with zero lag
    const localEval = evaluateStoryLocally({
      storyText: notes,
      title,
      selectedCards: session.selectedCards,
      modeId: session.modeId,
      level: cefrLevel,
      genres: session.genres,
    })
    setEvaluation(localEval)
    setShowPlaque(true)

    updateCurrentSession(prev => ({
      ...prev,
      title,
      studentName,
      notes,
      storyText: notes,
      cefrLevel,
      evaluation: localEval,
      completedAt: new Date().toISOString(),
    }))

    // If AI Worker is configured, seamlessly enhance evaluation in background
    if (aiWorkerUrl) {
      runAiReeval()
    }
  }

  async function runAiReeval() {
    if (!aiWorkerUrl) return
    setEvaluatingAi(true)
    try {
      const aiEval = await requestEnhancedEvaluation({
        workerUrl: aiWorkerUrl,
        storyText: notes,
        title,
        selectedCards: session.selectedCards,
        modeId: session.modeId,
        level: cefrLevel,
        genres: session.genres,
      })
      setEvaluation(aiEval)
      updateCurrentSession(prev => ({
        ...prev,
        evaluation: aiEval,
      }))
    } finally {
      setEvaluatingAi(false)
    }
  }

  function handleQuickDownloadWord() {
    downloadStoryDocx({
      title: title.trim() || 'Untitled Imaginarium Story',
      studentName: studentName.trim() || undefined,
      modeId: session.modeId,
      cefrLevel,
      genres: session.genres,
      date: new Date().toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      storyText: notes,
      selectedCards: session.selectedCards,
      evaluation: evaluation ?? session.evaluation,
    })
  }

  return (
    <Layout wide>
      {/* Reactive Tabletop Top Bar — ZERO upfront form wall! */}
      <div className="px-4 sm:px-6 pt-4 pb-2 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => navigate('/modes')}
              className="w-9 h-9 rounded-full bg-paper-50 border-2 border-paper-200 flex items-center justify-center text-ink hover:bg-paper-100 flex-shrink-0"
              aria-label="Back to modes"
              title="Switch mode"
            >
              ←
            </button>

            {/* Optional inline Story Title (editable anytime, never blocks playing!) */}
            <div className="min-w-0 flex-1 max-w-md">
              <div className="flex items-center gap-1.5 text-[0.68rem] font-body font-extrabold uppercase tracking-wider text-deck-starter">
                <span>{currentMode?.name ?? session.modeId}</span>
                <span>·</span>
                <span>Level {cefrLevel}</span>
                {savedToast && <span className="text-emerald-700 ml-1">✓ Saved!</span>}
              </div>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Story title (add now or invent at the end...)"
                maxLength={90}
                className="w-full bg-transparent font-display text-xl sm:text-2xl text-ink placeholder-ink-muted/55 focus:outline-none border-b border-transparent focus:border-deck-starter transition-colors truncate"
              />
            </div>
          </div>

          {/* Tabletop Utility Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/projector')}
              className="btn-secondary text-xs py-2 px-3"
              title="Open Classroom Projector View"
            >
              📽 Projector
            </button>
            <button
              type="button"
              onClick={handleReshuffle}
              className="btn-secondary text-xs py-2 px-3"
              title="Deal a fresh set of cards"
            >
              🔀 New Deal
            </button>
            <button
              type="button"
              onClick={() => setShowSendModal(true)}
              className="btn-secondary text-xs py-2 px-3.5"
            >
              📄 Word / Mail
            </button>
            <button
              type="button"
              onClick={handleFinishStory}
              disabled={wordCount < 5}
              className="btn-primary text-xs sm:text-sm py-2 px-4 disabled:opacity-45"
            >
              🏆 Rate Story
            </button>
          </div>
        </div>
      </div>

      {/* Mode-Specific Tabletop */}
      <div className="px-4 sm:px-6 pb-8 pt-1">
        <ModeSpecificPlayArea
          session={session}
          mode={currentMode}
          cefrLevel={cefrLevel}
          notes={notes}
          setNotes={setNotes}
          cardChecks={cardChecks}
          wordCount={wordCount}
          newWordsSinceLastCard={newWordsSinceLastCard}
          drawCard={drawCard}
          removeCard={removeCard}
          swapCard={swapCard}
          holdCard={holdCard}
          releaseHeldCard={releaseHeldCard}
          recordDiceRoll={recordDiceRoll}
          toggleGenre={toggleGenre}
          setDrawingDataUrl={setDrawingDataUrl}
          focusCard={card => {
            soundService.playCardFlip()
            setFocusedCard(card)
          }}
          reshuffle={handleReshuffle}
          onFinishStory={handleFinishStory}
        />
      </div>

      {/* Card Full-Screen Preview Modal */}
      {focusedCard && <CardFull card={focusedCard} onClose={() => setFocusedCard(null)} />}

      {/* 7-Category Evaluation & Medals Plaque */}
      {showPlaque && evaluation && (
        <EvaluationPlaque
          evaluation={evaluation}
          title={title}
          setTitle={setTitle}
          studentName={studentName}
          setStudentName={setStudentName}
          onClose={() => setShowPlaque(false)}
          onDownloadWord={() => {
            handleSaveNow()
            handleQuickDownloadWord()
          }}
          onOpenSendModal={() => {
            handleSaveNow()
            setShowPlaque(false)
            setShowSendModal(true)
          }}
          onRequestAiReeval={runAiReeval}
          aiLoading={evaluatingAi}
          aiAvailable={Boolean(aiWorkerUrl)}
          onKeepWritingWithSpark={spark => {
            setNotes(prev => (prev.trim() ? `${prev.trim()}\n\n[Next spark: ${spark}]\n` : `[Next spark: ${spark}]\n`))
            setShowPlaque(false)
          }}
        />
      )}

      {/* Word & Mail Attachment Modal */}
      {showSendModal && (
        <SendStoryModal
          session={{ ...session, evaluation: evaluation ?? session.evaluation }}
          title={title}
          setTitle={setTitle}
          studentName={studentName}
          setStudentName={setStudentName}
          storyText={notes}
          onClose={() => setShowSendModal(false)}
          onSaveBeforeSend={handleSaveNow}
        />
      )}
    </Layout>
  )
}
