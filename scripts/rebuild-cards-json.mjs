#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const CATEGORIES = [
  { category: "characters", folder: "characters", prefix: "character" },
  { category: "objects", folder: "objects", prefix: "object" },
  { category: "phrases", folder: "phrases", prefix: "phrase" },
  { category: "plot_twists", folder: "plot_twists", prefix: "twist" },
  { category: "states", folder: "states", prefix: "state" },
  { category: "starters", folder: "starters", prefix: "starter" },
];

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function sortNaturally(files) {
  return files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function cardId(prefix, index) {
  return `${prefix}-${String(index).padStart(3, "0")}`;
}

async function rebuildCardsJson() {
  const cards = [];
  const errors = [];

  for (const item of CATEGORIES) {
    const folderPath = path.join(projectRoot, "public", "assets", "cards", item.folder);

    if (!(await pathExists(folderPath))) {
      errors.push(`Missing asset folder: ${folderPath}`);
      continue;
    }

    const fileNames = sortNaturally(
      (await fs.readdir(folderPath)).filter((fileName) =>
        IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase())
      )
    );

    fileNames.forEach((fileName, index) => {
      cards.push({
        id: cardId(item.prefix, index + 1),
        category: item.category,
        text: null,
        image: `/assets/cards/${item.folder}/${fileName}`,
        tags: [],
        a2Level: true,
        voice: null,
        wildcard: false,
        notes: "",
      });
    });
  }

  if (errors.length > 0) {
    console.error("Could not rebuild cards.json:");
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
    return;
  }

  const dataFolder = path.join(projectRoot, "data");
  await fs.mkdir(dataFolder, { recursive: true });
  await fs.writeFile(path.join(dataFolder, "cards.json"), `${JSON.stringify(cards, null, 2)}\n`, "utf8");

  console.log(`Rebuilt data/cards.json with ${cards.length} cards.`);
}

rebuildCardsJson().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
