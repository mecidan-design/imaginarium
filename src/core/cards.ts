import type { Card, CardCategory } from "../types";

export function groupCardsByCategory(cards: Card[]): Record<CardCategory, Card[]> {
  return {
    characters: cards.filter((card) => card.category === "characters"),
    objects: cards.filter((card) => card.category === "objects"),
    phrases: cards.filter((card) => card.category === "phrases"),
    plot_twists: cards.filter((card) => card.category === "plot_twists"),
    states: cards.filter((card) => card.category === "states"),
    starters: cards.filter((card) => card.category === "starters"),
  };
}

export function getCardsForCategory(cards: Card[], category: CardCategory): Card[] {
  return cards.filter((card) => card.category === category);
}

export function validateCards(cards: Card[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (const card of cards) {
    if (seenIds.has(card.id)) {
      errors.push(`Duplicate card id: ${card.id}`);
    }

    seenIds.add(card.id);

    if (!card.image || !card.image.startsWith("/assets/cards/")) {
      errors.push(`${card.id} has an image path that does not look app-ready.`);
    }

    if (card.category === "phrases" && card.text === "") {
      errors.push(`${card.id} is a phrase card with empty text.`);
    }
  }

  return errors;
}
