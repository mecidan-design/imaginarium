#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function pickOne(items) {
  if (items.length === 0) {
    throw new Error("This category has no cards.");
  }

  return items[Math.floor(Math.random() * items.length)];
}

async function main() {
  const cardsPath = path.join(projectRoot, "data", "cards.json");
  const cards = JSON.parse(await fs.readFile(cardsPath, "utf8"));
  const categories = ["characters", "objects", "phrases", "plot_twists", "states", "starters"];

  console.log("Shuffle test");
  console.log("------------");
  console.log("This test picks random cards from each category.");
  console.log("");

  for (const category of categories) {
    const categoryCards = cards.filter((card) => card.category === category);
    const picked = pickOne(categoryCards);

    console.log(`${category}: picked ${picked.id}`);

    if (picked.category !== category) {
      throw new Error(`Picked the wrong category. Expected ${category}, got ${picked.category}.`);
    }
  }

  console.log("");
  console.log("Shuffle test passed.");
}

main().catch((error) => {
  console.error("");
  console.error("Shuffle test failed.");
  console.error(error.message);
  process.exitCode = 1;
});
