import { useMemo } from 'react'
import cardsData from '../../data/cards.json'
import { GameService } from '../services/gameService'
import { BrowserLocalStorageSessionRepository } from '../services/browserLocalStorageRepository'
import { BrowserLocalStorageTeacherSettingsRepository } from '../services/settingsService'
import { createDefaultStoryEmailGateway, SaveStoryService } from '../services/saveStoryService'
import type { Card } from '../types'

const repository = new BrowserLocalStorageSessionRepository()
const teacherSettingsRepository = new BrowserLocalStorageTeacherSettingsRepository()
const saveStoryService = new SaveStoryService(
  repository,
  teacherSettingsRepository,
  createDefaultStoryEmailGateway()
)
const cards = cardsData as Card[]

export function useGameService(): GameService {
  return useMemo(() => new GameService(cards, repository), [])
}

export { cards, repository, saveStoryService, teacherSettingsRepository }
