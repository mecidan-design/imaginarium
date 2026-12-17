import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { GameService } from '../services/gameService'
import { BrowserLocalStorageSessionRepository } from '../services/browserLocalStorageRepository'
import { cards } from '../hooks/useGameService'
import type { StorySession, GameModeId } from '../types'

interface GameContextValue {
  service: GameService
  currentSession: StorySession | null
  setCurrentSession: (session: StorySession | null) => void
  startSession: (modeId: GameModeId, title?: string, studentName?: string) => Promise<StorySession>
  reshuffleSession: (modeId: GameModeId, title?: string, studentName?: string) => Promise<StorySession>
}

const repository = new BrowserLocalStorageSessionRepository()
const service = new GameService(cards, repository)

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [currentSession, setCurrentSession] = useState<StorySession | null>(null)

  const startSession = useCallback(async (modeId: GameModeId, title?: string, studentName?: string) => {
    const session = await service.startSession(modeId, title, studentName)
    setCurrentSession(session)
    return session
  }, [])

  const reshuffleSession = useCallback(async (modeId: GameModeId, title?: string, studentName?: string) => {
    const seed = Math.floor(Math.random() * 999999)
    const session = await service.startSession(modeId, title, studentName, seed)
    setCurrentSession(session)
    return session
  }, [])

  return (
    <GameContext.Provider value={{ service, currentSession, setCurrentSession, startSession, reshuffleSession }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be inside GameProvider')
  return ctx
}
