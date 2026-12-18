import type { CardCategory, CefrLevel, DiceFaceId, StoryGenreId } from '../types'

export interface DeckTheme {
  category: CardCategory
  label: string
  pluralLabel: string
  dieCode: string
  dieSubCode: string
  emoji: string
  // Authentic colors sampled directly from the 299 card artworks
  frame: string
  ink: string
  surface: string
  surfaceDeep: string
  glow: string
  badgeBg: string
  badgeBorder: string
  badgeText: string
  ruleSummary: string
}

export const DECK_THEMES: Record<CardCategory, DeckTheme> = {
  starters: {
    category: 'starters',
    label: 'Starter',
    pluralLabel: 'Starters',
    dieCode: 'ST',
    dieSubCode: 'OPEN',
    emoji: '🌅',
    frame: '#D9814C',
    ink: '#8C431C',
    surface: '#FDE9D5',
    surfaceDeep: '#F5CCA8',
    glow: 'rgba(217, 129, 76, 0.35)',
    badgeBg: '#FDE9D5',
    badgeBorder: '#E4A374',
    badgeText: '#8C431C',
    ruleSummary: 'Opens the story. If written in first person (I/my), keep the same voice!',
  },
  characters: {
    category: 'characters',
    label: 'Character',
    pluralLabel: 'Characters',
    dieCode: 'P',
    dieSubCode: 'CH',
    emoji: '🐾',
    frame: '#8FA373',
    ink: '#3F522B',
    surface: '#EEF3E4',
    surfaceDeep: '#D4E0BF',
    glow: 'rgba(143, 163, 115, 0.35)',
    badgeBg: '#EEF3E4',
    badgeBorder: '#B1C494',
    badgeText: '#3F522B',
    ruleSummary: 'Flexible prompt—twist it into a robot, dragon, or pet to fit your tale.',
  },
  objects: {
    category: 'objects',
    label: 'Object',
    pluralLabel: 'Objects',
    dieCode: 'O',
    dieSubCode: 'OB',
    emoji: '🗝️',
    frame: '#E0AE42',
    ink: '#7D580C',
    surface: '#FDF4DC',
    surfaceDeep: '#F5DF9F',
    glow: 'rgba(224, 174, 66, 0.35)',
    badgeBg: '#FDF4DC',
    badgeBorder: '#E8C56E',
    badgeText: '#7D580C',
    ruleSummary: 'Must matter in the story—or even transform into something unexpected!',
  },
  phrases: {
    category: 'phrases',
    label: 'Phrase',
    pluralLabel: 'Phrases',
    dieCode: 'F',
    dieSubCode: 'PH',
    emoji: '💬',
    frame: '#9279B4',
    ink: '#4C366B',
    surface: '#EFEAF6',
    surfaceDeep: '#D8CBEB',
    glow: 'rgba(146, 121, 180, 0.35)',
    badgeBg: '#EFEAF6',
    badgeBorder: '#B8A4D4',
    badgeText: '#4C366B',
    ruleSummary: 'Use these exact words—spoken, whispered, thought, or remembered!',
  },
  states: {
    category: 'states',
    label: 'Feeling / State',
    pluralLabel: 'Feelings & States',
    dieCode: 'E',
    dieSubCode: 'F/S',
    emoji: '✨',
    frame: '#C78A32',
    ink: '#75480E',
    surface: '#FBF0D9',
    surfaceDeep: '#F0D39C',
    glow: 'rgba(199, 138, 50, 0.35)',
    badgeBg: '#FBF0D9',
    badgeBorder: '#DFB165',
    badgeText: '#75480E',
    ruleSummary: "Don't just name the feeling—explain why or show it through action!",
  },
  plot_twists: {
    category: 'plot_twists',
    label: 'Plot Twist',
    pluralLabel: 'Plot Twists',
    dieCode: 'G',
    dieSubCode: 'PT',
    emoji: '⚡',
    frame: '#667A8E',
    ink: '#2F4254',
    surface: '#EBF0F4',
    surfaceDeep: '#CDD9E3',
    glow: 'rgba(102, 122, 142, 0.35)',
    badgeBg: '#EBF0F4',
    badgeBorder: '#9BB0C2',
    badgeText: '#2F4254',
    ruleSummary: 'BAM! Flip the direction of the adventure when everything seemed fine.',
  },
}

export interface DieFaceDefinition {
  id: DiceFaceId
  label: string
  code: string
  subCode: string
  emoji: string
  bg: string
  border: string
  text: string
  accent: string
  isTheEnd?: boolean
  category?: CardCategory
  actingEvent: string
}

// Matches the real wooden Story Die in Rules/IMG_9120.jpg!
export const STORY_DIE_FACES: DieFaceDefinition[] = [
  {
    id: 'characters',
    label: 'Character',
    code: 'P',
    subCode: 'CH',
    emoji: '🐾',
    bg: '#EEF3E4',
    border: '#8FA373',
    text: '#3F522B',
    accent: '#8FA373',
    category: 'characters',
    actingEvent: 'The actor who rolled must transform into a brand-new Character!',
  },
  {
    id: 'plot_twists',
    label: 'Plot Twist',
    code: 'G',
    subCode: 'PT',
    emoji: '⚡',
    bg: '#EBF0F4',
    border: '#667A8E',
    text: '#2F4254',
    accent: '#667A8E',
    category: 'plot_twists',
    actingEvent: 'Plot Twist! Everything in the scene changes at once!',
  },
  {
    id: 'states',
    label: 'Feeling / State',
    code: 'E',
    subCode: 'F/S',
    emoji: '✨',
    bg: '#FBF0D9',
    border: '#C78A32',
    text: '#75480E',
    accent: '#C78A32',
    category: 'states',
    actingEvent: 'Emotional shift! Show this new Feeling/State with your voice and body!',
  },
  {
    id: 'phrases',
    label: 'Phrase',
    code: 'F',
    subCode: 'PH',
    emoji: '💬',
    bg: '#EFEAF6',
    border: '#9279B4',
    text: '#4C366B',
    accent: '#9279B4',
    category: 'phrases',
    actingEvent: 'New secret line! The actor who rolled must slip this Phrase in naturally!',
  },
  {
    id: 'objects',
    label: 'Object',
    code: 'O',
    subCode: 'OB',
    emoji: '🗝️',
    bg: '#FDF4DC',
    border: '#E0AE42',
    text: '#7D580C',
    accent: '#E0AE42',
    category: 'objects',
    actingEvent: 'A new Object suddenly appears on stage—someone must use it!',
  },
  {
    id: 'the_end',
    label: 'The End / Wild',
    code: '•',
    subCode: 'END',
    emoji: '🏁',
    bg: '#2D1E14',
    border: '#D9814C',
    text: '#FFF7EC',
    accent: '#D9814C',
    isTheEnd: true,
    actingEvent: 'FINALE! The 30-second countdown begins—bring the play to an unforgettable end!',
  },
]

export interface StoryGenreDefinition {
  id: StoryGenreId
  label: string
  emoji: string
  vibe: string
  color: string
}

// The 9 authentic story genres from Rules/IMG_9121.jpg
export const STORY_GENRES: StoryGenreDefinition[] = [
  { id: 'scary', label: 'Scary', emoji: '👻', vibe: 'Monsters, ghosts, spooky nights', color: '#4C366B' },
  { id: 'funny', label: 'Funny', emoji: '🤪', vibe: 'Silly situations, ridiculous heroes', color: '#D9814C' },
  { id: 'adventure', label: 'Adventure', emoji: '🧭', vibe: 'Pirates, journeys, hidden treasures', color: '#C78A32' },
  { id: 'sci_fi', label: 'Sci-Fi', emoji: '🚀', vibe: 'Spaceships, robots, distant planets', color: '#4F6B82' },
  { id: 'fantasy', label: 'Fantasy', emoji: '🐉', vibe: 'Magic, dragons, enchanted kingdoms', color: '#7D5AA6' },
  { id: 'mystery', label: 'Mystery', emoji: '🔎', vibe: 'Secrets, clues, surprise endings', color: '#3E5B6B' },
  { id: 'friendship', label: 'Friendship & Family', emoji: '🤝', vibe: 'Values, togetherness, bonds', color: '#6F8A54' },
  { id: 'animals', label: 'Animals', emoji: '🦊', vibe: 'Talking pets, wild jungles', color: '#947438' },
  { id: 'everyday', label: 'Everyday Life', emoji: '🎒', vibe: 'School, parties, ordinary days turned wild', color: '#A65B3E' },
]

export interface CefrLevelConfig {
  level: CefrLevel
  label: string
  tagline: string
  targetWords: number
  targetSentences: number
  minUniqueRatio: number
  minConnectors: number
  expectedAvgSentenceWords: number
}

export const CEFR_LEVELS: Record<CefrLevel, CefrLevelConfig> = {
  A1: {
    level: 'A1',
    label: 'A1 · Explorer',
    tagline: 'Short, clear sentences & essential everyday words',
    targetWords: 35,
    targetSentences: 4,
    minUniqueRatio: 0.45,
    minConnectors: 1,
    expectedAvgSentenceWords: 7,
  },
  A2: {
    level: 'A2',
    label: 'A2 · Adventurer',
    tagline: 'Connected events, simple past & expressive feelings',
    targetWords: 65,
    targetSentences: 6,
    minUniqueRatio: 0.5,
    minConnectors: 2,
    expectedAvgSentenceWords: 10,
  },
  B1: {
    level: 'B1',
    label: 'B1 · Chronicler',
    tagline: 'Cohesive storytelling, dialogue, causes & twists',
    targetWords: 110,
    targetSentences: 9,
    minUniqueRatio: 0.55,
    minConnectors: 4,
    expectedAvgSentenceWords: 13,
  },
  B2: {
    level: 'B2',
    label: 'B2 · Grand Author',
    tagline: 'Vivid imagery, rich vocabulary, nuanced voice & craft',
    targetWords: 165,
    targetSentences: 12,
    minUniqueRatio: 0.58,
    minConnectors: 6,
    expectedAvgSentenceWords: 15,
  },
}

export const CEFR_LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2']
