import type { TeacherSettings, TeacherSettingsRepository } from "../types";

export const TEACHER_SETTINGS_STORAGE_KEY = "imaginarium.teacherSettings";

const DEFAULT_AI_WORKER_URL =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_AI_WORKER_URL?.trim() || "https://imaginarium-ai-spark.meci-dan.workers.dev";

const DEFAULT_GOOGLE_CLIENT_ID =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_GOOGLE_CLIENT_ID?.trim() ||
  "1028322426405-73bkvju73jr3840ar793bu8cp3jtmd2u.apps.googleusercontent.com";

export function createDefaultTeacherSettings(): TeacherSettings {
  return {
    teacherEmail: "",
    saveStoryEmailEnabled: true,
    googleClientId: DEFAULT_GOOGLE_CLIENT_ID,
    aiWorkerUrl: DEFAULT_AI_WORKER_URL,
    defaultCefrLevel: "A2",
    soundEnabled: true,
    updatedAt: new Date().toISOString(),
  };
}

export class BrowserLocalStorageTeacherSettingsRepository
  implements TeacherSettingsRepository
{
  async get(): Promise<TeacherSettings> {
    const defaults = createDefaultTeacherSettings();
    try {
      const raw = localStorage.getItem(TEACHER_SETTINGS_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<TeacherSettings>;
      return {
        ...defaults,
        ...parsed,
        googleClientId: parsed.googleClientId || defaults.googleClientId,
        aiWorkerUrl: parsed.aiWorkerUrl || defaults.aiWorkerUrl,
      };
    } catch {
      return defaults;
    }
  }

  async save(settings: TeacherSettings): Promise<void> {
    localStorage.setItem(
      TEACHER_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        ...settings,
        updatedAt: new Date().toISOString(),
      })
    );
  }
}
