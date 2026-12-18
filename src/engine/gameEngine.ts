import { GAME_MODES, getGameMode } from "../config/gameModes";
import { DEFAULT_GAME_RULES } from "../config/rules";
import { pickOne, createSeededRandom } from "../core/random";
import type {
  Card,
  CardCategory,
  CreateSessionInput,
  GameMode,
  SelectedCard,
  StorySession,
} from "../types";
import { buildStoryConstraints } from "./constraints";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeCardKey(card: Card): string {
  return `${card.category}::${(card.text ?? card.id).trim().toLowerCase()}`;
}

function selectCardsForMode(input: CreateSessionInput, mode: GameMode): SelectedCard[] {
  const random = input.seed === undefined ? Math.random : createSeededRandom(input.seed);
  const categories = input.includeOptionalCategories
    ? [...mode.requiredCategories, ...mode.optionalCategories]
    : mode.requiredCategories;

  const usedIds = new Set<string>();
  const usedKeys = new Set<string>();
  const now = new Date().toISOString();

  return categories.map((category: CardCategory) => {
    const pool = input.cards.filter((card: Card) => card.category === category);
    if (pool.length === 0) {
      throw new Error(`No cards found for category: ${category}`);
    }

    const fresh = pool.filter(
      (card) => !usedIds.has(card.id) && !usedKeys.has(normalizeCardKey(card))
    );
    const source = fresh.length > 0 ? fresh : pool;
    const picked = pickOne(source, random);
    usedIds.add(picked.id);
    usedKeys.add(normalizeCardKey(picked));

    return {
      category,
      card: picked,
      addedAt: now,
      wordCountAtDraw: 0,
    };
  });
}

export function createStorySession(input: CreateSessionInput): StorySession {
  const mode = getGameMode(input.modeId);
  const selectedCards = selectCardsForMode(input, mode);
  const now = new Date().toISOString();
  const cefrLevel = input.cefrLevel ?? "A2";

  return {
    id: makeId("session"),
    modeId: mode.id,
    title: input.title?.trim() || "",
    studentName: input.studentName?.trim() || "",
    cefrLevel,
    selectedCards,
    heldCard: null,
    usedHold: false,
    usedSwap: false,
    diceHistory: [],
    genres: [],
    beats: [],
    rules: {
      ...DEFAULT_GAME_RULES,
      learnerLevel: cefrLevel,
    },
    constraints: buildStoryConstraints(selectedCards),
    createdAt: now,
    updatedAt: now,
    notes: "",
  };
}

export function drawRandomCardFromDeck(
  allCards: Card[],
  category: CardCategory,
  existingCards: SelectedCard[],
  wordCountAtDraw = 0
): SelectedCard | null {
  const pool = allCards.filter((card) => card.category === category);
  if (pool.length === 0) return null;

  const usedIds = new Set(existingCards.map((sc) => sc.card.id));
  const usedKeys = new Set(existingCards.map((sc) => normalizeCardKey(sc.card)));
  const fresh = pool.filter(
    (card) => !usedIds.has(card.id) && !usedKeys.has(normalizeCardKey(card))
  );
  const source = fresh.length > 0 ? fresh : pool;
  const picked = source[Math.floor(Math.random() * source.length)];

  return {
    category,
    card: picked,
    addedAt: new Date().toISOString(),
    wordCountAtDraw,
  };
}

export function listAvailableModes(): GameMode[] {
  return GAME_MODES;
}

export function explainMode(modeId: string): GameMode {
  return getGameMode(modeId);
}
