import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'
import { GameService } from '../services/gameService'
import { BrowserLocalStorageSessionRepository } from '../services/browserLocalStorageRepository'
import { cards, teacherSettingsRepository } from '../hooks/useGameService'
import { soundService } from '../services/soundService'
import type { CefrLevel, GameModeId, StorySession } from '../types'

const CEFR_PREF_KEY = 'imaginarium.cefrLevel'

interface GameContextValue {
  service: GameService
  currentSession: StorySession | null
  setCurrentSession: (session: StorySession | null) => void
  updateCurrentSession: (updater: (prev: StorySession) => StorySession) => void
  startSession: (modeId: GameModeId, title?: string, studentName?: string, level?: CefrLevel) => Promise<StorySession>
  reshuffleSession: (modeId: GameModeId, title?: string, studentName?: string, level?: CefrLevel) => Promise<StorySession>
  cefrLevel: CefrLevel
  setCefrLevel: (level: CefrLevel) => void
  soundEnabled: boolean
  toggleSound: () => void
  aiWorkerUrl: string
  googleClientId: string
  teacherEmail: string
  refreshSettings: () => Promise<void>
}

const repository = new BrowserLocalStorageSessionRepository()
const service = new GameService(cards, repository)

const GameContext = createContext<GameContextValue | null>(null)

function loadSavedCefr(): CefrLevel {
  try {
    const val = localStorage.getItem(CEFR_PREF_KEY)
    if (val === 'A1' || val === 'A2' || val === 'B1' || val === 'B2') return val
  } catch {
    // ignore
  }
  return 'A2'
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [currentSession, setCurrentSessionState] = useState<StorySession | null>(null)
  const [cefrLevel, setCefrLevelState] = useState<CefrLevel>(loadSavedCefr)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundService.isEnabled())
  const [aiWorkerUrl, setAiWorkerUrl] = useState('')
  const [googleClientId, setGoogleClientId] = useState('')
  const [teacherEmail, setTeacherEmail] = useState('')

  const refreshSettings = useCallback(async () => {
    try {
      const s = await teacherSettingsRepository.get()
      setAiWorkerUrl(s.aiWorkerUrl ?? '')
      setGoogleClientId(s.googleClientId ?? '')
      setTeacherEmail(s.teacherEmail ?? '')
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    refreshSettings()
  }, [refreshSettings])

  const setCurrentSession = useCallback((session: StorySession | null) => {
    setCurrentSessionState(session)
    if (session) {
      repository.save(session).catch(() => {})
    }
  }, [])

  const updateCurrentSession = useCallback((updater: (prev: StorySession) => StorySession) => {
    setCurrentSessionState(prev => {
      if (!prev) return prev
      const next = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      }
      repository.save(next).catch(() => {})
      return next
    })
  }, [])

  const setCefrLevel = useCallback((level: CefrLevel) => {
    setCefrLevelState(level)
    try {
      localStorage.setItem(CEFR_PREF_KEY, level)
    } catch {
      // ignore
    }
    setCurrentSessionState(prev => {
      if (!prev) return prev
      const next: StorySession = {
        ...prev,
        cefrLevel: level,
        rules: { ...prev.rules, learnerLevel: level },
        updatedAt: new Date().toISOString(),
      }
      repository.save(next).catch(() => {})
      return next
    })
  }, [])

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const next = !prev
      soundService.setEnabled(next)
      if (next) soundService.playSparkle()
      return next
    })
  }, [])

  const startSession = useCallback(
    async (modeId: GameModeId, title?: string, studentName?: string, level?: CefrLevel) => {
      const activeLevel = level ?? cefrLevel
      const session = await service.startSession(modeId, title, studentName, undefined, activeLevel)
      setCurrentSessionState(session)
      soundService.playCardFlip()
      return session
    },
    [cefrLevel]
  )

  const reshuffleSession = useCallback(
    async (modeId: GameModeId, title?: string, studentName?: string, level?: CefrLevel) => {
      const seed = Math.floor(Math.random() * 999999)
      const activeLevel = level ?? cefrLevel
      const session = await service.startSession(modeId, title, studentName, seed, activeLevel)
      setCurrentSessionState(session)
      soundService.playCardFlip()
      return session
    },
    [cefrLevel]
  )

  return (
    <GameContext.Provider
      value={{
        service,
        currentSession,
        setCurrentSession,
        updateCurrentSession,
        startSession,
        reshuffleSession,
        cefrLevel,
        setCefrLevel,
        soundEnabled,
        toggleSound,
        aiWorkerUrl,
        googleClientId,
        teacherEmail,
        refreshSettings,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be inside GameProvider')
  return ctx
}
