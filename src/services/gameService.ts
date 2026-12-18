import { createStorySession, listAvailableModes } from "../engine/gameEngine";
import type {
  Card,
  CefrLevel,
  CreateSessionInput,
  GameMode,
  GameModeId,
  StorySession,
  StorySessionRepository,
} from "../types";

export class GameService {
  constructor(
    private readonly cards: Card[],
    private readonly repository: StorySessionRepository
  ) {}

  listModes(): GameMode[] {
    return listAvailableModes();
  }

  listCards(): Card[] {
    return this.cards;
  }

  async startSession(
    modeId: GameModeId,
    title?: string,
    studentName?: string,
    seed?: number,
    cefrLevel: CefrLevel = "A2"
  ): Promise<StorySession> {
    const input: CreateSessionInput = {
      modeId,
      cards: this.cards,
      title,
      studentName,
      cefrLevel,
      seed,
      includeOptionalCategories: false,
    };

    const session = createStorySession(input);
    await this.repository.save(session);
    return session;
  }

  async listSavedSessions(): Promise<StorySession[]> {
    return this.repository.list();
  }
}
