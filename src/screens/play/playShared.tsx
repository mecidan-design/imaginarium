import React, { useState } from 'react'
import { CardDisplay, DeckStackButton } from '../../components/CardDisplay'
import { StorySparkButton } from '../../components/StorySparkButton'
import { DECK_THEMES } from '../../config/theme'
import type {
  Card,
  CardCategory,
  CardUsageCheck,
  CefrLevel,
  GameModeId,
  SelectedCard,
  StoryGenreId,
} from '../../types'

export const ALL_CARD_CATEGORIES: CardCategory[] = [
  'starters',
  'characters',
  'objects',
  'phrases',
  'states',
  'plot_twists',
]

export function appendNote(notes: string, nextBlock: string): string {
  const trimmed = nextBlock.trim()
  if (!trimmed) return notes
  return notes.trim() ? `${notes.trim()}\n\n${trimmed}` : trimmed
}

/** Interactive horizontal tabletop tray showing ALL drawn cards with live usage checks */
interface CardTableTrayProps {
  title?: string
  subtitle?: string
  cards: SelectedCard[]
  cardChecks: CardUsageCheck[]
  focusCard: (card: Card) => void
  removeCard?: (cardId: string) => void
  holdCard?: (selected: SelectedCard) => void
  swapCard?: (cardId: string) => void
  lockedIds?: Set<string>
  canHold?: boolean
  canSwap?: boolean
  heldCard?: SelectedCard | null
  onReleaseHeld?: () => void
}

export function CardTableTray({
  title = 'Cards on the Table',
  subtitle,
  cards,
  cardChecks,
  focusCard,
  removeCard,
  holdCard,
  swapCard,
  lockedIds,
  canHold = false,
  canSwap = false,
  heldCard,
  onReleaseHeld,
}: CardTableTrayProps) {
  const checkMap = new Map(cardChecks.map(c => [c.cardId, c]))

  return (
    <section className="tabletop-felt rounded-4xl p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h2 className="font-display text-lg sm:text-xl text-ink leading-tight">{title}</h2>
          {subtitle && <p className="text-xs font-body text-ink-muted mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 text-xs font-body font-extrabold">
          <span className="px-2.5 py-1 rounded-full bg-paper-50 border border-paper-300 text-ink">
            🃏 {cards.length} {cards.length === 1 ? 'card' : 'cards'}
          </span>
          {cardChecks.length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800">
              ✓ {cardChecks.filter(c => c.detected).length}/{cardChecks.length} woven in
            </span>
          )}
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="py-8 text-center text-sm font-body text-ink-muted">
          Roll the Story Die or tap any deck to deal cards onto the table!
        </div>
      ) : (
        <div className="flex gap-3.5 overflow-x-auto pb-2 pt-2 px-1 scroll-area">
          {cards.map((selected, idx) => {
            const check = checkMap.get(selected.card.id)
            const isLocked = lockedIds?.has(selected.card.id) ?? false
            const allowHoldHere = canHold && !isLocked && selected.category !== 'starters'
            return (
              <CardDisplay
                key={`${selected.card.id}-${idx}`}
                card={selected.card}
                size="sm"
                revealOnMount
                usedInStory={Boolean(check?.detected)}
                exactMatch={check?.exactMatch}
                locked={isLocked}
                onClick={() => focusCard(selected.card)}
                onRemove={removeCard ? () => removeCard(selected.card.id) : undefined}
                onHold={allowHoldHere && holdCard ? () => holdCard(selected) : undefined}
                onSwap={canSwap && !isLocked && swapCard ? () => swapCard(selected.card.id) : undefined}
              />
            )
          })}
        </div>
      )}

      {/* 1× Hold Pocket (Solo Mode rule from manual) */}
      {heldCard && onReleaseHeld && (
        <div className="rounded-2xl bg-paper-50/95 border-2 border-dashed border-deck-object px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 text-xs font-body">
            <span className="text-lg">📌</span>
            <div>
              <p className="font-extrabold text-ink">
                Hold Pocket (1× used):{' '}
                <span className="text-deck-starter">
                  {DECK_THEMES[heldCard.category].emoji} {heldCard.card.text ?? heldCard.category}
                </span>
              </p>
              <p className="text-ink-muted">Bring this saved card back to the table whenever you&apos;re ready.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReleaseHeld}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            ↩ Return to Table
          </button>
        </div>
      )}
    </section>
  )
}

/** Stacked 6-deck drawer strip */
export function DeckDrawerGrid({
  categories = ALL_CARD_CATEGORIES,
  selectedCards,
  onDraw,
  highlightAll = false,
  title = 'Draw from a Deck',
}: {
  categories?: CardCategory[]
  selectedCards: SelectedCard[]
  onDraw: (category: CardCategory) => void
  highlightAll?: boolean
  title?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
        {title}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
        {categories.map(cat => (
          <DeckStackButton
            key={cat}
            category={cat}
            count={selectedCards.filter(s => s.category === cat).length}
            highlight={highlightAll}
            onDraw={() => onDraw(cat)}
          />
        ))}
      </div>
    </div>
  )
}

/** Storybook Parchment Writing Desk with live word goal, card checks, and ✦✦✦ Creative Spark */
interface WritingNotebookProps {
  label: string
  notes: string
  setNotes: (notes: string) => void
  placeholder: string
  selectedCards: SelectedCard[]
  modeId: GameModeId
  cefrLevel: CefrLevel
  genres?: StoryGenreId[]
  wordCount: number
  newWordsSinceLastCard: number
  minNewWords?: number
  minHeightClass?: string
  onFinishStory: () => void
}

export function WritingNotebook({
  label,
  notes,
  setNotes,
  placeholder,
  selectedCards,
  modeId,
  cefrLevel,
  genres,
  wordCount,
  newWordsSinceLastCard,
  minNewWords = 5,
  minHeightClass = 'min-h-[16rem]',
  onFinishStory,
}: WritingNotebookProps) {
  const metWordRule = newWordsSinceLastCard >= minNewWords

  return (
    <section className="storybook-surface rounded-4xl p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="font-display text-xl text-ink">{label}</h2>
        <div className="flex items-center gap-2 flex-wrap text-xs font-body font-extrabold">
          <span className="px-2.5 py-1 rounded-full bg-paper-100 border border-paper-300 text-ink">
            📝 {wordCount} words
          </span>
          {minNewWords > 0 && (
            <span
              className={`px-2.5 py-1 rounded-full border transition-colors ${
                metWordRule
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
              title="Invent new words after each card—repeating card text doesn't count!"
            >
              {metWordRule
                ? `✓ +${newWordsSinceLastCard} new words`
                : `✍️ +${newWordsSinceLastCard}/${minNewWords} new words for latest card`}
            </span>
          )}
        </div>
      </div>

      {/* Creative Spark ✦✦✦ button + tray */}
      <StorySparkButton
        storyText={notes}
        selectedCards={selectedCards}
        modeId={modeId}
        level={cefrLevel}
        genres={genres}
        onInsertSpark={spark => setNotes(appendNote(notes, `[Idea: ${spark}]\n`))}
      />

      {/* Parchment writing area */}
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${minHeightClass} px-4 py-3 rounded-2xl border-2 border-paper-200 story-parchment font-body text-base text-ink placeholder-ink-muted/70 focus:outline-none focus:border-deck-starter transition-colors resize-y`}
      />

      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        <p className="text-xs font-body text-ink-muted">
          Auto-saved locally · Tap any card above for its rule &amp; prompt hint
        </p>
        <button
          type="button"
          onClick={onFinishStory}
          disabled={wordCount < 5}
          className="btn-primary text-sm py-2.5 px-5 disabled:opacity-45 disabled:cursor-not-allowed"
          title={wordCount < 5 ? 'Write at least a sentence to evaluate your story!' : 'Evaluate your story & unlock medals'}
        >
          🏆 Finish &amp; Rate My Story
        </button>
      </div>
    </section>
  )
}

/** Collapsible compact How-to-Play rulebook card */
export function CollapsibleModeGuide({
  title,
  instructions,
  constraints,
}: {
  title: string
  instructions: string[]
  constraints: string[]
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="storybook-surface rounded-3xl p-4">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <span className="font-display text-base text-ink flex items-center gap-2">
          <span>📜</span> {title} &amp; Active Card Rules ({constraints.length})
        </span>
        <span className="text-xs font-body font-extrabold text-ink-muted">
          {open ? 'Hide ▴' : 'Show ▾'}
        </span>
      </button>

      {open && (
        <div className="mt-3 pt-3 border-t border-paper-200 grid gap-4 md:grid-cols-2">
          <ol className="flex flex-col gap-2 text-xs font-body text-ink-light">
            {instructions.map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-deck-starter text-white font-display flex items-center justify-center text-[0.68rem] flex-shrink-0">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <ul className="flex flex-col gap-1.5 text-xs font-body text-ink-light">
            {constraints.map((c, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-deck-object">✦</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
