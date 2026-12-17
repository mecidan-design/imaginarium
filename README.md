# Mr TeacherDan's Imaginarium Machine

This is the local-first technical foundation for an educational storytelling game for children aged 9 to 12 learning English at A2 level.

## Simple Explanation

This project has three big jobs:

1. Store your scanned card images.
2. Store simple JSON data about those cards, modes, and rules.
3. Provide TypeScript game logic that a future React frontend can use.

It does not need a backend server yet.

## Main Folders

```text
data/                  JSON files the app can read
docs/                  explanations and handoff notes
public/assets/cards/   organized card images
scripts/               helper commands
src/                   TypeScript game logic foundation
```

## Useful Commands

Open PowerShell in this folder:

```powershell
cd "C:\Users\administrador\Documents\Mr TeacherDan's Imaginarium Machine"
```

Rebuild the card list from the organized image folders:

```powershell
node scripts\rebuild-cards-json.mjs
```

Check that the project data is healthy:

```powershell
node scripts\validate-project.mjs
```

Run the beginner test checklist:

```powershell
node scripts\test-all.mjs
```

Test DOCX generation:

```powershell
npm run test:docx
```

On Windows, if PowerShell blocks `npm`, use:

```powershell
npm.cmd run test:docx
```

Read the Save Story email documentation:

```text
docs/save-story-email.md
```

Preview image organization safely:

```powershell
node scripts\organize-cards.mjs --dry-run
```

## Important Data Files

```text
data/cards.json   all card records
data/modes.json   Solo, Pass-Along, Echo, Reverse Ending, Free, Drawing, Acting
data/rules.json   classroom story rules
```

## Single-File Classroom Build

To create one HTML file with everything inside (cards, fonts, app):

```powershell
npm run build:single
```

The result is `dist/index.html` (~11MB). Copy it anywhere, rename it if you like, and open it with a double click. No server, no installation, works offline. Stories save to the browser's local storage on that machine. Automatic email is not available in this build.

## Frontend Handoff

When you are ready to use Claude Code for the visual app, give it:

```text
docs/frontend-handoff.md
```

That file explains what Claude Code should build on top of this foundation.
