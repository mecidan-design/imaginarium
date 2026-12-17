import type { Card, CardCategory, GameMode, SelectedCard, StorySession } from '../../types'

export interface PlayModeProps {
  session: StorySession
  mode?: GameMode
  title: string
  setTitle: (title: string) => void
  studentName: string
  setStudentName: (studentName: string) => void
  notes: string
  setNotes: (notes: string) => void
  sortedSelectedCards: SelectedCard[]
  selectedCardsByCategory: Record<CardCategory, SelectedCard[]>
  drawCard: (category: CardCategory) => void
  removeCard: (cardId: string) => void
  focusCard: (card: Card) => void
  reshuffle: () => Promise<void>
  openDice: () => void
}
