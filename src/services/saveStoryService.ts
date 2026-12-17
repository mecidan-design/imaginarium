import type {
  SaveStoryResult,
  StorySession,
  StorySessionRepository,
  TeacherSettingsRepository,
} from "../types";

export interface StoryEmailGatewayInput {
  session: StorySession;
  teacherEmail: string;
  storyText: string;
}

export interface StoryEmailGatewayResult {
  docxGenerated: boolean;
  emailStatus: "sent" | "skipped" | "failed";
  message: string;
}

export interface StoryEmailGateway {
  isConfigured(): boolean;
  sendStory(input: StoryEmailGatewayInput): Promise<StoryEmailGatewayResult>;
}

export class NoopStoryEmailGateway implements StoryEmailGateway {
  isConfigured(): boolean {
    return false;
  }

  async sendStory(): Promise<StoryEmailGatewayResult> {
    return {
      docxGenerated: false,
      emailStatus: "skipped",
      message: "Story saved locally. Email sending is not configured yet.",
    };
  }
}

export class HttpStoryEmailGateway implements StoryEmailGateway {
  constructor(private readonly endpoint: string) {}

  isConfigured(): boolean {
    return this.endpoint.trim().length > 0;
  }

  async sendStory(input: StoryEmailGatewayInput): Promise<StoryEmailGatewayResult> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        docxGenerated: Boolean(result.docxGenerated),
        emailStatus: "failed",
        message: result.message || "Story saved locally, but email sending failed.",
      };
    }

    return {
      docxGenerated: Boolean(result.docxGenerated),
      emailStatus: result.emailStatus ?? "skipped",
      message: result.message ?? "Story saved locally.",
    };
  }
}

export function createDefaultStoryEmailGateway(): StoryEmailGateway {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const endpoint = env?.VITE_SAVE_STORY_EMAIL_ENDPOINT?.trim();

  return endpoint ? new HttpStoryEmailGateway(endpoint) : new NoopStoryEmailGateway();
}

export class SaveStoryService {
  constructor(
    private readonly sessionRepository: StorySessionRepository,
    private readonly teacherSettingsRepository: TeacherSettingsRepository,
    private readonly emailGateway: StoryEmailGateway = new NoopStoryEmailGateway()
  ) {}

  async saveStory(session: StorySession, storyText: string): Promise<SaveStoryResult> {
    const updatedSession: StorySession = {
      ...session,
      notes: storyText,
      storyText,
      updatedAt: new Date().toISOString(),
    };

    await this.sessionRepository.save(updatedSession);

    const settings = await this.teacherSettingsRepository.get();

    if (!settings.teacherEmail) {
      return {
        session: updatedSession,
        localSaved: true,
        docxGenerated: false,
        emailStatus: "skipped",
        message: "Story saved locally. Add a teacher email in Teacher Mode to enable automatic email.",
      };
    }

    if (!settings.saveStoryEmailEnabled) {
      return {
        session: updatedSession,
        localSaved: true,
        docxGenerated: false,
        emailStatus: "skipped",
        message: "Story saved locally. Automatic email is turned off in Teacher Mode.",
      };
    }

    if (!this.emailGateway.isConfigured()) {
      return {
        session: updatedSession,
        localSaved: true,
        docxGenerated: false,
        emailStatus: "skipped",
        message: "Story saved locally. Email sending is not configured yet.",
      };
    }

    try {
      const emailResult = await this.emailGateway.sendStory({
        session: updatedSession,
        teacherEmail: settings.teacherEmail,
        storyText,
      });

      return {
        session: updatedSession,
        localSaved: true,
        ...emailResult,
      };
    } catch {
      return {
        session: updatedSession,
        localSaved: true,
        docxGenerated: false,
        emailStatus: "failed",
        message: "Story saved locally, but the email service could not be reached.",
      };
    }
  }
}
