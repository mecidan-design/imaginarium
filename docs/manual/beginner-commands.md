# Beginner Commands

Open PowerShell in the project folder first.

The folder is:

```text
C:\Users\administrador\Documents\Mr TeacherDan's Imaginarium Machine
```

## Rebuild The Card List

Use this if `data/cards.json` becomes empty or outdated.

```powershell
node scripts\rebuild-cards-json.mjs
```

## Check The Project

Use this to check that the JSON files and image paths match.

```powershell
node scripts\validate-project.mjs
```

## Test Card Shuffle

Use this to check that random cards can be picked from each category.

```powershell
node scripts\test-shuffle.mjs
```

## Test Dice

Use this to check that a 6-sided die only rolls numbers from 1 to 6.

```powershell
node scripts\test-dice.mjs
```

## Test Game Session Creation

Use this to check that the project can create a simple story session.

```powershell
node scripts\test-session.mjs
```

You can also test a different mode:

```powershell
node scripts\test-session.mjs acting
```

## Run All Beginner Tests

Use this to run the main health check, shuffle test, dice test, and session test.

```powershell
node scripts\test-all.mjs
```

## Test DOCX Generation

Use this to check that the project can create a Word document from a story.

```powershell
npm run test:docx
```

If PowerShell blocks `npm`, use:

```powershell
npm.cmd run test:docx
```

## Test Save Story Email Flow

Use this to check the optional backend Save Story email flow.

```powershell
npm run test:save-email-flow
```

If PowerShell blocks `npm`, use:

```powershell
npm.cmd run test:save-email-flow
```

If email is not configured, it should skip email safely instead of crashing.

## Start Optional Email Server

Use this only when you are ready to test automatic email sending.

```powershell
npm run email-server
```

If PowerShell blocks `npm`, use:

```powershell
npm.cmd run email-server
```

## Preview Image Organization

This does not change files.

```powershell
node scripts\organize-cards.mjs --dry-run
```

## Organize Images

This copies images into the app-ready folders.

```powershell
node scripts\organize-cards.mjs
```
