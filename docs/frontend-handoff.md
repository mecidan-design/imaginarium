# Frontend Handoff For Claude Code

This document is for Claude Code, which will be used later to build the frontend UI.

The frontend should use the existing local-first foundation. Do not rebuild the card data system, game rules, mode logic, random card selection, or local session service from scratch unless there is a clear reason.

## What This Project Is

`Mr TeacherDan's Imaginarium Machine` is an educational storytelling game for children aged 9 to 12 who are learning English at a maximum A2 level.

The game uses scanned image cards to help students create stories, speaking prompts, drawings, and acting scenes.

The frontend should feel:

- clear
- playful
- classroom-friendly
- easy for a teacher to use
- focused on card images
- simple enough for A2 English learners

## Existing Folder Structure

Important folders already exist:

```text
Characters/
Objects/
Phrases/
Plot Twists/
States/
Starters/
data/
docs/
public/assets/cards/
scripts/
src/
```

The original scanned card images live in the category folders:

```text
Characters/
Objects/
Phrases/
Plot Twists/
States/
Starters/
```

The frontend should not read from those original folders.

The frontend should read from the organized app-ready files in:

```text
public/assets/cards/
```

## Available Categories

Use these internal category keys:

```text
characters
objects
phrases
plot_twists
states
starters
```

Human-friendly labels:

```text
Characters
Objects
Phrases
Plot Twists
States
Starters
```

Meaning:

- `characters`: who or what the story is about
- `objects`: things that should matter in the story
- `phrases`: lines that must be used exactly if text is added later
- `plot_twists`: surprises that can change the story direction
- `states`: feelings, conditions, or situations
- `starters`: opening ideas or starting voices

## Where Card Images Live

Use these folders for frontend images:

```text
public/assets/cards/characters
public/assets/cards/objects
public/assets/cards/phrases
public/assets/cards/plot_twists
public/assets/cards/states
public/assets/cards/starters
```

In frontend code, image paths from `cards.json` look like this:

```text
/assets/cards/characters/character-001.png
```

Use the `image` field from each card object. Do not manually guess image paths in the UI.

## Where JSON Data Lives

Use these files:

```text
data/cards.json
data/modes.json
data/rules.json
```

`data/cards.json` contains the list of cards.

`data/modes.json` contains the game modes.

`data/rules.json` contains the general storytelling rules.

Card shape:

```json
{
  "id": "character-001",
  "category": "characters",
  "text": null,
  "image": "/assets/cards/characters/character-001.png",
  "tags": [],
  "a2Level": true,
  "voice": null,
  "wildcard": false,
  "notes": ""
}
```

## Existing Logic Modules

Use the TypeScript exports from:

```text
src/index.ts
```

Important modules:

```text
src/types.ts
src/config/categories.ts
src/config/gameModes.ts
src/config/rules.ts
src/core/cards.ts
src/core/random.ts
src/core/dice.ts
src/engine/constraints.ts
src/engine/gameEngine.ts
src/services/gameService.ts
src/services/browserLocalStorageRepository.ts
src/services/memoryRepository.ts
```

Useful exports:

- `CATEGORIES`
- `GAME_MODES`
- `DEFAULT_GAME_RULES`
- `validateCards`
- `groupCardsByCategory`
- `createStorySession`
- `listAvailableModes`
- `rollDie`
- `rollManyDice`
- `GameService`
- `BrowserLocalStorageSessionRepository`
- TypeScript types such as `Card`, `GameMode`, and `StorySession`

## How The Frontend Should Consume Existing Logic

The frontend should import from:

```ts
import {
  GameService,
  BrowserLocalStorageSessionRepository,
  createStorySession,
  listAvailableModes,
  validateCards
} from "./src";
```

Adjust the import path as needed depending on the final Vite folder structure.

The frontend should:

- load cards from `data/cards.json`
- load modes from `data/modes.json`
- load rules from `data/rules.json`
- display card images using each card's `image` field
- use existing game logic to create sessions
- use existing local storage repository for saved sessions
- use existing mode definitions instead of hard-coding modes again

## What Should Not Be Replaced

Do not replace these unless the user explicitly asks:

```text
data/cards.json
data/modes.json
data/rules.json
scripts/
src/types.ts
src/config/
src/core/
src/engine/
src/services/
public/assets/cards/
```

Do not create a second, separate card model in frontend-only code.

Do not create a second, separate set of game modes in frontend-only code.

Do not move or rename the card image folders unless the data scripts are also updated.

Do not make the frontend depend on a backend server. This project is local-first for now.

## Frontend Screens To Build Next

Build these screens first:

1. Mode Picker

Students or the teacher choose:

- Solo Mode
- Pass-Along Mode
- Echo Mode
- Reverse Ending Mode
- Free Mode
- Drawing Mode
- Acting Mode

2. Card Draw Screen

Show selected cards by category. Use large card images. Include a simple redraw button.

3. Story Session Screen

Show:

- story title field
- selected cards
- mode instructions
- story constraints
- teacher notes

4. Saved Sessions Screen

Let the teacher reopen saved story sessions from browser local storage.

5. Teacher Data Check Screen

Show:

- number of cards
- number of modes
- category counts
- warnings if cards are missing

6. Simple Dice / Random Tool Screen

Use existing dice logic for classroom randomization.

## Important Game Rules For UI

The UI should remind users:

- every story needs a title
- Starter cards begin the story
- first-person Starter cards should keep the same voice
- Phrase cards must be used exactly as written if text is added later
- Character cards are flexible prompts
- Object cards should matter in the story
- State cards should be shown or explained
- Plot Twist cards can radically change the direction
- blank cards can work as wild cards
- avoid simplistic endings like "the main character dies"

## Suggested First Frontend Tasks

1. Set up React + TypeScript + Vite without deleting the existing foundation.

2. Create a simple data loader that reads:

```text
data/cards.json
data/modes.json
data/rules.json
```

3. Create a Mode Picker screen using the existing mode data.

4. Create a Card Gallery screen that proves all images load correctly from:

```text
public/assets/cards/
```

5. Create a basic Story Session screen using `createStorySession` or `GameService`.

6. Add browser local saving using `BrowserLocalStorageSessionRepository`.

7. Add a Teacher Data Check screen that shows card counts and validation messages.

## Beginner-Friendly Implementation Notes

Keep the first frontend version simple.

Prioritize:

- cards loading correctly
- modes appearing correctly
- selected cards displaying clearly
- sessions being created successfully
- saved sessions working locally

Avoid spending early time on:

- complex animations
- user accounts
- online databases
- multiplayer networking
- advanced settings

The foundation is already designed so the frontend can plug in later without needing a backend server.
