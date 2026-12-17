import React, { useState } from 'react'
import type { Card, CardCategory } from '../../types'
import type { PlayModeProps } from './playTypes'
import {
  ALL_CARD_CATEGORIES,
  CATEGORY_LABELS,
  IngredientsRow,
  InstructionList,
  ModePanel,
  SideControls,
  SmallActionButton,
  StoryTextarea,
  appendNote,
  firstCard,
  type IngredientSlotSpec,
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

// ── Shared layout for every play mode ───────────────────────────────────────────
// Row 1 (left):  Story Ingredients — horizontal band of card slots.
// Row 2 (left):  Story Draft — full-width writing area.
// Right column:  dice + add-card buttons (all modes), then mode-specific panels.
// Bottom:        the mode flow (numbered instructions), full width.

interface PlayModeLayoutProps {
  ingredients: React.ReactNode
  controls: React.ReactNode
  draft: React.ReactNode
  flow: React.ReactNode
  extra?: React.ReactNode
}

function PlayModeLayout({ ingredients, controls, draft, flow, extra }: PlayModeLayoutProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[1.6fr_0.65fr]">
        <div className="flex flex-col gap-4 min-w-0">
          {ingredients}
          {draft}
        </div>
        <div className="flex flex-col gap-4 min-w-0">
          {controls}
          {extra}
        </div>
      </div>
      {flow}
    </div>
  )
}

function slotsFor(categories: CardCategory[], helpers?: Partial<Record<CardCategory, string>>, titles?: Partial<Record<CardCategory, string>>): IngredientSlotSpec[] {
  return categories.map(category => ({
    category,
    helper: helpers?.[category],
    title: titles?.[category],
  }))
}

// ── Solo ────────────────────────────────────────────────────────────────────────

function SoloModePlay(props: PlayModeProps) {
  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          slots={slotsFor(ALL_CARD_CATEGORIES, {
            starters: 'Opening idea',
            characters: 'Main person or creature',
            objects: 'Make it important',
            states: 'Show it in action',
            phrases: 'Use the exact words',
            plot_twists: 'Change direction',
          })}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="My Story Draft"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Write the story from beginning to ending. Try short, clear A2 sentences."
          minHeightClass="h-56"
        />
      }
      flow={<InstructionList title="Solo Flow" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Pass-Along ──────────────────────────────────────────────────────────────────

function PassAlongModePlay(props: PlayModeProps) {
  const [studentName, setStudentName] = useState('')
  const [students, setStudents] = useState(['Student 1', 'Student 2', 'Student 3'])
  const [activeIndex, setActiveIndex] = useState(0)
  const [round, setRound] = useState(1)
  const activeStudent = students[activeIndex] ?? 'Student 1'

  function addStudent() {
    const name = studentName.trim()
    if (!name) return
    setStudents([...students, name])
    setStudentName('')
  }

  function nextTurn() {
    const next = (activeIndex + 1) % students.length
    setActiveIndex(next)
    if (next === 0) setRound(round + 1)
  }

  function addTurnFrame() {
    props.setNotes(appendNote(props.notes, `Round ${round} - ${activeStudent}: `))
    nextTurn()
  }

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Pass-Along Cards"
          slots={slotsFor(['starters', 'phrases', 'characters', 'objects'], undefined, {
            starters: 'First Student Opens',
            phrases: 'Must-Say Phrase',
            characters: 'Shared Character',
            objects: 'Story Baton',
          })}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="Shared Story So Far"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Each student adds one sentence or short part. Keep the same story going."
          minHeightClass="h-64"
        />
      }
      extra={
        <ModePanel title="Turn Order">
          <div className="rounded-3xl bg-white border-2 border-paper-200 p-4 flex flex-col gap-2">
            <span className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">Now speaking</span>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-display text-3xl text-ink leading-tight">{activeStudent}</p>
                <p className="text-sm text-ink-muted font-body">Round {round}</p>
              </div>
              <SmallActionButton onClick={nextTurn}>Next Turn</SmallActionButton>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              value={studentName}
              onChange={e => setStudentName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addStudent()}
              placeholder="Add student"
              className="min-w-0 flex-1 px-3 py-2 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-machine-orange"
            />
            <SmallActionButton onClick={addStudent}>Add</SmallActionButton>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {students.map((student, index) => (
              <button
                key={`${student}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`rounded-2xl border-2 px-3 py-2 text-left font-body text-sm transition-all ${index === activeIndex ? 'bg-machine-orange text-white border-machine-orange' : 'bg-white text-ink border-paper-200 hover:bg-paper-50'}`}
              >
                <span className="font-extrabold">{index + 1}. {student}</span>
              </button>
            ))}
          </div>

          <SmallActionButton onClick={addTurnFrame}>Add Turn Line to Story</SmallActionButton>
        </ModePanel>
      }
      flow={<InstructionList title="Group Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Echo ────────────────────────────────────────────────────────────────────────

function EchoModePlay(props: PlayModeProps) {
  const [echoLine, setEchoLine] = useState('')
  const [echoCount, setEchoCount] = useState(1)
  const phraseCard = firstCard(props.selectedCardsByCategory, 'phrases')

  function addEchoTurn(kind: 'repeat' | 'detail') {
    const line = echoLine.trim() || (phraseCard?.text ? `I remember: "${phraseCard.text}"` : 'I remember the story.')
    const label = kind === 'repeat' ? 'Repeat' : 'Repeat and add'
    props.setNotes(appendNote(props.notes, `Echo ${echoCount} - ${label}: ${line}`))
    setEchoCount(echoCount + 1)
    setEchoLine('')
  }

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Memory Cards"
          slots={slotsFor(['characters', 'objects', 'phrases'])}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="Echo Chain Memory"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Record what the class repeated and what each student added."
          minHeightClass="h-64"
        />
      }
      extra={
        <ModePanel title="Oral Echo Loop">
          <div className="rounded-3xl border-2 border-rose-200 bg-rose-50 p-4">
            <p className="text-xs font-body font-extrabold text-rose-700 uppercase tracking-wide">Say, remember, add</p>
            <p className="font-display text-2xl text-ink leading-tight mt-1">
              {phraseCard?.text ? `"${phraseCard.text}"` : 'Choose a phrase, then echo it.'}
            </p>
          </div>

          <input
            value={echoLine}
            onChange={e => setEchoLine(e.target.value)}
            placeholder="Simple sentence to echo..."
            className="w-full px-4 py-3 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-machine-orange"
          />

          <div className="grid grid-cols-2 gap-2">
            <SmallActionButton onClick={() => addEchoTurn('repeat')}>Repeat</SmallActionButton>
            <SmallActionButton onClick={() => addEchoTurn('detail')}>Repeat + Detail</SmallActionButton>
          </div>
        </ModePanel>
      }
      flow={<InstructionList title="Echo Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Reverse Ending ──────────────────────────────────────────────────────────────

function ReverseEndingModePlay(props: PlayModeProps) {
  const [ending, setEnding] = useState('')

  function pinEnding() {
    const finalLine = ending.trim()
    if (!finalLine) return
    props.setNotes(appendNote(props.notes, `ENDING FIRST: ${finalLine}\n\nBecause...\nBefore that...\nAt the beginning...`))
    setEnding('')
  }

  const slots: IngredientSlotSpec[] = [
    { category: 'plot_twists', title: 'Ending Card', helper: 'This card stays fixed.', locked: true },
    { category: 'states', title: 'Ending State', helper: 'This state stays fixed.', locked: true },
    ...slotsFor(['characters', 'objects', 'phrases', 'starters']),
  ]

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Ending + Story Cards"
          slots={slots}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          categories={['characters', 'objects', 'phrases', 'starters']}
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="How Did It Happen?"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Explain the causes backward, then turn it into a story the class can follow."
          minHeightClass="h-56"
        />
      }
      extra={
        <ModePanel title="Start With the Ending">
          <textarea
            value={ending}
            onChange={e => setEnding(e.target.value)}
            placeholder="Write the final scene first. Example: At last, the door opened and everyone laughed."
            className="w-full h-32 px-4 py-3 rounded-2xl border-2 border-orange-200 bg-orange-50 font-body text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange resize-none"
          />
          <SmallActionButton onClick={pinEnding} disabled={!ending.trim()}>Pin Ending to Notes</SmallActionButton>
        </ModePanel>
      }
      flow={<InstructionList title="Reverse Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Free ────────────────────────────────────────────────────────────────────────

function FreeModePlay(props: PlayModeProps) {
  const [format, setFormat] = useState<'tell' | 'write' | 'draw' | 'act'>('tell')

  function makeSandboxPrompt() {
    const cards = props.sortedSelectedCards.slice(0, 4).map(({ card }) => describeCard(card)).join(', ')
    props.setNotes(appendNote(props.notes, `Free ${format} prompt: Use ${cards || 'any two cards'} in any order. Add one surprising detail.`))
  }

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Prompt Pool"
          slots={slotsFor(ALL_CARD_CATEGORIES)}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="Free Creation Notes"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Tell, write, draw, or act. This space can be a plan, a story, or teacher notes."
          minHeightClass="h-52"
        />
      }
      extra={
        <ModePanel title="Sandbox Controls">
          <div className="grid grid-cols-4 gap-2">
            {(['tell', 'write', 'draw', 'act'] as const).map(option => (
              <button
                key={option}
                type="button"
                onClick={() => setFormat(option)}
                className={`rounded-2xl border-2 px-2 py-3 font-body font-extrabold text-sm capitalize transition-all ${format === option ? 'bg-machine-orange border-machine-orange text-white' : 'bg-white border-paper-200 text-ink hover:bg-paper-50'}`}
              >
                {option}
              </button>
            ))}
          </div>
          <SmallActionButton onClick={makeSandboxPrompt}>Generate Sandbox Prompt</SmallActionButton>
          <p className="text-xs text-ink-muted font-body leading-snug">Use at least two cards, then choose your own path.</p>
        </ModePanel>
      }
      flow={<InstructionList title="Free Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Drawing ─────────────────────────────────────────────────────────────────────

function DrawingModePlay(props: PlayModeProps) {
  const [sceneDetail, setSceneDetail] = useState('')
  const [labels, setLabels] = useState('')

  function composeDrawingPrompt() {
    const character = describeCard(firstCard(props.selectedCardsByCategory, 'characters'))
    const object = describeCard(firstCard(props.selectedCardsByCategory, 'objects'))
    const state = describeCard(firstCard(props.selectedCardsByCategory, 'states'))
    const detail = sceneDetail.trim() || 'one important moment'
    const labelText = labels.trim() ? ` Add labels for: ${labels.trim()}.` : ''
    props.setNotes(appendNote(props.notes, `Drawing prompt: Draw ${detail} with ${character}, ${object}, and ${state}.${labelText}\nExplanation: In my picture, ...`))
  }

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Visual Prompt Cards"
          slots={slotsFor(['characters', 'objects', 'states'], undefined, {
            characters: 'Who is in it?',
            objects: 'What matters?',
            states: 'What can we see?',
          })}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="Picture Explanation"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Explain the drawing: who is there, what is happening, and how each card appears."
          minHeightClass="h-44"
        />
      }
      extra={
        <ModePanel title="Picture Composition Board">
          <div className="grid gap-2">
            <input
              value={sceneDetail}
              onChange={e => setSceneDetail(e.target.value)}
              placeholder="Scene moment to draw"
              className="px-4 py-3 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-machine-orange"
            />
            <input
              value={labels}
              onChange={e => setLabels(e.target.value)}
              placeholder="Labels or words to include"
              className="px-4 py-3 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink focus:outline-none focus:border-machine-orange"
            />
          </div>
          <SmallActionButton onClick={composeDrawingPrompt}>Build Drawing Prompt</SmallActionButton>
        </ModePanel>
      }
      flow={<InstructionList title="Drawing Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

// ── Acting ──────────────────────────────────────────────────────────────────────

function ActingModePlay(props: PlayModeProps) {
  const stageEvents = [
    'The object suddenly becomes important.',
    'The character must say the phrase exactly.',
    'Freeze. Show the state with your face and body.',
    'A plot twist changes what everyone wants.',
  ]
  const [eventIndex, setEventIndex] = useState(0)
  const currentEvent = stageEvents[eventIndex % stageEvents.length]

  function fireSceneEvent() {
    props.setNotes(appendNote(props.notes, `Scene event: ${currentEvent}`))
    setEventIndex(eventIndex + 1)
  }

  return (
    <PlayModeLayout
      ingredients={
        <IngredientsRow
          title="Stage Setup"
          slots={slotsFor(['starters', 'characters', 'states', 'phrases', 'objects', 'plot_twists'], undefined, {
            starters: 'Opening Cue',
            characters: 'Actor / Role',
            states: 'Body / Voice State',
            phrases: 'Exact Line',
            objects: 'Prop',
            plot_twists: 'Scene Twist',
          })}
          cardsByCategory={props.selectedCardsByCategory}
          focusCard={props.focusCard}
          drawCard={props.drawCard}
          removeCard={props.removeCard}
        />
      }
      controls={
        <SideControls
          drawCard={props.drawCard}
          openDice={props.openDice}
          reshuffle={props.reshuffle}
        />
      }
      draft={
        <StoryTextarea
          label="Scene Script"
          notes={props.notes}
          setNotes={props.setNotes}
          placeholder="Write roles, lines, actions, and stage directions. Remember to use the phrase exactly."
          minHeightClass="h-56"
        />
      }
      extra={
        <ModePanel title="Scene Trigger">
          <div className="rounded-3xl border-2 border-violet-200 bg-violet-50 p-4">
            <p className="text-xs font-body font-extrabold text-violet-700 uppercase tracking-wide">Next event</p>
            <p className="font-display text-2xl text-ink leading-tight mt-1">{currentEvent}</p>
          </div>
          <SmallActionButton onClick={fireSceneEvent}>Trigger Event</SmallActionButton>
        </ModePanel>
      }
      flow={<InstructionList title="Acting Rules" instructions={props.mode?.instructions ?? []} />}
    />
  )
}

function describeCard(card: Card | null): string {
  if (!card) return 'a missing card'
  return card.text ? `the ${CATEGORY_LABELS[card.category]} "${card.text}"` : `the ${CATEGORY_LABELS[card.category]} card`
}
