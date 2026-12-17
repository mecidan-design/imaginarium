import modesData from '../../data/modes.json'
import type { GameMode } from '../types'

export const GAME_MODES = modesData as GameMode[]

export function getGameMode(modeId: string): GameMode {
  const mode = GAME_MODES.find(item => item.id === modeId)

  if (!mode) {
    throw new Error(`Unknown game mode: ${modeId}`)
  }

  return mode
}
