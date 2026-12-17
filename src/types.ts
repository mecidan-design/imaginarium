export type CardCategory =
  | "characters"
  | "objects"
  | "phrases"
  | "plot_twists"
  | "states"
  | "starters";

export type CardVoice = "first_person" | "second_person" | "third_person" | null;

export type GameModeId =
  | "solo"
  | "pass_along"
  | "echo"
  | "reverse_ending"
  | "free"
  | "drawing"
  | "acting";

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
  learnerLevel: "A2";
  ageRange: "9-12";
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
}

export interface StorySession {
  id: string;
  modeId: GameModeId;
  title: string;
  studentName: string;
  selectedCards: SelectedCard[];
  rules: GameRules;
  constraints: string[];
  createdAt: string;
  updatedAt: string;
  notes: string;
  storyText?: string;
}

export interface CreateSessionInput {
  modeId: GameModeId;
  cards: Card[];
  title?: string;
  studentName?: string;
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
