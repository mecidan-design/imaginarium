import { GAME_MODES, getGameMode } from "../config/gameModes";
import { DEFAULT_GAME_RULES } from "../config/rules";
import { pickOne, createSeededRandom } from "../core/random";
import type { Card, CardCategory, CreateSessionInput, GameMode, SelectedCard, StorySession } from "../types";
import { buildStoryConstraints } from "./constraints";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeUntitledStoryName(): string {
  return "Untitled Imaginarium Story";
}

function makeUnknownStudentName(): string {
  return "";
}

function selectCardsForMode(input: CreateSessionInput, mode: GameMode): SelectedCard[] {
  const random = input.seed === undefined ? Math.random : createSeededRandom(input.seed);
  const categories = input.includeOptionalCategories
    ? [...mode.requiredCategories, ...mode.optionalCategories]
    : mode.requiredCategories;

  return categories.map((category: CardCategory) => {
    const availableCards = input.cards.filter((card: Card) => card.category === category);

    if (availableCards.length === 0) {
      throw new Error(`No cards found for category: ${category}`);
    }

    return {
      category,
      card: pickOne(availableCards, random),
    };
  });
}

export function createStorySession(input: CreateSessionInput): StorySession {
  const mode = getGameMode(input.modeId);
  const selectedCards = selectCardsForMode(input, mode);
  const now = new Date().toISOString();

  return {
    id: makeId("session"),
    modeId: mode.id,
    title: input.title?.trim() || makeUntitledStoryName(),
    studentName: input.studentName?.trim() || makeUnknownStudentName(),
    selectedCards,
    rules: DEFAULT_GAME_RULES,
    constraints: buildStoryConstraints(selectedCards),
    createdAt: now,
    updatedAt: now,
    notes: "",
  };
}

export function listAvailableModes(): GameMode[] {
  return GAME_MODES;
}

export function explainMode(modeId: string): GameMode {
  return getGameMode(modeId);
}
