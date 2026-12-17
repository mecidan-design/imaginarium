import type { CardCategory } from "../types";

export interface CategoryDefinition {
  key: CardCategory;
  label: string;
  sourceFolder: string;
  assetFolder: string;
  filePrefix: string;
  beginnerMeaning: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    key: "characters",
    label: "Characters",
    sourceFolder: "Characters",
    assetFolder: "characters",
    filePrefix: "character",
    beginnerMeaning: "Who or what the story is about.",
  },
  {
    key: "objects",
    label: "Objects",
    sourceFolder: "Objects",
    assetFolder: "objects",
    filePrefix: "object",
    beginnerMeaning: "A thing that should matter in the story.",
  },
  {
    key: "phrases",
    label: "Phrases",
    sourceFolder: "Phrases",
    assetFolder: "phrases",
    filePrefix: "phrase",
    beginnerMeaning: "Words that must be used exactly as written.",
  },
  {
    key: "plot_twists",
    label: "Plot Twists",
    sourceFolder: "Plot Twists",
    assetFolder: "plot_twists",
    filePrefix: "twist",
    beginnerMeaning: "A surprise that changes the story direction.",
  },
  {
    key: "states",
    label: "States",
    sourceFolder: "States",
    assetFolder: "states",
    filePrefix: "state",
    beginnerMeaning: "A feeling, condition, or situation to show or explain.",
  },
  {
    key: "starters",
    label: "Starters",
    sourceFolder: "Starters",
    assetFolder: "starters",
    filePrefix: "starter",
    beginnerMeaning: "The first idea or opening voice for the story.",
  },
];

export function getCategoryDefinition(category: CardCategory): CategoryDefinition {
  const definition = CATEGORIES.find((item) => item.key === category);

  if (!definition) {
    throw new Error(`Unknown category: ${category}`);
  }

  return definition;
}
