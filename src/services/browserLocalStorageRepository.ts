import type { StorySession, StorySessionRepository } from "../types";

const DEFAULT_STORAGE_KEY = "imaginarium.storySessions";

type BrowserStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export class BrowserLocalStorageSessionRepository implements StorySessionRepository {
  private readonly storage: BrowserStorage;
  private readonly storageKey: string;

  constructor(storage: BrowserStorage = window.localStorage, storageKey = DEFAULT_STORAGE_KEY) {
    this.storage = storage;
    this.storageKey = storageKey;
  }

  async list(): Promise<StorySession[]> {
    const raw = this.storage.getItem(this.storageKey);
    return raw ? JSON.parse(raw) : [];
  }

  async get(id: string): Promise<StorySession | null> {
    const sessions = await this.list();
    return sessions.find((session) => session.id === id) ?? null;
  }

  async save(session: StorySession): Promise<void> {
    const sessions = await this.list();
    const withoutCurrent = sessions.filter((item) => item.id !== session.id);
    const updatedSession = { ...session, updatedAt: new Date().toISOString() };
    this.storage.setItem(this.storageKey, JSON.stringify([...withoutCurrent, updatedSession], null, 2));
  }

  async remove(id: string): Promise<void> {
    const sessions = await this.list();
    this.storage.setItem(
      this.storageKey,
      JSON.stringify(sessions.filter((session) => session.id !== id), null, 2)
    );
  }

  async clear(): Promise<void> {
    this.storage.removeItem(this.storageKey);
  }
}
