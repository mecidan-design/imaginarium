import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { CardFull } from '../components/CardDisplay'
import { DiceRoller } from '../components/DiceRoller'
import { GAME_MODES } from '../config/gameModes'
import { useGame } from '../context/GameContext'
import { cards as allCards, saveStoryService, teacherSettingsRepository } from '../hooks/useGameService'
import { downloadStoryDocx, buildMailtoLink } from '../utils/docxExport'
import type { Card, CardCategory } from '../types'
import { ModeSpecificPlayArea } from './play/modeLayouts'
import { ConstraintList, MODE_MARK, StoryIdentityFields, groupSelectedCards, sortSelectedCards } from './play/playShared'

export function GameplayScreen() {
  const navigate = useNavigate()
  const { currentSession, reshuffleSession, setCurrentSession } = useGame()

  const [focusedCard, setFocusedCard] = useState<Card | null>(null)
  const [notes, setNotes] = useState(currentSession?.notes ?? '')
  const [title, setTitle] = useState(currentSession?.title ?? '')
  const [studentName, setStudentName] = useState(currentSession?.studentName ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const [showDice, setShowDice] = useState(false)
  const [teacherEmail, setTeacherEmail] = useState('')

  useEffect(() => {
    teacherSettingsRepository.get()
      .then(settings => setTeacherEmail(settings.teacherEmail))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!currentSession) return
    setNotes(currentSession.notes ?? '')
    setTitle(currentSession.title ?? '')
    setStudentName(currentSession.studentName ?? '')
  }, [currentSession?.id])

  if (!currentSession) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center flex-1 gap-4 px-6 text-center">
          <span className="text-6xl">🎲</span>
          <h2 className="font-display text-2xl text-ink">No active game</h2>
          <p className="text-ink-muted text-sm">Go pick a mode to start a new story!</p>
          <button onClick={() => navigate('/modes')} className="btn-primary">
            Pick a Mode
          </button>
        </div>
      </Layout>
    )
  }

  const session = currentSession
  const currentMode = GAME_MODES.find(mode => mode.id === session.modeId)
  const sortedSelectedCards = sortSelectedCards(session.selectedCards)
  const selectedCardsByCategory = groupSelectedCards(sortedSelectedCards)
  const hasStoryIdentity = title.trim().length > 0 && studentName.trim().length > 0

  async function handleSave() {
    setIsSaving(true)
    try {
      const result = await saveStoryService.saveStory(
        { ...session, title: title.trim(), studentName: studentName.trim(), notes },
        notes
      )
      setCurrentSession(result.session)
      setSaveStatus('saved')
      setSaveMessage(result.message)
      setTimeout(() => setSaveStatus('idle'), 3000)
    } catch {
      setSaveStatus('error')
      setSaveMessage('Could not save. Please try again.')
      setTimeout(() => setSaveStatus('idle'), 3000)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleReshuffle() {
    const newTitle = title.trim() || undefined
    const newStudentName = studentName.trim() || undefined
    await reshuffleSession(session.modeId, newTitle, newStudentName)
    setNotes('')
  }

  function drawCard(category: CardCategory) {
    const pool = allCards.filter(card => card.category === category)
    if (pool.length === 0) return

    const usedIds = new Set(session.selectedCards.map(selected => selected.card.id))
    const available = pool.filter(card => !usedIds.has(card.id))
    const source = available.length > 0 ? available : pool
    const picked = source[Math.floor(Math.random() * source.length)]

    setCurrentSession({
      ...session,
      // Prepend so the newest card lands at index [0] — CardSlot and firstCard
      // both read [0], so the new draw is the one that's visible up-front.
      selectedCards: [{ category, card: picked }, ...session.selectedCards],
      updatedAt: new Date().toISOString(),
    })
  }

  function removeCard(cardId: string) {
    setCurrentSession({
      ...session,
      selectedCards: session.selectedCards.filter(({ card }) => card.id !== cardId),
      updatedAt: new Date().toISOString(),
    })
  }

  function handleDownloadDocx() {
    downloadStoryDocx({
      title: title.trim() || session.title,
      modeId: session.modeId,
      studentName: studentName.trim(),
      date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
      storyText: notes,
      selectedCards: session.selectedCards,
    })
  }

  function handleEmailStory() {
    const link = buildMailtoLink({
      teacherEmail,
      title: title.trim() || session.title,
      studentName: studentName.trim(),
      modeId: session.modeId,
      storyText: notes,
    })
    window.open(link, '_blank')
  }

  return (
    <Layout>
      <PageHeader
        title={title || session.title}
        subtitle={`${MODE_MARK[session.modeId] ?? 'Mode'} - ${currentMode?.shortDescription ?? 'Use your cards to create a story.'}`}
        subtitleClassName="text-base sm:text-lg text-ink font-body font-extrabold mt-1 leading-snug"
        onBack={() => navigate('/modes')}
      />

      <div className="flex-1 flex flex-col px-4 pb-4 gap-4 scroll-area overflow-y-auto">
        <StoryIdentityFields
          title={title}
          setTitle={setTitle}
          titlePlaceholder={session.title}
          studentName={studentName}
          setStudentName={setStudentName}
        />

        {!hasStoryIdentity && (
          <div className="paper-panel border-machine-orange flex flex-col gap-2">
            <h2 className="font-display text-xl text-ink">Almost ready!</h2>
            <p className="font-body text-sm text-ink leading-snug">
              Please add both the story title and the student's name before you keep playing.
            </p>
          </div>
        )}

        {hasStoryIdentity && (
          <>
            <ModeSpecificPlayArea
              session={session}
              mode={currentMode}
              title={title}
              setTitle={setTitle}
              studentName={studentName}
              setStudentName={setStudentName}
              notes={notes}
              setNotes={setNotes}
              sortedSelectedCards={sortedSelectedCards}
              selectedCardsByCategory={selectedCardsByCategory}
              drawCard={drawCard}
              removeCard={removeCard}
              focusCard={setFocusedCard}
              reshuffle={handleReshuffle}
              openDice={() => setShowDice(true)}
            />

            <SaveExportPanel
              isSaving={isSaving}
              saveStatus={saveStatus}
              saveMessage={saveMessage}
              teacherEmail={teacherEmail}
              onSave={handleSave}
              onDownloadDocx={handleDownloadDocx}
              onEmailStory={handleEmailStory}
              onOpenTeacherMode={() => navigate('/teacher')}
            />

            <ConstraintList constraints={session.constraints} />
          </>
        )}

        <div className="h-2" />
      </div>

      {focusedCard && (
        <CardFull card={focusedCard} onClose={() => setFocusedCard(null)} />
      )}

      {showDice && (
        <DiceRoller onClose={() => setShowDice(false)} />
      )}
    </Layout>
  )
}

interface SaveExportPanelProps {
  isSaving: boolean
  saveStatus: 'idle' | 'saved' | 'error'
  saveMessage: string
  teacherEmail: string
  onSave: () => void
  onDownloadDocx: () => void
  onEmailStory: () => void
  onOpenTeacherMode: () => void
}

function SaveExportPanel({
  isSaving,
  saveStatus,
  saveMessage,
  teacherEmail,
  onSave,
  onDownloadDocx,
  onEmailStory,
  onOpenTeacherMode,
}: SaveExportPanelProps) {
  return (
    <div className="paper-panel flex flex-col gap-4 mt-1">
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">Save</span>
        <div>
          <h3 className="font-display text-lg text-ink leading-tight">Save &amp; Export</h3>
          <p className="text-xs text-ink-muted font-body mt-0.5 leading-snug">
            Stories are saved inside this browser on this device.
            Find them later in <strong>Saved Stories</strong> on the home screen.
          </p>
        </div>
      </div>

      <button
        onClick={onSave}
        disabled={isSaving}
        className={`w-full py-3 rounded-2xl font-body font-extrabold text-base border-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
          saveStatus === 'saved'
            ? 'bg-emerald-500 border-emerald-600 text-white'
            : saveStatus === 'error'
              ? 'bg-rose-100 border-rose-300 text-rose-800'
              : 'bg-emerald-100 border-emerald-300 text-emerald-800 hover:bg-emerald-200'
        }`}
      >
        {isSaving
          ? 'Saving...'
          : saveStatus === 'saved'
            ? 'Story Saved!'
            : saveStatus === 'error'
              ? 'Error - try again'
              : 'Save Story'}
      </button>

      {saveStatus !== 'idle' && saveMessage && (
        <p className="text-xs text-ink-muted font-body -mt-2 text-center leading-snug">{saveMessage}</p>
      )}

      <div className="border-t border-paper-200" />

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">Download</p>
        <button
          onClick={onDownloadDocx}
          className="w-full py-2.5 rounded-2xl border-2 border-sky-200 bg-sky-50 text-sky-800 font-body font-extrabold text-sm hover:bg-sky-100 transition-colors active:scale-95"
        >
          Download Story as Word (.docx)
        </button>
        <p className="text-xs text-ink-muted font-body leading-snug">
          Opens as a Word document on any computer. Save the file to keep a permanent copy outside of this app.
        </p>
      </div>

      <div className="border-t border-paper-200" />

      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">Share via Email</p>
        {teacherEmail ? (
          <>
            <button
              onClick={onEmailStory}
              className="w-full py-2.5 rounded-2xl border-2 border-violet-200 bg-violet-50 text-violet-800 font-body font-extrabold text-sm hover:bg-violet-100 transition-colors active:scale-95"
            >
              Email Story to Teacher
            </button>
            <p className="text-xs text-ink-muted font-body leading-snug">
              Opens your email app with the story ready to send to <strong>{teacherEmail}</strong>. Just press Send.
            </p>
          </>
        ) : (
          <>
            <button
              disabled
              className="w-full py-2.5 rounded-2xl border-2 border-paper-200 bg-paper-100 text-ink-muted font-body font-extrabold text-sm opacity-60 cursor-not-allowed"
            >
              Email Story
            </button>
            <p className="text-xs text-ink-muted font-body leading-snug">
              No teacher email set up yet.{' '}
              <button
                onClick={onOpenTeacherMode}
                className="underline text-machine-orange font-extrabold"
              >
                Set it in Teacher Mode
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
