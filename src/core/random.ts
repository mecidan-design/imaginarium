export type RandomNumberGenerator = () => number;

// This tiny seeded generator makes tests and repeated classroom demos predictable.
export function createSeededRandom(seed: number): RandomNumberGenerator {
  let value = seed % 2147483647;

  if (value <= 0) {
    value += 2147483646;
  }

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function pickOne<T>(items: T[], random: RandomNumberGenerator = Math.random): T {
  if (items.length === 0) {
    throw new Error("Cannot pick a card from an empty list.");
  }

  const index = Math.floor(random() * items.length);
  return items[index];
}
