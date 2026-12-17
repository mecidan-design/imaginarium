import React, { useState } from 'react'
import { CardDisplay } from '../../components/CardDisplay'
import { CategoryBadge } from '../../components/CategoryBadge'
import { resolveCardImage } from '../../services/cardImages'
import type { Card, CardCategory, SelectedCard } from '../../types'

export const CARD_DISPLAY_ORDER: CardCategory[] = [
  'starters',
  'characters',
  'states',
  'phrases',
  'objects',
  'plot_twists',
]

export const ALL_CARD_CATEGORIES: CardCategory[] = [
  'starters',
  'characters',
  'objects',
  'phrases',
  'plot_twists',
  'states',
]

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  starters: 'Starter',
  characters: 'Character',
  objects: 'Object',
  phrases: 'Phrase',
  plot_twists: 'Plot Twist',
  states: 'State',
}

export const CATEGORY_EMOJIS: Record<CardCategory, string> = {
  starters: '🌟',
  characters: '🐾',
  objects: '📦',
  phrases: '💬',
  plot_twists: '⚡',
  states: '✨',
}

export const MODE_MARK: Record<string, string> = {
  solo: 'Solo',
  pass_along: 'Pass',
  echo: 'Echo',
  reverse_ending: 'Reverse',
  free: 'Free',
  drawing: 'Draw',
  acting: 'Act',
}

export function sortSelectedCards(cards: SelectedCard[]): SelectedCard[] {
  return [...cards].sort((a, b) => {
    const aIndex = CARD_DISPLAY_ORDER.indexOf(a.category)
    const bIndex = CARD_DISPLAY_ORDER.indexOf(b.category)
    return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex)
  })
}

export function groupSelectedCards(cards: SelectedCard[]): Record<CardCategory, SelectedCard[]> {
  return CARD_DISPLAY_ORDER.reduce((groups, category) => {
    groups[category] = cards.filter(selected => selected.category === category)
    return groups
  }, {} as Record<CardCategory, SelectedCard[]>)
}

export function getConstraintMarker(text: string): string {
  const lower = text.toLowerCase()
  if (lower.includes('title')) return 'Title'
  if (lower.includes('phrase') || lower.includes('exactly')) return 'Say'
  if (lower.includes('starter') || lower.includes('opening')) return 'Open'
  if (lower.includes('object')) return 'Object'
  if (lower.includes('state') || lower.includes('show')) return 'Show'
  if (lower.includes('twist') || lower.includes('change')) return 'Twist'
  if (lower.includes('wild') || lower.includes('blank')) return 'Wild'
  if (lower.includes('avoid') || lower.includes('death')) return 'Care'
  return 'Rule'
}

export function firstCard(cardsByCategory: Record<CardCategory, SelectedCard[]>, category: CardCategory): Card | null {
  return cardsByCategory[category]?.[0]?.card ?? null
}

export function appendNote(notes: string, nextBlock: string): string {
  const trimmed = nextBlock.trim()
  if (!trimmed) return notes
  return notes.trim() ? `${notes.trim()}\n\n${trimmed}` : trimmed
}

interface TitleFieldProps {
  label?: string
  title: string
  setTitle: (title: string) => void
  placeholder: string
}

export function TitleField({ label = 'Story Title', title, setTitle, placeholder }: TitleFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
        {label}
      </label>
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-display text-lg text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors"
        maxLength={80}
      />
    </div>
  )
}

interface StoryIdentityFieldsProps {
  title: string
  setTitle: (title: string) => void
  titlePlaceholder: string
  studentName: string
  setStudentName: (studentName: string) => void
  studentPlaceholder?: string
}

export function StoryIdentityFields({
  title,
  setTitle,
  titlePlaceholder,
  studentName,
  setStudentName,
  studentPlaceholder = "Write the student's name...",
}: StoryIdentityFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
          Story Title
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={titlePlaceholder}
          className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-display text-lg text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors"
          maxLength={80}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">
          Student's name
        </label>
        <input
          type="text"
          value={studentName}
          onChange={e => setStudentName(e.target.value)}
          placeholder={studentPlaceholder}
          className="w-full px-4 py-2.5 rounded-2xl border-2 border-paper-200 bg-white font-display text-lg text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors"
          maxLength={80}
        />
      </div>
    </div>
  )
}

interface StoryTextareaProps {
  label: string
  notes: string
  setNotes: (notes: string) => void
  placeholder: string
  minHeightClass?: string
}

export function StoryTextarea({ label, notes, setNotes, placeholder, minHeightClass = 'h-40' }: StoryTextareaProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="section-title">{label}</h2>
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${minHeightClass} px-4 py-3 rounded-2xl border-2 border-paper-200 bg-white font-body text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-machine-orange transition-colors resize-none`}
      />
    </div>
  )
}

interface SelectedCardRailProps {
  title: string
  selectedCards: SelectedCard[]
  removeCard: (cardId: string) => void
  focusCard: (card: Card) => void
  helper?: string
  size?: 'sm' | 'md' | 'lg'
}

export function SelectedCardRail({ title, selectedCards, removeCard, focusCard, helper, size = 'lg' }: SelectedCardRailProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="section-title">{title}</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scroll-area" style={{ scrollSnapType: 'x mandatory' }}>
        {selectedCards.map(({ card }) => (
          <div key={card.id} style={{ scrollSnapAlign: 'start' }} className="relative flex-shrink-0 pt-2 pr-2">
            <button
              type="button"
              onClick={() => removeCard(card.id)}
              className="absolute right-0 top-0 z-20 w-8 h-8 rounded-full bg-rose-600 text-white border-2 border-white shadow-lg flex items-center justify-center font-body font-extrabold text-lg leading-none hover:bg-rose-700 active:scale-95 transition-all"
              aria-label={`Remove ${card.id}`}
              title="Remove card"
            >
              x
            </button>
            <CardDisplay card={card} size={size} onClick={() => focusCard(card)} />
          </div>
        ))}
      </div>
      {helper && <p className="text-xs text-ink-muted text-center">{helper}</p>}
    </div>
  )
}

interface CardSlotProps {
  category: CardCategory
  cardsByCategory: Record<CardCategory, SelectedCard[]>
  focusCard: (card: Card) => void
  drawCard?: (category: CardCategory) => void
  removeCard?: (cardId: string) => void
  title?: string
  helper?: string
  accentClass?: string
  locked?: boolean
  compact?: boolean
}

export function CardSlot({ category, cardsByCategory, focusCard, drawCard, removeCard, title, helper, accentClass = 'border-paper-200 bg-white', locked = false, compact = false }: CardSlotProps) {
  const selected = cardsByCategory[category]?.[0]
  const slotMinHeight = compact ? 'min-h-[12.5rem]' : 'min-h-[17rem]'

  return (
    <div className={`rounded-3xl border-2 ${accentClass} p-3 flex flex-col gap-2 ${slotMinHeight}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">{title ?? CATEGORY_LABELS[category]}</span>
          <CategoryBadge category={category} size="sm" />
        </div>
        {selected && locked && (
          <span className="rounded-full bg-ink text-white px-2 py-1 text-[0.62rem] font-body font-extrabold uppercase tracking-wide">
            Fixed
          </span>
        )}
        {selected && removeCard && !locked && (
          <button
            type="button"
            onClick={() => removeCard(selected.card.id)}
            className="w-7 h-7 rounded-full bg-rose-100 text-rose-700 border border-rose-200 font-body font-extrabold hover:bg-rose-200 active:scale-95"
            aria-label={`Remove ${selected.card.id}`}
          >
            x
          </button>
        )}
      </div>
      {selected ? (
        <div className="flex flex-1 items-center justify-center">
          <SlotCardImage card={selected.card} onClick={() => focusCard(selected.card)} compact={compact} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => drawCard?.(category)}
          disabled={locked || !drawCard}
          className="flex-1 rounded-2xl border-2 border-dashed border-paper-300 bg-paper-50 text-ink-muted font-body font-extrabold text-sm hover:bg-paper-100 active:scale-95 transition-all"
        >
          {locked ? 'Fixed Card' : `Add ${CATEGORY_LABELS[category]}`}
        </button>
      )}
      {helper && <p className="text-xs text-ink-muted font-body leading-snug">{helper}</p>}
    </div>
  )
}

function SlotCardImage({ card, onClick, compact = false }: { card: Card; onClick: () => void; compact?: boolean }) {
  const [imgError, setImgError] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${compact ? 'h-[10rem]' : 'h-[16rem]'} w-full rounded-3xl border-2 border-paper-200 bg-white shadow-card overflow-hidden flex items-center justify-center active:scale-95 transition-all`}
      aria-label={`Open ${card.id}`}
    >
      {!imgError ? (
        <img
          src={resolveCardImage(card.image)}
          alt={card.text ?? `${CATEGORY_LABELS[card.category]} card`}
          className="w-full h-full object-contain"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 p-4 text-center text-ink-muted">
          <span className="text-4xl">{CATEGORY_EMOJIS[card.category]}</span>
          <span className="font-body text-sm font-extrabold">{card.id}</span>
        </div>
      )}
    </button>
  )
}

interface AddCardGridProps {
  categories?: CardCategory[]
  drawCard: (category: CardCategory) => void
  openDice?: () => void
  reshuffle?: () => Promise<void>
  title?: string
  compact?: boolean
}

export function AddCardGrid({ categories = ALL_CARD_CATEGORIES, drawCard, openDice, reshuffle, title = 'Add Cards', compact = false }: AddCardGridProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className={compact ? 'font-display text-lg text-ink' : 'section-title'}>{title}</h2>
      <div className="flex flex-col sm:flex-row gap-3">
        {openDice && (
          <button
            type="button"
            onClick={openDice}
            className="flex-shrink-0 sm:w-32 min-h-[5rem] rounded-3xl border-4 border-amber-300 bg-amber-100 text-amber-900 shadow-warm flex flex-col items-center justify-center gap-1 font-body font-extrabold hover:bg-amber-200 active:scale-95 transition-all"
            aria-label="Roll the dice"
          >
            <span className="text-3xl leading-none">🎲</span>
            <span className="text-xs leading-tight tracking-wide">ROLL</span>
          </button>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 content-start flex-1">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => drawCard(category)}
              className="inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-2xl border-2 border-paper-200 bg-white font-body font-extrabold text-sm text-ink transition-all active:scale-95 hover:bg-paper-50 shadow-sm"
            >
              <span aria-hidden="true">{CATEGORY_EMOJIS[category]}</span>
              <span>{CATEGORY_LABELS[category]}</span>
            </button>
          ))}
        </div>
      </div>
      {reshuffle && (
        <button
          onClick={reshuffle}
          className="self-start text-xs bg-paper-200 text-ink-muted px-3 py-1.5 rounded-full font-body font-extrabold hover:bg-paper-300 transition-colors active:scale-95 mt-1"
        >
          Reshuffle All
        </button>
      )}
    </div>
  )
}

export function InstructionList({ title, instructions }: { title: string; instructions: string[] }) {
  return (
    <div className="paper-panel flex flex-col gap-3">
      <h2 className="section-title text-lg">{title}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {instructions.map((instruction, index) => (
          <div key={instruction} className="rounded-2xl bg-white border-2 border-paper-200 p-3 min-h-[7rem]">
            <span className="w-8 h-8 rounded-full bg-machine-orange text-white font-display flex items-center justify-center">{index + 1}</span>
            <p className="font-display text-lg text-ink mt-2 leading-tight">{getInstructionTitle(instruction, index)}</p>
            <p className="text-xs text-ink-muted font-body leading-snug mt-1">{instruction}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function getInstructionTitle(instruction: string, index: number): string {
  const lower = instruction.toLowerCase()
  if (lower.includes('title')) return 'Title'
  if (lower.includes('first') || lower.includes('start') || lower.includes('starter')) return 'Start'
  if (lower.includes('next') || lower.includes('adds') || lower.includes('adds one')) return 'Turn'
  if (lower.includes('repeat')) return 'Echo'
  if (lower.includes('backward') || lower.includes('explain what happened')) return 'Why'
  if (lower.includes('ending')) return 'Ending'
  if (lower.includes('draw')) return 'Draw'
  if (lower.includes('explain')) return 'Explain'
  if (lower.includes('act') || lower.includes('scene')) return 'Act'
  if (lower.includes('phrase')) return 'Phrase'
  if (lower.includes('object')) return 'Object'
  if (lower.includes('state') || lower.includes('voice') || lower.includes('face')) return 'Show'
  if (lower.includes('two cards')) return 'Choose'
  return ['Plan', 'Build', 'Use', 'Share'][index] ?? 'Step'
}

export function ConstraintList({ constraints }: { constraints: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="section-title">Story Rules</h2>
      <div className="flex flex-col gap-2">
        {constraints.map((constraint, index) => (
          <div key={`${constraint}-${index}`} className="constraint-item">
            <span className="text-machine-amber text-xs flex-shrink-0 mt-0.5 font-body font-extrabold rounded-full bg-white/70 px-2 py-1">
              {getConstraintMarker(constraint)}
            </span>
            <p className="font-body text-sm text-ink leading-snug">{constraint}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ModePanel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`paper-panel flex flex-col gap-3 ${className}`}>
      <h2 className="section-title text-lg">{title}</h2>
      {children}
    </section>
  )
}

export function SmallActionButton({ children, onClick, disabled = false }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="px-3 py-2 rounded-2xl border-2 border-paper-200 bg-white text-ink font-body font-extrabold text-sm hover:bg-paper-50 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}

// ── Category draw button colour map (full Tailwind strings — safe for purge) ───
const CAT_BTN: Record<CardCategory, string> = {
  starters:    'bg-amber-100 border-amber-300 text-amber-800 hover:bg-amber-200',
  characters:  'bg-violet-100 border-violet-300 text-violet-800 hover:bg-violet-200',
  objects:     'bg-sky-100 border-sky-300 text-sky-800 hover:bg-sky-200',
  phrases:     'bg-rose-100 border-rose-300 text-rose-800 hover:bg-rose-200',
  plot_twists: 'bg-orange-100 border-orange-300 text-orange-800 hover:bg-orange-200',
  states:      'bg-emerald-100 border-emerald-300 text-emerald-800 hover:bg-emerald-200',
}
const CAT_EMPTY: Record<CardCategory, string> = {
  starters:    'border-amber-300 bg-amber-50 text-amber-700',
  characters:  'border-violet-300 bg-violet-50 text-violet-700',
  objects:     'border-sky-300 bg-sky-50 text-sky-700',
  phrases:     'border-rose-300 bg-rose-50 text-rose-700',
  plot_twists: 'border-orange-300 bg-orange-50 text-orange-700',
  states:      'border-emerald-300 bg-emerald-50 text-emerald-700',
}

// ── CategorySection ─────────────────────────────────────────────────────────────
// Shows ALL cards of one category in a horizontal rail.
// "Draw another" button sits right next to the category badge — making multi-draw obvious.
// Pass drawCard=undefined for categories where extra draws are not allowed.
// Pass locked=true for ending cards in Reverse Ending mode.

interface CategorySectionProps {
  category: CardCategory
  cards: SelectedCard[]
  focusCard: (card: Card) => void
  drawCard?: (category: CardCategory) => void
  removeCard?: (cardId: string) => void
  locked?: boolean
  helper?: string
}

export function CategorySection({
  category, cards, focusCard, drawCard, removeCard, locked = false, helper,
}: CategorySectionProps) {
  const canDraw = !locked && !!drawCard
  const label   = CATEGORY_LABELS[category]
  const emoji   = CATEGORY_EMOJIS[category]

  // Nothing to show — category empty and not drawable
  if (cards.length === 0 && !canDraw) return null

  return (
    <div className="flex flex-col gap-2">

      {/* Header row */}
      <div className="flex items-center gap-2 flex-wrap">
        <CategoryBadge category={category} size="sm" />
        {helper && <span className="text-xs text-ink-muted font-body leading-tight">{helper}</span>}
        <span className="flex-1" />
        {locked && (
          <span className="text-[0.6rem] font-body font-extrabold bg-ink/10 text-ink-muted rounded-full px-2 py-0.5 uppercase tracking-wide">
            Fixed
          </span>
        )}
        {canDraw && cards.length > 0 && (
          <button
            type="button"
            onClick={() => drawCard(category)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 font-body font-extrabold text-xs transition-all active:scale-95 ${CAT_BTN[category]}`}
          >
            + another {label}
          </button>
        )}
      </div>

      {/* Cards or empty-state draw button */}
      {cards.length > 0 ? (
        <div
          className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {cards.map(({ card }) => (
            <div
              key={card.id}
              style={{ scrollSnapAlign: 'start' }}
              className="relative flex-shrink-0 pt-2 pr-2"
            >
              {!locked && removeCard && (
                <button
                  type="button"
                  onClick={() => removeCard(card.id)}
                  className="absolute right-0 top-0 z-20 w-7 h-7 rounded-full bg-rose-500 text-white border-2 border-white shadow flex items-center justify-center text-base font-bold leading-none hover:bg-rose-600 active:scale-95"
                  aria-label="Remove card"
                >
                  ×
                </button>
              )}
              <CardDisplay card={card} size="md" onClick={() => focusCard(card)} />
            </div>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => drawCard!(category)}
          className={`w-full py-5 rounded-2xl border-2 border-dashed font-body font-extrabold text-sm transition-all active:scale-95 ${CAT_EMPTY[category]}`}
        >
          {emoji} Draw {label}
        </button>
      )}
    </div>
  )
}

// ── IngredientsRow ──────────────────────────────────────────────────────────────
// Full-width horizontal band of card slots — the top section of every play mode.

const INGREDIENT_COLS: Record<number, string> = {
  1: 'xl:grid-cols-1',
  2: 'xl:grid-cols-2',
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4',
  5: 'xl:grid-cols-5',
  6: 'xl:grid-cols-6',
}

export interface IngredientSlotSpec {
  category: CardCategory
  title?: string
  helper?: string
  locked?: boolean
}

interface IngredientsRowProps {
  title?: string
  slots: IngredientSlotSpec[]
  cardsByCategory: Record<CardCategory, SelectedCard[]>
  focusCard: (card: Card) => void
  drawCard?: (category: CardCategory) => void
  removeCard?: (cardId: string) => void
}

export function IngredientsRow({
  title = 'Story Ingredients',
  slots,
  cardsByCategory,
  focusCard,
  drawCard,
  removeCard,
}: IngredientsRowProps) {
  const cols = INGREDIENT_COLS[Math.min(slots.length, 6)] ?? 'xl:grid-cols-6'
  return (
    <ModePanel title={title}>
      <div className={`grid grid-cols-2 sm:grid-cols-3 ${cols} gap-2`}>
        {slots.map(slot => (
          <CardSlot
            key={slot.category}
            category={slot.category}
            title={slot.title}
            helper={slot.helper}
            locked={slot.locked}
            cardsByCategory={cardsByCategory}
            focusCard={focusCard}
            drawCard={slot.locked ? undefined : drawCard}
            removeCard={slot.locked ? undefined : removeCard}
            compact
          />
        ))}
      </div>
    </ModePanel>
  )
}

// ── SideControls ────────────────────────────────────────────────────────────────
// Narrow right-hand column: dice roller + one draw button per category.
// Present in every play mode.

interface SideControlsProps {
  title?: string
  categories?: CardCategory[]
  drawCard: (category: CardCategory) => void
  openDice?: () => void
  reshuffle?: () => Promise<void> | void
}

export function SideControls({
  title = 'Card Machine',
  categories = ALL_CARD_CATEGORIES,
  drawCard,
  openDice,
  reshuffle,
}: SideControlsProps) {
  return (
    <ModePanel title={title}>
      {openDice && (
        <button
          type="button"
          onClick={openDice}
          className="w-full min-h-[4.5rem] rounded-3xl border-4 border-amber-300 bg-amber-100 text-amber-900 shadow-warm flex items-center justify-center gap-2 font-body font-extrabold hover:bg-amber-200 active:scale-95 transition-all"
          aria-label="Roll the dice"
        >
          <span className="text-3xl leading-none">🎲</span>
          <span className="text-sm tracking-wide">ROLL THE DICE</span>
        </button>
      )}
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-body font-extrabold text-ink-muted uppercase tracking-wide">Add a card</p>
        <div className="grid grid-cols-2 gap-2">
          {categories.map(category => (
            <button
              key={category}
              type="button"
              onClick={() => drawCard(category)}
              className={`inline-flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-2xl border-2 font-body font-extrabold text-sm transition-all active:scale-95 ${CAT_BTN[category]}`}
            >
              <span aria-hidden="true">{CATEGORY_EMOJIS[category]}</span>
              <span>{CATEGORY_LABELS[category]}</span>
            </button>
          ))}
        </div>
      </div>
      {reshuffle && (
        <button
          type="button"
          onClick={reshuffle}
          className="self-start text-xs bg-paper-200 text-ink-muted px-3 py-1.5 rounded-full font-body font-extrabold hover:bg-paper-300 transition-colors active:scale-95"
        >
          Reshuffle All
        </button>
      )}
    </ModePanel>
  )
}

// ── HowToPlay ───────────────────────────────────────────────────────────────────
// Collapsed by default — visible but non-intrusive. Tap to expand numbered steps.

interface HowToPlayProps {
  instructions: string[]
}

export function HowToPlay({ instructions }: HowToPlayProps) {
  const [open, setOpen] = useState(false)
  if (!instructions.length) return null
  return (
    <div className="border-t border-paper-200 pt-3 mt-1">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 w-full text-xs font-body font-extrabold text-ink-muted hover:text-ink transition-colors"
      >
        <span>📋 How to Play</span>
        <span className="ml-auto">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ol className="mt-3 flex flex-col gap-2.5">
          {instructions.map((inst, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-machine-orange text-white font-display flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="font-body text-sm text-ink leading-snug">{inst}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
