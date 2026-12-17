import { createSeededRandom, type RandomNumberGenerator } from "./random";

export interface DiceRoll {
  sides: number;
  value: number;
}

export function rollDie(sides = 6, random: RandomNumberGenerator = Math.random): DiceRoll {
  if (!Number.isInteger(sides) || sides < 2) {
    throw new Error("A die must have at least 2 sides.");
  }

  return {
    sides,
    value: Math.floor(random() * sides) + 1,
  };
}

export function rollManyDice(
  count: number,
  sides = 6,
  random: RandomNumberGenerator = Math.random
): DiceRoll[] {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("You must roll at least 1 die.");
  }

  return Array.from({ length: count }, () => rollDie(sides, random));
}

export function rollSeededDie(seed: number, sides = 6): DiceRoll {
  return rollDie(sides, createSeededRandom(seed));
}
