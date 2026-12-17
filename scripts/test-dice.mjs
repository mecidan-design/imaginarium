#!/usr/bin/env node

function rollDie(sides = 6) {
  if (!Number.isInteger(sides) || sides < 2) {
    throw new Error("A die must have at least 2 sides.");
  }

  return Math.floor(Math.random() * sides) + 1;
}

function main() {
  const sides = 6;
  const rolls = Array.from({ length: 20 }, () => rollDie(sides));
  const badRoll = rolls.find((value) => value < 1 || value > sides);

  console.log("Dice test");
  console.log("---------");
  console.log(`Rolling a ${sides}-sided die 20 times.`);
  console.log(`Results: ${rolls.join(", ")}`);
  console.log("");

  if (badRoll !== undefined) {
    throw new Error(`Bad dice result: ${badRoll}. A 6-sided die must roll from 1 to 6.`);
  }

  console.log("Dice test passed.");
}

try {
  main();
} catch (error) {
  console.error("");
  console.error("Dice test failed.");
  console.error(error.message);
  process.exitCode = 1;
}
