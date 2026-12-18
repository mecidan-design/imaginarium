import type {
  Card,
  CardCategory,
  CardUsageCheck,
  CefrLevel,
  DiceFaceId,
  GameMode,
  SelectedCard,
  StoryGenreId,
  StorySession,
} from '../../types'

export interface PlayModeProps {
  session: StorySession
  mode: GameMode | undefined
  cefrLevel: CefrLevel
  notes: string
  setNotes: (notes: string) => void
  cardChecks: CardUsageCheck[]
  wordCount: number
  newWordsSinceLastCard: number
  drawCard: (category: CardCategory) => SelectedCard | null
  removeCard: (cardId: string) => void
  swapCard: (cardId: string) => void
  holdCard: (selected: SelectedCard) => void
  releaseHeldCard: () => void
  recordDiceRoll: (faceId: DiceFaceId) => void
  toggleGenre: (genreId: StoryGenreId) => void
  setDrawingDataUrl: (dataUrl: string) => void
  focusCard: (card: Card) => void
  reshuffle: () => Promise<void>
  onFinishStory: () => void
}
