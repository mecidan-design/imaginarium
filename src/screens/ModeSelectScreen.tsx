import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader } from '../components/Layout'
import { ModeCard } from '../components/ModeCard'
import { CEFR_LEVELS, CEFR_LEVEL_ORDER } from '../config/theme'
import { GAME_MODES } from '../config/gameModes'
import { useGame } from '../context/GameContext'
import type { GameMode, GameModeId } from '../types'

export function ModeSelectScreen() {
  const navigate = useNavigate()
  const { startSession, cefrLevel, setCefrLevel } = useGame()
  const [startingId, setStartingId] = useState<GameModeId | null>(null)

  async function handlePlayMode(mode: GameMode) {
    setStartingId(mode.id)
    try {
      // Zero upfront friction! Jump straight onto the tabletop with starting cards dealt.
      await startSession(mode.id, '', '', cefrLevel)
      navigate('/play')
    } finally {
      setStartingId(null)
    }
  }

  return (
    <Layout wide>
      <PageHeader
        title="Choose Your Story Mode"
        subtitle="Tap any mode to deal your starting cards immediately—no forms, just pure imagination!"
        onBack={() => navigate('/')}
        right={
          <div className="inline-flex items-center gap-1 rounded-full bg-paper-50 border border-paper-300 px-2 py-1 text-xs font-body font-extrabold">
            <span className="text-ink-muted pl-1">Level:</span>
            {CEFR_LEVEL_ORDER.map(lvl => (
              <button
                key={lvl}
                type="button"
                onClick={() => setCefrLevel(lvl)}
                className={`px-2.5 py-0.5 rounded-full transition-colors ${
                  cefrLevel === lvl
                    ? 'bg-deck-starter text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
                title={CEFR_LEVELS[lvl].tagline}
              >
                {lvl}
              </button>
            ))}
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-8 pt-2">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_MODES.map(mode => (
            <ModeCard
              key={mode.id}
              mode={mode}
              onPlay={handlePlayMode}
              loading={startingId === mode.id}
            />
          ))}
        </div>
      </div>
    </Layout>
  )
}
