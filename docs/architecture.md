# Project Architecture

This project is local-first. That means the app can work from files on your computer first, without needing a server, database, login system, or internet connection.

## Main Folders

- `data/` stores simple JSON files. JSON is structured information that code can read.
- `public/assets/cards/` stores the card images that the future app will display.
- `scripts/` stores helper commands that organize or check the project.
- `src/` stores the TypeScript game foundation.
- `docs/` stores explanations for humans.

## What Counts As The Backend Here?

There is no backend server yet.

Instead, the backend-like foundation is:

- card types
- mode definitions
- story rules
- random card selection
- story session creation
- local saving helpers
- validation scripts

This is enough for a frontend app to start using the game logic safely.

## Why This Is Good For A Beginner

The important information is split into small pieces.

- Cards live in `data/cards.json`.
- Rules live in `data/rules.json`.
- Modes live in `data/modes.json`.
- Logic lives in `src/`.

So later, changing the rules does not require digging through visual UI code.
