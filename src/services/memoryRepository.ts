import type { StorySession, StorySessionRepository } from "../types";

export class MemoryStorySessionRepository implements StorySessionRepository {
  private sessions = new Map<string, StorySession>();

  async list(): Promise<StorySession[]> {
    return [...this.sessions.values()];
  }

  async get(id: string): Promise<StorySession | null> {
    return this.sessions.get(id) ?? null;
  }

  async save(session: StorySession): Promise<void> {
    this.sessions.set(session.id, { ...session, updatedAt: new Date().toISOString() });
  }

  async remove(id: string): Promise<void> {
    this.sessions.delete(id);
  }
}
