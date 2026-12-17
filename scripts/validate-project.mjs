#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const VALID_CATEGORIES = new Set([
  "characters",
  "objects",
  "phrases",
  "plot_twists",
  "states",
  "starters",
]);

async function readJson(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  const raw = await fs.readFile(fullPath, "utf8");
  return JSON.parse(raw);
}

async function pathExists(relativePath) {
  try {
    await fs.access(path.join(projectRoot, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function validate() {
  const errors = [];
  const cards = await readJson("data/cards.json");
  const modes = await readJson("data/modes.json");
  const rules = await readJson("data/rules.json");
  const ids = new Set();

  if (!Array.isArray(cards)) {
    errors.push("data/cards.json must contain a list of cards.");
  }

  if (!Array.isArray(modes)) {
    errors.push("data/modes.json must contain a list of modes.");
  }

  if (!rules.projectName) {
    errors.push("data/rules.json is missing projectName.");
  }

  for (const card of cards) {
    if (ids.has(card.id)) {
      errors.push(`Duplicate card id: ${card.id}`);
    }

    ids.add(card.id);

    if (!VALID_CATEGORIES.has(card.category)) {
      errors.push(`${card.id} has an invalid category: ${card.category}`);
    }

    if (card.text !== null && typeof card.text !== "string") {
      errors.push(`${card.id} text must be null or a string.`);
    }

    if (!card.image || !card.image.startsWith("/assets/cards/")) {
      errors.push(`${card.id} image path must start with /assets/cards/.`);
      continue;
    }

    const imageRelativePath = path.join("public", card.image.replace(/^\//, ""));
    if (!(await pathExists(imageRelativePath))) {
      errors.push(`${card.id} image file does not exist: ${imageRelativePath}`);
    }
  }

  if (errors.length > 0) {
    console.error("Project validation found problems:");
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  console.log(`Validation passed: ${cards.length} cards, ${modes.length} modes.`);
}

validate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
