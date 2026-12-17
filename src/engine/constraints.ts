import type { SelectedCard } from "../types";

export function buildStoryConstraints(selectedCards: SelectedCard[]): string[] {
  const constraints = ["Every story needs a title."];

  for (const selected of selectedCards) {
    if (selected.category === "starters") {
      constraints.push("Use the Starter card as the opening idea.");

      if (selected.card.voice === "first_person") {
        constraints.push("This Starter card is first person, so keep the I/me/my voice.");
      }
    }

    if (selected.category === "phrases") {
      constraints.push("Use the Phrase card exactly as written.");
    }

    if (selected.category === "objects") {
      constraints.push("Make the Object card matter in the story.");
    }

    if (selected.category === "states") {
      constraints.push("Show or explain the State card.");
    }

    if (selected.category === "plot_twists") {
      constraints.push("Let the Plot Twist change the story direction.");
    }

    if (selected.card.wildcard) {
      constraints.push("This blank card is a wild card. The teacher or student may invent its meaning.");
    }
  }

  constraints.push("Avoid simplistic endings like 'the main character dies'.");

  return [...new Set(constraints)];
}
