import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { ModeCard } from '../components/ModeCard'
import { useGame } from '../context/GameContext'
import type { GameMode } from '../types'
import { GAME_MODES } from '../config/gameModes'

export function ModeSelectScreen() {
  const navigate = useNavigate()
  const { startSession } = useGame()
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null)
  const [storyTitle, setStoryTitle] = useState('')
  const [studentName, setStudentName] = useState('')
  const [validationMessage, setValidationMessage] = useState('')
  const [isStarting, setIsStarting] = useState(false)
  const canStart = storyTitle.trim().length > 0 && studentName.trim().length > 0

  async function handleStart() {
    if (!selectedMode) return
    if (!canStart) {
      setValidationMessage("Please add the story title and the student's name before we start.")
      return
    }
    setIsStarting(true)
    try {
      await startSession(selectedMode.id, storyTitle.trim(), studentName.trim())
      navigate('/play')
    } catch (err) {
      console.error(err)
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <Layout>
      <PageHeader
        title="Choose a Mode"
        subtitle="Pick how you want to tell your story"
        onBack={() => navigate('/')}
      />

      {/* Single scroll container at the top level — same pattern as GameplayScreen.
          pb-72 (288 px) guarantees the last mode card can scroll above the fixed
          start panel (~255 px tall) on screens as small as 568 px. */}
      <div className="flex-1 overflow-y-auto scroll-area px-4 pt-2 pb-4">
        <div className="flex flex-col gap-3 pb-72">
          {GAME_MODES.map(mode => (
            <ModeCard
              key={mode.id}
              mode={mode}
              onSelect={() => setSelectedMode(mode)}
              selected={selectedMode?.id === mode.id}
            />
          ))}
        </div>

        {!selectedMode && (
          <p className="text-center text-ink-muted text-sm pb-2">
            👆 Tap a mode to select it
          </p>
        )}
      </div>

      {selectedMode && (
        <div className="fixed left-4 right-4 bottom-[5.8rem] z-40 paper-panel flex flex-col gap-3 shadow-warm max-w-3xl mx-auto">
          <div className="flex items-center gap-2">
            <span className="text-xl">{getModeEmoji(selectedMode.id)}</span>
            <span className="font-display text-lg text-ink">{selectedMode.name}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
                Story title
              </label>
              <input
                type="text"
                value={storyTitle}
                onChange={e => {
                  setStoryTitle(e.target.value)
                  setValidationMessage('')
                }}
                onKeyDown={e => e.key === 'Enter' && handleStart()}
                placeholder="Give your story a name..."
                className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors text-base"
                maxLength={80}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
                Student's name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={e => {
                  setStudentName(e.target.value)
                  setValidationMessage('')
                }}
                onKeyDown={e => e.key === 'Enter' && handleStart()}
                placeholder="Write the student's name..."
                className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors text-base"
                maxLength={80}
              />
            </div>
          </div>

          {(!canStart || validationMessage) && (
            <p className="text-xs text-machine-orange font-body font-extrabold leading-snug">
              {validationMessage || "Add a story title and student's name to begin."}
            </p>
          )}

          <button
            onClick={handleStart}
            disabled={isStarting || !canStart}
            className="btn-primary w-full py-3.5 text-lg disabled:opacity-50"
          >
            {isStarting ? '⚙️ Drawing cards...' : '🎲 Draw Cards & Start!'}
          </button>
        </div>
      )}
    </Layout>
  )
}

function getModeEmoji(id: string): string {
  const map: Record<string, string> = {
    solo: '✏️', pass_along: '🔄', echo: '🔁',
    reverse_ending: '⏪', free: '🎨', drawing: '🖍️', acting: '🎭',
  }
  return map[id] ?? '🎲'
}
