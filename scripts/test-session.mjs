#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const REQUIRED_BY_MODE = {
  solo: ["starters", "characters", "objects", "states"],
  pass_along: ["starters", "characters", "objects", "phrases"],
  echo: ["characters", "objects", "phrases"],
  reverse_ending: ["plot_twists", "characters", "objects", "states"],
  free: ["characters", "objects"],
  drawing: ["characters", "objects", "states"],
  acting: ["characters", "objects", "phrases", "states"],
};

function pickOne(items) {
  if (items.length === 0) {
    throw new Error("This category has no cards.");
  }

  return items[Math.floor(Math.random() * items.length)];
}

function createSession(cards, modeId) {
  const requiredCategories = REQUIRED_BY_MODE[modeId];

  if (!requiredCategories) {
    throw new Error(`Unknown mode: ${modeId}`);
  }

  const selectedCards = requiredCategories.map((category) => {
    const options = cards.filter((card) => card.category === category);
    return {
      category,
      card: pickOne(options),
    };
  });

  return {
    id: `session-test-${Date.now()}`,
    modeId,
    title: "Untitled Imaginarium Story",
    selectedCards,
    constraints: [
      "Every story needs a title.",
      "Use the selected cards to create a short A2-friendly story.",
      "Avoid simplistic endings like 'the main character dies'.",
    ],
    createdAt: new Date().toISOString(),
  };
}

async function main() {
  const cardsPath = path.join(projectRoot, "data", "cards.json");
  const cards = JSON.parse(await fs.readFile(cardsPath, "utf8"));
  const modeId = process.argv[2] || "solo";
  const session = createSession(cards, modeId);

  console.log("Game session test");
  console.log("-----------------");
  console.log(`Mode: ${session.modeId}`);
  console.log(`Title: ${session.title}`);
  console.log(`Selected cards: ${session.selectedCards.length}`);
  console.log("");

  for (const selected of session.selectedCards) {
    console.log(`${selected.category}: ${selected.card.id}`);
  }

  if (!session.title.trim()) {
    throw new Error("The session has no title.");
  }

  if (session.selectedCards.length === 0) {
    throw new Error("The session did not select any cards.");
  }

  console.log("");
  console.log("Game session test passed.");
}

main().catch((error) => {
  console.error("");
  console.error("Game session test failed.");
  console.error(error.message);
  process.exitCode = 1;
});
