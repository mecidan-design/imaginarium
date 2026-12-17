import type { TeacherSettings, TeacherSettingsRepository } from "../types";

export const TEACHER_SETTINGS_STORAGE_KEY = "imaginarium.teacherSettings";

export function createDefaultTeacherSettings(): TeacherSettings {
  return {
    teacherEmail: "",
    saveStoryEmailEnabled: true,
    updatedAt: new Date().toISOString(),
  };
}

type BrowserStorage = Pick<Storage, "getItem" | "setItem">;

export class BrowserLocalStorageTeacherSettingsRepository implements TeacherSettingsRepository {
  constructor(
    private readonly storage: BrowserStorage = window.localStorage,
    private readonly storageKey = TEACHER_SETTINGS_STORAGE_KEY
  ) {}

  async get(): Promise<TeacherSettings> {
    const raw = this.storage.getItem(this.storageKey);

    if (!raw) {
      return createDefaultTeacherSettings();
    }

    try {
      return {
        ...createDefaultTeacherSettings(),
        ...JSON.parse(raw),
      };
    } catch {
      return createDefaultTeacherSettings();
    }
  }

  async save(settings: TeacherSettings): Promise<void> {
    const updated: TeacherSettings = {
      ...settings,
      teacherEmail: settings.teacherEmail.trim(),
      updatedAt: new Date().toISOString(),
    };

    this.storage.setItem(this.storageKey, JSON.stringify(updated, null, 2));
  }
}
