# Data Guide

This file explains the JSON files in beginner-friendly language.

## `data/cards.json`

This is the list of all cards.

Each card has:

- `id`: the card name for the computer, like `character-001`
- `category`: which drawer it belongs to, like `characters`
- `text`: words on the card, or `null` if the card is only an image for now
- `image`: where the image is stored
- `tags`: optional labels for later
- `a2Level`: whether it is safe for A2 learners
- `voice`: useful for Starter cards, especially first-person cards
- `wildcard`: whether a blank card can mean anything
- `notes`: teacher notes

## `data/modes.json`

This describes the game modes.

Example: Solo Mode, Acting Mode, Drawing Mode.

## `data/rules.json`

This stores the general classroom rules.

Example: every story needs a title, and phrase cards must be used exactly.
