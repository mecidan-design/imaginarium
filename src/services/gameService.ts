import { createStorySession, listAvailableModes } from "../engine/gameEngine";
import type { Card, CreateSessionInput, GameMode, GameModeId, StorySession, StorySessionRepository } from "../types";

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

  async startSession(modeId: GameModeId, title?: string, studentName?: string, seed?: number): Promise<StorySession> {
    const input: CreateSessionInput = {
      modeId,
      cards: this.cards,
      title,
      studentName,
      seed,
      includeOptionalCategories: true,
    };

    const session = createStorySession(input);
    await this.repository.save(session);
    return session;
  }

  async listSavedSessions(): Promise<StorySession[]> {
    return this.repository.list();
  }
}
