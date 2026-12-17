#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const CATEGORIES = [
  {
    sourceFolder: "Characters",
    outputFolder: "characters",
    category: "characters",
    filePrefix: "character",
  },
  {
    sourceFolder: "Objects",
    outputFolder: "objects",
    category: "objects",
    filePrefix: "object",
  },
  {
    sourceFolder: "Phrases",
    outputFolder: "phrases",
    category: "phrases",
    filePrefix: "phrase",
  },
  {
    sourceFolder: "Plot Twists",
    outputFolder: "plot_twists",
    category: "plot_twists",
    filePrefix: "twist",
  },
  {
    sourceFolder: "States",
    outputFolder: "states",
    category: "states",
    filePrefix: "state",
  },
  {
    sourceFolder: "Starters",
    outputFolder: "starters",
    category: "starters",
    filePrefix: "starter",
  },
];

const DEFAULT_MODES = [
  {
    id: "quick_story",
    name: "Quick Story",
    description: "Pick one card from each category and make a short A2-friendly story.",
    categories: ["characters", "objects", "phrases", "plot_twists", "states", "starters"],
    enabled: true,
  },
  {
    id: "speaking_prompt",
    name: "Speaking Prompt",
    description: "Use the cards as classroom speaking prompts.",
    categories: ["characters", "objects", "states", "starters"],
    enabled: true,
  },
];

const DEFAULT_RULES = {
  projectName: "Mr TeacherDan's Imaginarium Machine",
  level: "A2",
  defaultCardCount: 6,
  allowWildcards: false,
  notes: "Starter rules. Edit this file later when the classroom game rules are clearer.",
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseArgs(argv) {
  const options = {
    baseDir: path.resolve(__dirname, ".."),
    dryRun: false,
    move: false,
    overwrite: false,
    skipDuplicates: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--base") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("Missing folder path after --base");
      }
      options.baseDir = path.resolve(value);
      i += 1;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--move") {
      options.move = true;
    } else if (arg === "--overwrite") {
      options.overwrite = true;
    } else if (arg === "--skip-duplicates") {
      options.skipDuplicates = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Mr TeacherDan's Imaginarium Machine card organizer

Usage:
  node scripts/organize-cards.mjs [options]

Options:
  --base "C:\\path\\to\\project"  Project folder. Defaults to the folder above this script.
  --dry-run                      Preview the changes without copying, moving, or writing files.
  --move                         Move source images instead of copying them.
  --overwrite                    Replace files that already exist in the output folders.
  --skip-duplicates              Copy only the first image when exact duplicate files are found.
  --help                         Show this help message.

Safe default:
  Without flags, this script copies images and does not overwrite existing files.
`);
}

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function ensureDir(dirPath, options, log) {
  if (options.dryRun) {
    log.push(`[dry-run] ensure folder: ${dirPath}`);
    return;
  }
  await fs.mkdir(dirPath, { recursive: true });
}

function normalizeExtension(ext) {
  const lower = ext.toLowerCase();
  return lower === ".jpeg" ? ".jpg" : lower;
}

function sortByName(files) {
  return [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

function toCardId(filePrefix, index) {
  return `${filePrefix}-${String(index).padStart(3, "0")}`;
}

function toMetadataCard({ id, category, image }) {
  return {
    id,
    category,
    text: null,
    image,
    tags: [],
    a2Level: true,
    voice: null,
    wildcard: false,
    notes: "",
  };
}

async function listImageFiles(folderPath) {
  const entries = await fs.readdir(folderPath, { withFileTypes: true });
  return sortByName(
    entries
      .filter((entry) => entry.isFile())
      .filter((entry) => IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
  );
}

async function hashFile(filePath) {
  const buffer = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

async function copyOrMoveFile(sourcePath, targetPath, options, log) {
  const exists = await pathExists(targetPath);
  if (exists && !options.overwrite) {
    log.push(`[existing] kept existing output file: ${targetPath}`);
    return "existing";
  }

  if (options.dryRun) {
    log.push(`[dry-run] ${options.move ? "move" : "copy"}: ${sourcePath} -> ${targetPath}`);
    return "planned";
  }

  await fs.copyFile(sourcePath, targetPath);

  if (options.move) {
    await fs.unlink(sourcePath);
    log.push(`moved: ${sourcePath} -> ${targetPath}`);
    return "moved";
  } else {
    log.push(`copied: ${sourcePath} -> ${targetPath}`);
    return "copied";
  }
}

async function writeJson(filePath, data, options, log) {
  const text = `${JSON.stringify(data, null, 2)}\n`;

  if (options.dryRun) {
    log.push(`[dry-run] write JSON: ${filePath}`);
    return;
  }

  await fs.writeFile(filePath, text, "utf8");
  log.push(`wrote JSON: ${filePath}`);
}

async function organizeCategory(categoryConfig, options, seenHashes, log) {
  const sourcePath = path.join(options.baseDir, categoryConfig.sourceFolder);
  const outputPath = path.join(
    options.baseDir,
    "public",
    "assets",
    "cards",
    categoryConfig.outputFolder
  );

  const summary = {
    category: categoryConfig.category,
    scanned: 0,
    copied: 0,
    moved: 0,
    duplicates: 0,
    existing: 0,
    skipped: 0,
    errors: [],
  };

  if (!(await pathExists(sourcePath))) {
    summary.errors.push(`Missing source folder: ${sourcePath}`);
    log.push(`[error] Missing source folder: ${sourcePath}`);
    return { summary, cards: [] };
  }

  await ensureDir(outputPath, options, log);

  let imageFiles = [];
  try {
    imageFiles = await listImageFiles(sourcePath);
  } catch (error) {
    summary.errors.push(`Could not scan ${sourcePath}: ${error.message}`);
    log.push(`[error] Could not scan ${sourcePath}: ${error.message}`);
    return { summary, cards: [] };
  }

  summary.scanned = imageFiles.length;

  const cards = [];

  for (let index = 0; index < imageFiles.length; index += 1) {
    const imageFile = imageFiles[index];
    const sourceFile = path.join(sourcePath, imageFile.name);
    const cardNumber = index + 1;
    const cardId = toCardId(categoryConfig.filePrefix, cardNumber);
    const extension = normalizeExtension(path.extname(imageFile.name));
    const outputFileName = `${cardId}${extension}`;
    const targetFile = path.join(outputPath, outputFileName);
    const imagePath = `/assets/cards/${categoryConfig.outputFolder}/${outputFileName}`;

    try {
      const fileHash = await hashFile(sourceFile);
      const previous = seenHashes.get(fileHash);

      if (previous) {
        summary.duplicates += 1;
        log.push(`[duplicate] ${sourceFile} matches ${previous}`);

        if (options.skipDuplicates) {
          summary.skipped += 1;
          continue;
        }
      } else {
        seenHashes.set(fileHash, sourceFile);
      }

      const copyResult = await copyOrMoveFile(sourceFile, targetFile, options, log);

      if (copyResult === "existing") {
        summary.existing += 1;
      } else if (options.move) {
        summary.moved += 1;
      } else {
        summary.copied += 1;
      }

      cards.push(
        toMetadataCard({
          id: cardId,
          category: categoryConfig.category,
          image: imagePath,
        })
      );
    } catch (error) {
      summary.errors.push(`${imageFile.name}: ${error.message}`);
      log.push(`[error] ${sourceFile}: ${error.message}`);
    }
  }

  return { summary, cards };
}

async function writeStarterFiles(options, cards, log) {
  const dataPath = path.join(options.baseDir, "data");
  const manualPath = path.join(options.baseDir, "docs", "manual");
  const publicCardsPath = path.join(options.baseDir, "public", "assets", "cards");

  await ensureDir(dataPath, options, log);
  await ensureDir(manualPath, options, log);
  await ensureDir(publicCardsPath, options, log);

  await writeJson(path.join(dataPath, "cards.json"), cards, options, log);
  await writeJson(path.join(dataPath, "modes.json"), DEFAULT_MODES, options, log);
  await writeJson(path.join(dataPath, "rules.json"), DEFAULT_RULES, options, log);
}

async function writeLog(options, log, summaries) {
  const logsPath = path.join(options.baseDir, "logs");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const logFile = path.join(logsPath, `organize-cards-${timestamp}.log`);

  const summaryLines = summaries.flatMap((summary) => [
    `Category: ${summary.category}`,
    `  scanned: ${summary.scanned}`,
    `  copied: ${summary.copied}`,
    `  moved: ${summary.moved}`,
    `  duplicates: ${summary.duplicates}`,
    `  existing: ${summary.existing}`,
    `  skipped: ${summary.skipped}`,
    `  errors: ${summary.errors.length}`,
    ...summary.errors.map((error) => `    - ${error}`),
  ]);

  const text = [
    "Mr TeacherDan's Imaginarium Machine organizer log",
    `Date: ${new Date().toISOString()}`,
    `Base folder: ${options.baseDir}`,
    `Mode: ${options.dryRun ? "dry-run" : options.move ? "move" : "copy"}`,
    "",
    "Summary",
    ...summaryLines,
    "",
    "Details",
    ...log,
    "",
  ].join("\n");

  if (options.dryRun) {
    console.log("\nDry run only. No log file was written.");
    return null;
  }

  await fs.mkdir(logsPath, { recursive: true });
  await fs.writeFile(logFile, text, "utf8");
  return logFile;
}

function printSummary(summaries, logFile) {
  console.log("\nSummary by category");
  console.log("-------------------");

  for (const summary of summaries) {
    console.log(
      `${summary.category}: scanned ${summary.scanned}, copied ${summary.copied}, moved ${summary.moved}, duplicates ${summary.duplicates}, existing ${summary.existing}, skipped ${summary.skipped}, errors ${summary.errors.length}`
    );

    for (const error of summary.errors) {
      console.log(`  ERROR: ${error}`);
    }
  }

  if (logFile) {
    console.log(`\nLog file: ${logFile}`);
  }
}

async function main() {
  let options;

  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    printHelp();
    process.exitCode = 1;
    return;
  }

  if (options.help) {
    printHelp();
    return;
  }

  const log = [];
  const summaries = [];
  const seenHashes = new Map();
  const allCards = [];

  console.log("Organizing cards...");
  console.log(`Base folder: ${options.baseDir}`);
  console.log(`Mode: ${options.dryRun ? "dry-run" : options.move ? "move" : "copy"}`);

  try {
    for (const category of CATEGORIES) {
      const { summary, cards } = await organizeCategory(category, options, seenHashes, log);
      summaries.push(summary);
      allCards.push(...cards);
    }

    await writeStarterFiles(options, allCards, log);

    const logFile = await writeLog(options, log, summaries);
    printSummary(summaries, logFile);

    const errorCount = summaries.reduce((total, summary) => total + summary.errors.length, 0);
    if (errorCount > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`Unexpected error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
