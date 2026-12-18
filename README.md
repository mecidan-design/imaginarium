# Mr TeacherDan's Imaginarium Machine (v2)

An interactive, storybook-inspired English creative writing game powered by **299 illustrated cards** across 6 enchanted decks, **7 authentic classroom modes**, live **CEFR A1–B2 story evaluation** with **7 storytelling pillars & 5/5 unlockable medals**, **`✦✦✦ Creative Spark`** assistance, and frictionless **Word (`.docx`) & Email Draft** delivery.

- Live demo target: [https://mecidesign.com/imaginarium-demo/#/](https://mecidesign.com/imaginarium-demo/#/)
- Created by [Prof. Dan Mecikovsky](https://mecidan-design.github.io/)

## What's Inside

- **299 Indexed Illustrated Cards (`data/cards.json` + `src/assets/cards/*.webp`):**
  - 🌅 **Starters** (51) — opening settings & first-person voice detection
  - 🐾 **Characters** (51) — flexible creative prompts
  - 🗝️ **Objects** (51) — items that matter or transform
  - 💬 **Phrases** (50) — exact-wording challenges
  - ✨ **Feelings / States** (50) — *Show, don't tell* emotional prompts
  - ⚡ **Plot Twists** (46) — sudden story-changing surprises
- **7 Authentic Game Modes (faithful to the physical Imaginarium rulebook):**
  1. **Solo Mode** — Start with 1 Starter + 1 Character, roll the 3D Story Die turn by turn, write ≥5 new words per card, 1× Hold Pocket, end on *The End* or 10 cards, title at the end.
  2. **Pass-Along Mode** — Collaborative writer circle, min 4 rounds, 1× Swap per story, *The End* acts as Wild Card.
  3. **Echo Mode** — Oral memory chain (≥3 new words), elimination scoreboard, and *"Hide Chain (Memory Test)"* blindfold toggle.
  4. **Reverse Ending Mode** — Locked Character + Plot Twist ending pair, no dice, rewind timeline builder (*"Before that..."*).
  5. **Free Mode** — 9-genre mashup mixer + all 6 decks + optional Story Die.
  6. **Drawing Mode** — 1 card from every deck + built-in Sketch Pad (Scene & Book Cover variants) + description underneath.
  7. **Acting Mode** — Pinned scene Starter, per-actor role cards (Character + State + Phrase), live Stage Die events, and a 30-second Finale Countdown on *The End*.
- **CEFR A1–B2 Evaluation Plaque & Medals:**
  - Measures every finished story across **7 storytelling pillars** (1–5 ★ each): *Card Mastery*, *Story Sense & Flow*, *Grammar & Accuracy*, *Vocabulary Spark*, *Imagination & Twists*, *Show, Don't Tell*, and *Voice & Style*.
  - Reaching **5/5 ★** in any pillar unlocks its golden **Medal**!
- **Word (`.docx`) & Email Attachment Delivery:**
  - Pure-browser `.docx` generator (real card texts + optional 7-category Star Plaque & Medals).
  - Pre-filled email delivery (`Subject: [Student Name] - [Mode] - [DD/MM]`, `Body: "Hi, this is my story!"`, blank `To:` field) via **Google OAuth Gmail Draft** (with `.docx` attached), **`.eml` draft download** (for Outlook / Apple Mail / Thunderbird with `.docx` already attached), **OS Web Share**, or local `.docx` + Gmail Compose.
- **Optional Free AI Layer (`worker/`):**
  - Ready-to-deploy **Cloudflare Worker** + **Gemini free tier** powering `✦✦✦ Creative Spark` and deep semantic/grammar checks, with seamless automatic fallback to the built-in offline engine.

## Commands

```powershell
# Development server
npm run dev

# Type-check & production web build (~8 MB, ready for mecidesign.com/imaginarium-demo/)
npm run build

# Single-file offline classroom HTML build
npm run build:single

# Validate card dataset
npm run validate
```

## Optional Setup (AI Worker & Google Draft OAuth)

1. **Cloudflare Worker (`✦✦✦ Creative Spark` + AI Evaluation):** Follow [`worker/README.md`](worker/README.md) to deploy your free Gemini Worker and paste its URL into **Teacher Workshop → AI Spark & Google Mail** (or `VITE_AI_WORKER_URL` in `.env`).
2. **Google Account 1-Click Gmail Draft with Word Attached:** Create a free OAuth 2.0 Web Client ID in Google Cloud Console (enable Gmail API, authorize origin `https://mecidesign.com`), then paste the Client ID in **Teacher Workshop** (or `VITE_GOOGLE_CLIENT_ID` in `.env`).
