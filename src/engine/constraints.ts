import type { SelectedCard } from "../types";

export function buildStoryConstraints(selectedCards: SelectedCard[]): string[] {
  const constraints: string[] = [];

  for (const selected of selectedCards) {
    if (selected.category === "starters") {
      constraints.push(
        selected.card.text
          ? `Open your tale with "${selected.card.text}".`
          : "Use the Starter card as the opening idea."
      );

      if (selected.card.voice === "first_person") {
        constraints.push("Keep the first-person voice (I / me / my) from your Starter card.");
      }
    }

    if (selected.category === "phrases") {
      constraints.push(
        selected.card.text
          ? `Include the exact Phrase: "${selected.card.text}".`
          : "Use the Phrase card with the exact words."
      );
    }

    if (selected.category === "objects") {
      constraints.push(
        selected.card.text
          ? `Make "${selected.card.text}" matter in the action (or let it transform!).`
          : "Make the Object card matter in the story."
      );
    }

    if (selected.category === "states") {
      constraints.push(
        selected.card.text
          ? `Show or explain "${selected.card.text}" through actions, voice, or reasons.`
          : "Show or explain the Feeling / State card."
      );
    }

    if (selected.category === "plot_twists") {
      constraints.push(
        selected.card.text
          ? `Let "${selected.card.text}" flip the direction of your story.`
          : "Let the Plot Twist change the story direction."
      );
    }

    if (selected.card.wildcard) {
      constraints.push("Wild Card! Invent anything your imagination wants for the blank card.");
    }
  }

  constraints.push("No sneaky shortcuts—avoid lazy endings where the main character just dies.");
  constraints.push("Give your story an unforgettable title when you finish!");

  return [...new Set(constraints)];
}
