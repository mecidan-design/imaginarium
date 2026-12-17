#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const tests = [
  ["validate-project.mjs"],
  ["test-shuffle.mjs"],
  ["test-dice.mjs"],
  ["test-session.mjs"],
];

let failed = false;

for (const [scriptName] of tests) {
  console.log("");
  console.log(`Running ${scriptName}...`);

  const result = spawnSync("node", [path.join("scripts", scriptName)], {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: "inherit",
  });

  if (result.status !== 0) {
    failed = true;
    break;
  }
}

console.log("");

if (failed) {
  console.error("One or more tests failed.");
  process.exitCode = 1;
} else {
  console.log("All beginner tests passed.");
}
