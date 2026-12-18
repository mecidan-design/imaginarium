import React, { useEffect, useMemo, useRef, useState } from 'react'
import { CardDisplay } from '../../components/CardDisplay'
import { Dice3D } from '../../components/Dice3D'
import { DrawingCanvas } from '../../components/DrawingCanvas'
import { DECK_THEMES, STORY_GENRES, type DieFaceDefinition } from '../../config/theme'
import { cards as allDeckCards } from '../../hooks/useGameService'
import { soundService } from '../../services/soundService'
import type { Card, CardCategory } from '../../types'
import type { PlayModeProps } from './playTypes'
import {
  ALL_CARD_CATEGORIES,
  CardTableTray,
  CollapsibleModeGuide,
  DeckDrawerGrid,
  WritingNotebook,
  appendNote,
} from './playShared'

export function ModeSpecificPlayArea(props: PlayModeProps) {
  switch (props.session.modeId) {
    case 'solo':
      return <SoloModePlay {...props} />
    case 'pass_along':
      return <PassAlongModePlay {...props} />
    case 'echo':
      return <EchoModePlay {...props} />
    case 'reverse_ending':
      return <ReverseEndingModePlay {...props} />
    case 'free':
      return <FreeModePlay {...props} />
    case 'drawing':
      return <DrawingModePlay {...props} />
    case 'acting':
      return <ActingModePlay {...props} />
    default:
      return <SoloModePlay {...props} />
  }
}

// ── 1. SOLO MODE ────────────────────────────────────────────────────────────────
// Rulebook: Start with 1 Starter + 1 Character. Roll dice to draw next card.
// +5 new words per card. 1× Hold Pocket. Goal: reach The End or >10 cards!

function SoloModePlay(props: PlayModeProps) {
  const [reachedEnd, setReachedEnd] = useState(false)
  const cardCount = props.session.selectedCards.length
  const goalReached = reachedEnd || cardCount >= 10

  function handleDieRoll(face: DieFaceDefinition) {
    props.recordDiceRoll(face.id)
    if (face.isTheEnd) {
      setReachedEnd(true)
    } else if (face.category) {
      props.drawCard(face.category)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {goalReached && (
        <div className="rounded-3xl border-2 border-deck-object bg-gradient-to-r from-[#2B1C12] to-[#593E2A] text-paper-50 px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap animate-card-pop">
          <div>
            <p className="font-display text-lg text-amber-300">
              🏁 {reachedEnd ? 'The Story Die landed on The End!' : `${cardCount} cards reached!`}
            </p>
            <p className="text-xs font-body text-paper-200">
              Write your big finale, invent a memorable title, and click <strong>Finish &amp; Rate My Story</strong> to claim your Medals!
            </p>
          </div>
          <button
            type="button"
            onClick={props.onFinishStory}
            className="btn-primary text-xs sm:text-sm py-2 px-4"
          >
            🏆 Finish &amp; Rate Story
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_290px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <CardTableTray
            title="Solo Story Table"
            subtitle={`Progress: ${Math.min(cardCount, 10)}/10 cards · ${
              props.session.usedHold ? 'Hold Pocket used' : '1× Hold Pocket available (tap 📌 Hold on any card)'
            }`}
            cards={props.session.selectedCards}
            cardChecks={props.cardChecks}
            focusCard={props.focusCard}
            removeCard={props.removeCard}
            holdCard={props.holdCard}
            canHold={!props.session.usedHold && !props.session.heldCard}
            heldCard={props.session.heldCard}
            onReleaseHeld={props.releaseHeldCard}
          />

          <WritingNotebook
            label="My Story Parchment"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="Begin with your Starter & Character, then roll the Story Die whenever you're ready for your next twist..."
            selectedCards={props.session.selectedCards}
            modeId="solo"
            cefrLevel={props.cefrLevel}
            genres={props.session.genres}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={5}
            minHeightClass="min-h-[18rem]"
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="storybook-surface rounded-4xl p-4 flex flex-col gap-4">
          <div className="text-center">
            <h3 className="font-display text-lg text-ink">Story Die</h3>
            <p className="text-xs font-body text-ink-muted">
              Let fate deal your next card!
            </p>
          </div>

          <Dice3D
            onRollResult={handleDieRoll}
            history={props.session.diceHistory}
            buttonLabel="Roll & Deal Card"
          />

          <div className="border-t border-paper-200 pt-3">
            <DeckDrawerGrid
              selectedCards={props.session.selectedCards}
              onDraw={props.drawCard}
              title="Or pick manually"
            />
          </div>
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Solo Mode Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 2. PASS-ALONG MODE ──────────────────────────────────────────────────────────
// Rulebook: Start with 1 Starter + 1 Character. Turn-by-turn writers, >=5 new words,
// 1× swap per story, "The End" = Wild Card (choose any deck), min 4 rounds before ending.

function PassAlongModePlay(props: PlayModeProps) {
  const [writerInput, setWriterInput] = useState('')
  const [writers, setWriters] = useState<string[]>(['Writer 1', 'Writer 2', 'Writer 3'])
  const [activeIndex, setActiveIndex] = useState(0)
  const [round, setRound] = useState(1)
  const [turnDraft, setTurnDraft] = useState('')
  const [wildPickActive, setWildPickActive] = useState(false)

  const activeWriter = writers[activeIndex] ?? 'Writer 1'
  const readyForEnding = round >= 4

  function addWriter() {
    const clean = writerInput.trim()
    if (!clean) return
    setWriters(prev => [...prev, clean])
    setWriterInput('')
  }

  function removeWriter(idx: number) {
    if (writers.length <= 2) return
    setWriters(prev => prev.filter((_, i) => i !== idx))
    setActiveIndex(0)
  }

  function advanceTurn() {
    const next = (activeIndex + 1) % writers.length
    setActiveIndex(next)
    if (next === 0) setRound(r => r + 1)
  }

  function handleDieRoll(face: DieFaceDefinition) {
    props.recordDiceRoll(face.id)
    if (face.isTheEnd) {
      setWildPickActive(true)
    } else if (face.category) {
      setWildPickActive(false)
      props.drawCard(face.category)
    }
  }

  function handleManualDraw(category: CardCategory) {
    setWildPickActive(false)
    props.drawCard(category)
  }

  function commitTurnBeat() {
    const trimmed = turnDraft.trim()
    if (!trimmed) return
    props.setNotes(appendNote(props.notes, `[Round ${round} · ${activeWriter}] ${trimmed}`))
    setTurnDraft('')
    advanceTurn()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Turn Baton Banner */}
      <div className="storybook-surface rounded-3xl px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap border-2 border-deck-character/50">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-deck-character text-white font-display text-xl flex items-center justify-center shadow-sm">
            🔄
          </span>
          <div>
            <p className="text-[0.68rem] font-body font-extrabold uppercase tracking-wider text-ink-muted">
              Round {round} of 4+ · Now Holding the Pen
            </p>
            <p className="font-display text-2xl text-ink leading-tight">{activeWriter}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-3 py-1 rounded-full text-xs font-body font-extrabold border ${
              readyForEnding
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-paper-100 border-paper-300 text-ink-muted'
            }`}
          >
            {readyForEnding ? '✓ Ready to write the ending!' : `Play ${4 - round} more round(s) before ending`}
          </span>
          <button type="button" onClick={advanceTurn} className="btn-secondary text-xs py-1.5 px-3.5">
            Pass Pen →
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <CardTableTray
            title="Shared Relay Cards"
            subtitle={
              props.session.usedSwap
                ? '1× Swap already used this story'
                : 'Stuck? Tap 🔀 Swap on any card (1× per story)'
            }
            cards={props.session.selectedCards}
            cardChecks={props.cardChecks}
            focusCard={props.focusCard}
            removeCard={props.removeCard}
            swapCard={props.swapCard}
            canSwap={!props.session.usedSwap}
          />

          {/* Active Turn Quick Composer */}
          <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-2.5 border-2 border-deck-character/40">
            <label className="text-xs font-body font-extrabold uppercase tracking-wider text-deck-character">
              ✍️ {activeWriter}&apos;s Turn (add at least 5 new words, then pass!)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={turnDraft}
                onChange={e => setTurnDraft(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && commitTurnBeat()}
                placeholder={`What does ${activeWriter} add to the story next?`}
                className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-character"
              />
              <button
                type="button"
                onClick={commitTurnBeat}
                disabled={!turnDraft.trim()}
                className="btn-primary text-xs sm:text-sm py-2.5 px-4 disabled:opacity-45"
              >
                Add &amp; Pass →
              </button>
            </div>
          </div>

          <WritingNotebook
            label="Shared Pass-Along Story"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="All turns appear here—you can also edit the collaborative story directly."
            selectedCards={props.session.selectedCards}
            modeId="pass_along"
            cefrLevel={props.cefrLevel}
            genres={props.session.genres}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={5}
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="flex flex-col gap-4">
          <div className="storybook-surface rounded-4xl p-4 flex flex-col gap-3">
            <h3 className="font-display text-lg text-ink text-center">Relay Story Die</h3>
            <Dice3D
              onRollResult={handleDieRoll}
              endIsWild
              history={props.session.diceHistory}
              buttonLabel={`Roll for ${activeWriter}`}
              compact
            />
            {wildPickActive && (
              <p className="text-xs font-body font-extrabold text-center text-deck-starter animate-pulse">
                ✨ Wild Card! Tap ANY deck below to draw!
              </p>
            )}
            <DeckDrawerGrid
              selectedCards={props.session.selectedCards}
              onDraw={handleManualDraw}
              highlightAll={wildPickActive}
              title={wildPickActive ? 'Pick ANY Wild Deck!' : 'Decks'}
            />
          </div>

          <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-2.5">
            <h3 className="font-display text-base text-ink">Writers in Circle</h3>
            <div className="flex flex-wrap gap-1.5">
              {writers.map((w, i) => (
                <div
                  key={`${w}-${i}`}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-body font-extrabold border-2 transition-all ${
                    i === activeIndex
                      ? 'bg-deck-character text-white border-deck-character'
                      : 'bg-paper-50 text-ink border-paper-200'
                  }`}
                >
                  <button type="button" onClick={() => setActiveIndex(i)}>
                    {i + 1}. {w}
                  </button>
                  {writers.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeWriter(i)}
                      className="opacity-70 hover:opacity-100 ml-0.5"
                      aria-label={`Remove ${w}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={writerInput}
                onChange={e => setWriterInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addWriter()}
                placeholder="Add writer name..."
                className="min-w-0 flex-1 px-3 py-1.5 rounded-xl border-2 border-paper-200 bg-white text-xs font-body"
              />
              <button type="button" onClick={addWriter} className="btn-secondary text-xs py-1 px-3">
                + Add
              </button>
            </div>
          </div>
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Pass-Along Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 3. ECHO MODE ────────────────────────────────────────────────────────────────
// Rulebook: Circle oral memory chain. Start with 1 Starter + 1 Character (>=3 words).
// Repeat everything said before + roll dice & add a new beat. Mistake = out of round!
// Last player standing wins 1 point & invents the ending. "The End" = Wild Card.

interface EchoPlayer {
  id: string
  name: string
  alive: boolean
  points: number
}

function EchoModePlay(props: PlayModeProps) {
  const [players, setPlayers] = useState<EchoPlayer[]>([
    { id: 'p1', name: 'Player 1', alive: true, points: 0 },
    { id: 'p2', name: 'Player 2', alive: true, points: 0 },
    { id: 'p3', name: 'Player 3', alive: true, points: 0 },
  ])
  const [newPlayerName, setNewPlayerName] = useState('')
  const [echoChain, setEchoChain] = useState<string[]>([])
  const [nextSentence, setNextSentence] = useState('')
  const [hideMemory, setHideMemory] = useState(false)
  const [wildPickActive, setWildPickActive] = useState(false)

  const alivePlayers = players.filter(p => p.alive)
  const winner = alivePlayers.length === 1 ? alivePlayers[0] : null

  function addPlayer() {
    const clean = newPlayerName.trim()
    if (!clean) return
    setPlayers(prev => [
      ...prev,
      { id: `p-${Date.now()}`, name: clean, alive: true, points: 0 },
    ])
    setNewPlayerName('')
  }

  function toggleEliminate(id: string) {
    setPlayers(prev => prev.map(p => (p.id === id ? { ...p, alive: !p.alive } : p)))
  }

  function awardPointAndNewRound(winnerId: string) {
    soundService.playFanfare()
    setPlayers(prev =>
      prev.map(p => ({
        ...p,
        points: p.id === winnerId ? p.points + 1 : p.points,
        alive: true,
      }))
    )
    setEchoChain([])
  }

  function addEchoBeat() {
    const clean = nextSentence.trim()
    if (!clean) return
    const updated = [...echoChain, clean]
    setEchoChain(updated)
    props.setNotes(updated.map((line, i) => `Echo ${i + 1}: ${line}`).join('\n'))
    setNextSentence('')
    soundService.playSparkle()
  }

  function handleDieRoll(face: DieFaceDefinition) {
    props.recordDiceRoll(face.id)
    if (face.isTheEnd) {
      setWildPickActive(true)
    } else if (face.category) {
      setWildPickActive(false)
      props.drawCard(face.category)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {winner && (
        <div className="rounded-3xl bg-gradient-to-r from-[#4C366B] to-[#9279B4] text-white px-5 py-4 flex items-center justify-between gap-3 flex-wrap animate-card-pop shadow-warm">
          <div>
            <p className="font-display text-xl">🏆 {winner.name} is the last storyteller standing!</p>
            <p className="text-xs font-body opacity-90">
              {winner.name} wins 1 point and gets to invent the story&apos;s ending!
            </p>
          </div>
          <button
            type="button"
            onClick={() => awardPointAndNewRound(winner.id)}
            className="btn-pill bg-amber-300 text-ink text-xs sm:text-sm py-2 px-4 hover:bg-amber-200"
          >
            +1 Point &amp; Reset Round
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <CardTableTray
            title="Echo Memory Cards"
            subtitle="Repeat everything said before, then add at least 3 new words using your new card!"
            cards={props.session.selectedCards}
            cardChecks={props.cardChecks}
            focusCard={props.focusCard}
            removeCard={props.removeCard}
          />

          {/* Live Echo Chain Recorder with Memory Blindfold Toggle */}
          <div className="storybook-surface rounded-4xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-xl text-ink">
                🗣️ Oral Echo Chain ({echoChain.length} {echoChain.length === 1 ? 'beat' : 'beats'})
              </h2>
              <button
                type="button"
                onClick={() => setHideMemory(h => !h)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
                  hideMemory
                    ? 'bg-deck-phrase text-white border-deck-phrase'
                    : 'bg-paper-50 text-ink border-paper-300'
                }`}
              >
                {hideMemory ? '👁️ Reveal Chain' : '🙈 Hide Chain (Memory Test!)'}
              </button>
            </div>

            {echoChain.length > 0 && (
              <div className="flex flex-col gap-1.5">
                {echoChain.map((line, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-paper-50 border border-paper-200 px-3.5 py-2 flex items-center gap-2.5 text-sm font-body"
                  >
                    <span className="w-6 h-6 rounded-full bg-deck-phrase text-white font-display text-xs flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className={hideMemory ? 'blur-sm select-none text-ink-muted' : 'text-ink font-bold'}>
                      {line}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={nextSentence}
                onChange={e => setNextSentence(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addEchoBeat()}
                placeholder="Type the new beat spoken (at least 3 new words)..."
                className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-phrase"
              />
              <button
                type="button"
                onClick={addEchoBeat}
                disabled={!nextSentence.trim()}
                className="btn-primary text-xs sm:text-sm py-2.5 px-4 disabled:opacity-45"
              >
                + Record Echo Beat
              </button>
            </div>
          </div>

          <WritingNotebook
            label="Full Echo Story Transcript"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="Record the final echoed story and its winning ending here..."
            selectedCards={props.session.selectedCards}
            modeId="echo"
            cefrLevel={props.cefrLevel}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={3}
            minHeightClass="min-h-[12rem]"
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="flex flex-col gap-4">
          <div className="storybook-surface rounded-4xl p-4 flex flex-col gap-3">
            <h3 className="font-display text-lg text-ink text-center">Echo Die</h3>
            <Dice3D
              onRollResult={handleDieRoll}
              endIsWild
              history={props.session.diceHistory}
              buttonLabel="Roll Next Echo Card"
              compact
            />
            <DeckDrawerGrid
              selectedCards={props.session.selectedCards}
              onDraw={cat => {
                setWildPickActive(false)
                props.drawCard(cat)
              }}
              highlightAll={wildPickActive}
              title={wildPickActive ? '✨ Wild! Pick any deck' : 'Decks'}
            />
          </div>

          {/* Scoreboard & Elimination Tracker */}
          <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-2.5">
            <h3 className="font-display text-base text-ink">Circle Scoreboard</h3>
            <p className="text-[0.7rem] font-body text-ink-muted">
              Tap a player to mark Out of Round on a memory slip.
            </p>
            <div className="flex flex-col gap-1.5">
              {players.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleEliminate(p.id)}
                  className={`rounded-2xl border-2 px-3 py-2 flex items-center justify-between text-xs font-body font-extrabold transition-all ${
                    p.alive
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-paper-100 border-paper-300 text-ink-muted line-through opacity-65'
                  }`}
                >
                  <span>{p.alive ? '🟢' : '❌'} {p.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-paper-300 text-ink no-underline">
                    🏆 {p.points}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={newPlayerName}
                onChange={e => setNewPlayerName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPlayer()}
                placeholder="Add player..."
                className="min-w-0 flex-1 px-3 py-1.5 rounded-xl border-2 border-paper-200 bg-white text-xs font-body"
              />
              <button type="button" onClick={addPlayer} className="btn-secondary text-xs py-1 px-3">
                + Add
              </button>
            </div>
          </div>
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Echo Mode Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 4. REVERSE ENDING MODE ──────────────────────────────────────────────────────
// Rulebook: Pick 1 Character + 1 Plot Twist to invent the ending first.
// WITHOUT the dice, draw random cards from other categories and rewind backwards!

interface RewindStep {
  id: string
  cardLabel: string
  text: string
}

function ReverseEndingModePlay(props: PlayModeProps) {
  const [endingText, setEndingText] = useState('')
  const [rewindSteps, setRewindSteps] = useState<RewindStep[]>([])

  // Lock the initial Character & Plot Twist as the fixed ending pair
  const lockedIds = useMemo(() => {
    const ids = new Set<string>()
    const firstChar = props.session.selectedCards.find(s => s.category === 'characters')
    const firstTwist = props.session.selectedCards.find(s => s.category === 'plot_twists')
    if (firstChar) ids.add(firstChar.card.id)
    if (firstTwist) ids.add(firstTwist.card.id)
    return ids
  }, [props.session.selectedCards])

  function syncStoryFromTimeline(ending: string, steps: RewindStep[]) {
    const blocks: string[] = []
    if (ending.trim()) {
      blocks.push(`ENDING: ${ending.trim()}`)
    }
    steps.forEach((s, i) => {
      if (s.text.trim()) {
        blocks.push(`BEFORE THAT #${i + 1} (${s.cardLabel}): ${s.text.trim()}`)
      }
    })
    props.setNotes(blocks.join('\n\n'))
  }

  function drawRandomRewindCard() {
    const rewindDecks: CardCategory[] = ['objects', 'states', 'phrases', 'starters']
    const chosenCat = rewindDecks[Math.floor(Math.random() * rewindDecks.length)]
    const drawn = props.drawCard(chosenCat)
    if (!drawn) return
    const nextSteps = [
      ...rewindSteps,
      {
        id: `rw-${Date.now()}`,
        cardLabel: `${DECK_THEMES[drawn.category].label}: ${drawn.card.text ?? drawn.card.id}`,
        text: '',
      },
    ]
    setRewindSteps(nextSteps)
  }

  function updateRewindStep(id: string, text: string) {
    const updated = rewindSteps.map(s => (s.id === id ? { ...s, text } : s))
    setRewindSteps(updated)
    syncStoryFromTimeline(endingText, updated)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_290px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <CardTableTray
            title="Ending Pair (🔒 Fixed) + Rewind Cards"
            subtitle="No dice in Reverse Ending! Draw random rewind cards and explain what happened before."
            cards={props.session.selectedCards}
            cardChecks={props.cardChecks}
            focusCard={props.focusCard}
            removeCard={props.removeCard}
            lockedIds={lockedIds}
          />

          {/* Step 1: Invent the Ending First */}
          <div className="rounded-4xl border-2 border-deck-twist bg-[#EBF0F4] p-5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg text-[#2F4254]">
                ⏪ Step 1 · Invent the Ending First
              </h3>
              <span className="text-xs font-body font-extrabold text-[#2F4254]/75">
                Use your Character + Plot Twist
              </span>
            </div>
            <textarea
              value={endingText}
              onChange={e => {
                setEndingText(e.target.value)
                syncStoryFromTimeline(e.target.value, rewindSteps)
              }}
              placeholder='Example: "The dragon ended up crying at a birthday party with no cake."'
              className="w-full h-24 px-4 py-2.5 rounded-2xl border-2 border-[#9BB0C2] bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-twist resize-none"
            />
          </div>

          {/* Step 2: Rewind Backwards Steps */}
          <div className="storybook-surface rounded-4xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="font-display text-lg text-ink">
                🎬 Step 2 · Rewind the Story (&ldquo;Before that...&rdquo;)
              </h3>
              <button
                type="button"
                onClick={drawRandomRewindCard}
                className="btn-primary text-xs py-2 px-4"
              >
                ⏪ Draw Random Rewind Card
              </button>
            </div>

            {rewindSteps.length === 0 ? (
              <p className="text-xs font-body text-ink-muted py-2">
                Once you imagine the ending, click <strong>Draw Random Rewind Card</strong> (no dice!) to uncover what happened right before!
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {rewindSteps.map((step, i) => (
                  <div
                    key={step.id}
                    className="rounded-2xl bg-paper-50 border-2 border-paper-200 p-3 flex flex-col gap-1.5 animate-card-pop"
                  >
                    <div className="flex items-center justify-between text-xs font-body font-extrabold text-deck-twist">
                      <span>⏪ Before that #{i + 1} · {step.cardLabel}</span>
                    </div>
                    <input
                      type="text"
                      value={step.text}
                      onChange={e => updateRewindStep(step.id, e.target.value)}
                      placeholder="Explain what happened right before the scene above..."
                      className="w-full px-3.5 py-2 rounded-xl border border-paper-300 bg-white font-body text-sm text-ink focus:outline-none focus:border-deck-twist"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <WritingNotebook
            label="Complete Reverse Story Draft"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="Your reversed timeline compiles here—polish it into a crazy, logical story!"
            selectedCards={props.session.selectedCards}
            modeId="reverse_ending"
            cefrLevel={props.cefrLevel}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={5}
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="storybook-surface rounded-4xl p-4 flex flex-col gap-4">
          <div className="rounded-2xl bg-[#EBF0F4] border border-[#9BB0C2] p-3.5 text-center">
            <span className="text-2xl">⏪</span>
            <p className="font-display text-base text-[#2F4254] mt-1">No Dice Mode!</p>
            <p className="text-xs font-body text-[#2F4254]/80 mt-0.5">
              Pick random rewind cards from the decks below to trace back to the very beginning.
            </p>
          </div>

          <button
            type="button"
            onClick={drawRandomRewindCard}
            className="btn-primary w-full text-sm py-3"
          >
            ⏪ Random Rewind Card
          </button>

          <DeckDrawerGrid
            categories={['objects', 'states', 'phrases', 'starters']}
            selectedCards={props.session.selectedCards}
            onDraw={cat => {
              const drawn = props.drawCard(cat)
              if (drawn) {
                setRewindSteps(prev => [
                  ...prev,
                  {
                    id: `rw-${Date.now()}`,
                    cardLabel: `${DECK_THEMES[drawn.category].label}: ${drawn.card.text ?? drawn.card.id}`,
                    text: '',
                  },
                ])
              }
            }}
            title="Or pick a rewind deck"
          />
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Reverse Ending Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 5. FREE MODE ────────────────────────────────────────────────────────────────
// Rulebook: No fixed rules! Mix any of the 9 genres and use any cards as sparks.

function FreeModePlay(props: PlayModeProps) {
  const activeGenres = props.session.genres ?? []

  function handleDieRoll(face: DieFaceDefinition) {
    props.recordDiceRoll(face.id)
    if (face.category) props.drawCard(face.category)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 9-Genre Mixer from Rules/IMG_9121.jpg */}
      <div className="storybook-surface rounded-4xl p-4 sm:p-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 className="font-display text-lg text-ink">🎨 Mix &amp; Match Genres (Optional)</h3>
            <p className="text-xs font-body text-ink-muted">
              Combine any genres—our ✦✦✦ Creative Sparks will match your exact mashup!
            </p>
          </div>
          {activeGenres.length > 0 && (
            <span className="text-xs font-body font-extrabold px-3 py-1 rounded-full bg-deck-object/20 text-ink">
              Mashup: {activeGenres.map(id => STORY_GENRES.find(g => g.id === id)?.label).join(' + ')}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STORY_GENRES.map(g => {
            const selected = activeGenres.includes(g.id)
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => props.toggleGenre(g.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-extrabold border-2 transition-all ${
                  selected
                    ? 'text-white shadow-sm scale-[1.03]'
                    : 'bg-paper-50 text-ink-light border-paper-200 hover:border-paper-300'
                }`}
                style={
                  selected ? { backgroundColor: g.color, borderColor: g.color } : undefined
                }
                title={g.vibe}
              >
                {g.emoji} {g.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_290px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <CardTableTray
            title="Free Sandbox Cards"
            subtitle="Draw as many or as few cards as you want—every card should spark a fresh detail!"
            cards={props.session.selectedCards}
            cardChecks={props.cardChecks}
            focusCard={props.focusCard}
            removeCard={props.removeCard}
          />

          <WritingNotebook
            label="Free Creation Parchment"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="Write without limits—blend genres, twist characters, and invent a world nobody has ever heard before!"
            selectedCards={props.session.selectedCards}
            modeId="free"
            cefrLevel={props.cefrLevel}
            genres={activeGenres}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={0}
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="storybook-surface rounded-4xl p-4 flex flex-col gap-4">
          <DeckDrawerGrid
            selectedCards={props.session.selectedCards}
            onDraw={props.drawCard}
            title="All 6 Decks (Pick Freely)"
          />
          <div className="border-t border-paper-200 pt-3">
            <Dice3D
              onRollResult={handleDieRoll}
              endIsWild
              history={props.session.diceHistory}
              buttonLabel="Surprise Me (Roll Die)"
              compact
            />
          </div>
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Free Mode Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 6. DRAWING MODE ─────────────────────────────────────────────────────────────
// Rulebook: 1 card from EACH of the 6 categories! Illustrate the scene (or book cover
// variant) and write a short description underneath explaining how every card connects.

function DrawingModePlay(props: PlayModeProps) {
  return (
    <div className="flex flex-col gap-4">
      <CardTableTray
        title="Your 6 Visual Prompt Cards (1 from Every Deck)"
        subtitle="Include and connect every card in your illustration—you don't need to be a great artist, just clear & creative!"
        cards={props.session.selectedCards}
        cardChecks={props.cardChecks}
        focusCard={props.focusCard}
        removeCard={props.removeCard}
        swapCard={props.swapCard}
        canSwap
      />

      <DrawingCanvas
        initialDataUrl={props.session.drawingDataUrl}
        onChange={props.setDrawingDataUrl}
      />

      <WritingNotebook
        label="Story Description Underneath Your Drawing"
        notes={props.notes}
        setNotes={props.setNotes}
        placeholder="Explain what is happening in your drawing and how each of your 6 cards appears in the scene..."
        selectedCards={props.session.selectedCards}
        modeId="drawing"
        cefrLevel={props.cefrLevel}
        wordCount={props.wordCount}
        newWordsSinceLastCard={props.newWordsSinceLastCard}
        minNewWords={0}
        minHeightClass="min-h-[12rem]"
        onFinishStory={props.onFinishStory}
      />

      <CollapsibleModeGuide
        title="Drawing Mode Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}

// ── 7. ACTING MODE ──────────────────────────────────────────────────────────────
// Rulebook: Starter sets the scene. Every actor gets 1 Character + 1 State + 1 Phrase.
// When an actor uses their Phrase, roll the die -> live stage event!
// If "The End" rolls -> 30-second countdown finale!

interface ActorRole {
  id: string
  name: string
  character: Card
  state: Card
  phrase: Card
  phraseUsed: boolean
}

function pickCardByCat(cat: CardCategory, avoidIds: Set<string>): Card {
  const pool = allDeckCards.filter(c => c.category === cat)
  const fresh = pool.filter(c => !avoidIds.has(c.id))
  const src = fresh.length > 0 ? fresh : pool
  const picked = src[Math.floor(Math.random() * src.length)]
  avoidIds.add(picked.id)
  return picked
}

function ActingModePlay(props: PlayModeProps) {
  const [actors, setActors] = useState<ActorRole[]>(() => {
    const used = new Set(props.session.selectedCards.map(s => s.card.id))
    const initialChar =
      props.session.selectedCards.find(s => s.category === 'characters')?.card ??
      pickCardByCat('characters', used)
    const initialState =
      props.session.selectedCards.find(s => s.category === 'states')?.card ??
      pickCardByCat('states', used)
    const initialPhrase =
      props.session.selectedCards.find(s => s.category === 'phrases')?.card ??
      pickCardByCat('phrases', used)

    return [
      {
        id: 'actor-1',
        name: 'Actor 1',
        character: initialChar,
        state: initialState,
        phrase: initialPhrase,
        phraseUsed: false,
      },
      {
        id: 'actor-2',
        name: 'Actor 2',
        character: pickCardByCat('characters', used),
        state: pickCardByCat('states', used),
        phrase: pickCardByCat('phrases', used),
        phraseUsed: false,
      },
    ]
  })
  const [newActorName, setNewActorName] = useState('')
  const [stageAlert, setStageAlert] = useState<string>('')
  const [finaleSeconds, setFinaleSeconds] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)

  const starterCard = props.session.selectedCards.find(s => s.category === 'starters')

  useEffect(() => {
    if (finaleSeconds === null) return
    if (finaleSeconds <= 0) {
      soundService.playFanfare()
      return
    }
    timerRef.current = window.setTimeout(() => {
      soundService.playTick(finaleSeconds <= 10)
      setFinaleSeconds(s => (s !== null ? s - 1 : null))
    }, 1000)
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [finaleSeconds])

  function addActor() {
    const used = new Set(
      actors.flatMap(a => [a.character.id, a.state.id, a.phrase.id])
    )
    const label = newActorName.trim() || `Actor ${actors.length + 1}`
    soundService.playCardFlip()
    setActors(prev => [
      ...prev,
      {
        id: `actor-${Date.now()}`,
        name: label,
        character: pickCardByCat('characters', used),
        state: pickCardByCat('states', used),
        phrase: pickCardByCat('phrases', used),
        phraseUsed: false,
      },
    ])
    setNewActorName('')
  }

  function handleStageDie(face: DieFaceDefinition) {
    props.recordDiceRoll(face.id)
    setStageAlert(face.actingEvent)
    if (face.isTheEnd) {
      setFinaleSeconds(30)
      props.setNotes(appendNote(props.notes, '🎭 STAGE EVENT: The End rolled — 30-second finale!'))
    } else if (face.category) {
      const drawn = props.drawCard(face.category)
      props.setNotes(
        appendNote(
          props.notes,
          `🎭 STAGE EVENT (${face.label}): ${face.actingEvent}${
            drawn?.card.text ? ` → "${drawn.card.text}"` : ''
          }`
        )
      )
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 30-Second Finale Countdown Banner */}
      {finaleSeconds !== null && (
        <div
          className={`rounded-3xl px-6 py-4 flex items-center justify-between gap-4 flex-wrap border-4 animate-card-pop ${
            finaleSeconds === 0
              ? 'bg-ink text-amber-300 border-deck-object'
              : finaleSeconds <= 10
                ? 'bg-rose-700 text-white border-rose-300 animate-pulse'
                : 'bg-[#2B1C12] text-paper-50 border-deck-starter'
          }`}
        >
          <div>
            <p className="text-xs font-body font-extrabold uppercase tracking-widest opacity-80">
              🎭 Acting Finale Countdown
            </p>
            <p className="font-display text-2xl sm:text-3xl">
              {finaleSeconds === 0
                ? '🎬 CURTAIN CALL! Scene complete!'
                : `Finish the play in ${finaleSeconds}s!`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-4xl px-4 py-1 rounded-2xl bg-black/30">
              {String(finaleSeconds).padStart(2, '0')}s
            </span>
            <button
              type="button"
              onClick={() => setFinaleSeconds(null)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px] items-start">
        <div className="flex flex-col gap-4 min-w-0">
          {/* Scene Context Starter */}
          {starterCard && (
            <div className="rounded-3xl border-2 border-deck-starter bg-[#FDE9D5] p-4 flex items-center gap-4 flex-wrap sm:flex-nowrap">
              <CardDisplay
                card={starterCard.card}
                size="xs"
                onClick={() => props.focusCard(starterCard.card)}
              />
              <div className="flex-1">
                <span className="text-xs font-body font-extrabold uppercase tracking-wider text-deck-starter">
                  🎬 Scene Setting (Starter Card)
                </span>
                <p className="font-display text-2xl text-ink mt-1">
                  {starterCard.card.text}
                </p>
                <p className="text-xs font-body text-ink-light mt-1">
                  All actors share this place or opening situation!
                </p>
              </div>
            </div>
          )}

          {/* Actor Role Cards */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-xl text-ink">
                🎭 Cast &amp; Secret Role Cards ({actors.length} actors)
              </h2>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newActorName}
                  onChange={e => setNewActorName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addActor()}
                  placeholder="Add actor name..."
                  className="px-3 py-1.5 rounded-full border-2 border-paper-200 bg-white text-xs font-body"
                />
                <button type="button" onClick={addActor} className="btn-secondary text-xs py-1.5 px-3.5">
                  + Deal Actor
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {actors.map(actor => (
                <div
                  key={actor.id}
                  className="storybook-surface rounded-3xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg text-ink">{actor.name}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setActors(prev =>
                          prev.map(a =>
                            a.id === actor.id ? { ...a, phraseUsed: !a.phraseUsed } : a
                          )
                        )
                        soundService.playSparkle()
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-body font-extrabold border transition-all ${
                        actor.phraseUsed
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-paper-100 text-ink border-paper-300 hover:bg-paper-200'
                      }`}
                    >
                      {actor.phraseUsed ? '✓ Phrase Said!' : '💬 Mark Phrase Used'}
                    </button>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    <CardDisplay
                      card={actor.character}
                      size="xs"
                      onClick={() => props.focusCard(actor.character)}
                    />
                    <CardDisplay
                      card={actor.state}
                      size="xs"
                      onClick={() => props.focusCard(actor.state)}
                    />
                    <CardDisplay
                      card={actor.phrase}
                      size="xs"
                      onClick={() => props.focusCard(actor.phrase)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <WritingNotebook
            label="Stage Script & Improv Notes"
            notes={props.notes}
            setNotes={props.setNotes}
            placeholder="Jot down dialogue, stage directions, or write up the scene after performing..."
            selectedCards={props.session.selectedCards}
            modeId="acting"
            cefrLevel={props.cefrLevel}
            wordCount={props.wordCount}
            newWordsSinceLastCard={props.newWordsSinceLastCard}
            minNewWords={0}
            minHeightClass="min-h-[12rem]"
            onFinishStory={props.onFinishStory}
          />
        </div>

        <aside className="storybook-surface rounded-4xl p-4 flex flex-col gap-3.5">
          <div className="text-center">
            <h3 className="font-display text-lg text-ink">Live Stage Die</h3>
            <p className="text-xs font-body text-ink-muted">
              Every time an actor says their exact Phrase, roll the die!
            </p>
          </div>

          <Dice3D
            onRollResult={handleStageDie}
            history={props.session.diceHistory}
            buttonLabel="Phrase Used! Roll Stage Die"
          />

          {stageAlert && (
            <div className="rounded-2xl bg-[#EFEAF6] border-2 border-deck-phrase p-3 text-xs font-body font-extrabold text-[#4C366B] animate-card-pop">
              ⚡ {stageAlert}
            </div>
          )}

          {props.session.selectedCards.length > 4 && (
            <div className="border-t border-paper-200 pt-3">
              <p className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted mb-2">
                Stage Twist Cards Drawn
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {props.session.selectedCards.slice(4).map((sc, i) => (
                  <CardDisplay
                    key={`${sc.card.id}-${i}`}
                    card={sc.card}
                    size="xs"
                    onClick={() => props.focusCard(sc.card)}
                  />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <CollapsibleModeGuide
        title="Acting Mode Rules"
        instructions={props.mode?.instructions ?? []}
        constraints={props.session.constraints}
      />
    </div>
  )
}
