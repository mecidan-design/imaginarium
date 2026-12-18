export type CardCategory =
  | "characters"
  | "objects"
  | "phrases"
  | "plot_twists"
  | "states"
  | "starters";

export type CardVoice = "first_person" | "second_person" | "third_person" | null;

export type CefrLevel = "A1" | "A2" | "B1" | "B2";

export type GameModeId =
  | "solo"
  | "pass_along"
  | "echo"
  | "reverse_ending"
  | "free"
  | "drawing"
  | "acting";

export type DiceFaceId =
  | "characters"
  | "objects"
  | "phrases"
  | "plot_twists"
  | "states"
  | "the_end";

export type StoryGenreId =
  | "scary"
  | "funny"
  | "adventure"
  | "sci_fi"
  | "fantasy"
  | "mystery"
  | "friendship"
  | "animals"
  | "everyday";

export interface Card {
  id: string;
  category: CardCategory;
  text: string | null;
  image: string;
  tags: string[];
  a2Level: boolean;
  voice: CardVoice;
  wildcard: boolean;
  notes: string;
  promptHint?: string;
}

export interface GameMode {
  id: GameModeId;
  name: string;
  shortDescription: string;
  classroomUse: string;
  requiredCategories: CardCategory[];
  optionalCategories: CardCategory[];
  minimumPlayers: number;
  supportsGroups: boolean;
  defaultRoundMinutes: number;
  instructions: string[];
}

export interface GameRules {
  projectName: string;
  learnerLevel: CefrLevel;
  ageRange: string;
  everyStoryNeedsTitle: boolean;
  starterVoiceMustBeKept: boolean;
  phrasesMustBeExact: boolean;
  charactersAreFlexiblePrompts: boolean;
  objectsShouldMatter: boolean;
  statesShouldBeShownOrExplained: boolean;
  plotTwistsCanChangeDirection: boolean;
  blankCardsAreWildcards: boolean;
  avoidSimplisticDeathEndings: boolean;
  teacherNotes: string[];
}

export interface SelectedCard {
  category: CardCategory;
  card: Card;
  addedAt?: string;
  wordCountAtDraw?: number;
  customWildText?: string;
}

export interface StoryBeat {
  id: string;
  author?: string;
  cardId?: string;
  label?: string;
  text: string;
  createdAt: string;
}

export type EvaluationCategoryId =
  | "card_mastery"
  | "story_sense"
  | "grammar_accuracy"
  | "vocabulary_spark"
  | "imagination_twists"
  | "show_dont_tell"
  | "voice_style";

export interface CategoryEvaluation {
  id: EvaluationCategoryId;
  label: string;
  medalName: string;
  medalEmoji: string;
  stars: 1 | 2 | 3 | 4 | 5;
  earnedMedal: boolean;
  summary: string;
  tip: string;
}

export interface CardUsageCheck {
  cardId: string;
  category: CardCategory;
  label: string;
  detected: boolean;
  exactMatch?: boolean;
  note: string;
}

export interface GrammarIssue {
  excerpt: string;
  suggestion: string;
  explanation: string;
  kind: "grammar" | "mechanics" | "style" | "sense";
}

export interface StoryEvaluation {
  level: CefrLevel;
  overallStars: number;
  totalMedals: number;
  categories: CategoryEvaluation[];
  cardChecks: CardUsageCheck[];
  grammarIssues: GrammarIssue[];
  wordCount: number;
  sentenceCount: number;
  uniqueWordRatio: number;
  newWordsSinceLastCard: number;
  senseSummary: string;
  encouragement: string;
  nextSparks: string[];
  source: "local" | "ai";
  evaluatedAt: string;
}

export interface StorySession {
  id: string;
  modeId: GameModeId;
  title: string;
  studentName: string;
  cefrLevel?: CefrLevel;
  selectedCards: SelectedCard[];
  heldCard?: SelectedCard | null;
  usedHold?: boolean;
  usedSwap?: boolean;
  diceHistory?: DiceFaceId[];
  genres?: StoryGenreId[];
  beats?: StoryBeat[];
  drawingDataUrl?: string;
  rules: GameRules;
  constraints: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  notes: string;
  storyText?: string;
  evaluation?: StoryEvaluation;
}

export interface CreateSessionInput {
  modeId: GameModeId;
  cards: Card[];
  title?: string;
  studentName?: string;
  cefrLevel?: CefrLevel;
  seed?: number;
  includeOptionalCategories?: boolean;
}

export interface StorySessionRepository {
  list(): Promise<StorySession[]>;
  get(id: string): Promise<StorySession | null>;
  save(session: StorySession): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface TeacherSettings {
  teacherEmail: string;
  saveStoryEmailEnabled: boolean;
  googleClientId?: string;
  aiWorkerUrl?: string;
  defaultCefrLevel?: CefrLevel;
  soundEnabled?: boolean;
  updatedAt: string;
}

export interface TeacherSettingsRepository {
  get(): Promise<TeacherSettings>;
  save(settings: TeacherSettings): Promise<void>;
}

export type SaveStoryEmailStatus = "sent" | "skipped" | "failed";

export interface SaveStoryResult {
  session: StorySession;
  localSaved: boolean;
  docxGenerated: boolean;
  emailStatus: SaveStoryEmailStatus;
  message: string;
}
