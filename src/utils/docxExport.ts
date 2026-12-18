import { CEFR_LEVELS, DECK_THEMES, STORY_GENRES } from '../config/theme'
import type {
  CardCategory,
  CategoryEvaluation,
  CefrLevel,
  GameModeId,
  SelectedCard,
  StoryEvaluation,
  StoryGenreId,
} from '../types'

export const DOCX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const DEFAULT_MAILTO_BODY = 'Hi, this is my story!'

const FOOTER_CREDIT =
  "Created by Prof. Dan Mecikovsky · Mr TeacherDan's Imaginarium Machine (https://mecidan-design.github.io/)"

// Warm storybook palette aligned with the Imaginarium Machine visual identity
const COLOR_TITLE = '2D1A0E'
const COLOR_HEADING = '2D1A0E'
const COLOR_ACCENT = 'D9814C'
const COLOR_BODY = '231B15'
const COLOR_MUTED = '6B5344'
const COLOR_FOOTER = '7A6658'
const COLOR_DIVIDER = 'E2D2C0'
const COLOR_META_BG = 'FBF5EE'
const COLOR_EVAL_BG = 'F8F3EC'
const COLOR_MEDAL_TEXT = '9A5B13'
const COLOR_STAR = 'C78A32'
const COLOR_WILDCARD = '7D5AA6'

const MODE_DISPLAY_NAMES: Record<GameModeId, string> = {
  solo: 'Solo Mode',
  pass_along: 'Pass-Along Mode',
  echo: 'Echo Mode',
  reverse_ending: 'Reverse Ending Mode',
  free: 'Free Mode',
  drawing: 'Drawing Mode',
  acting: 'Acting Mode',
}

export function getModeDisplayName(modeId: string): string {
  if (modeId in MODE_DISPLAY_NAMES) {
    return MODE_DISPLAY_NAMES[modeId as GameModeId]
  }
  return modeId
    .split(/[_-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

// ── CRC-32 table ────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

function crc32(data: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < data.length; i++) {
    c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

// ── Binary helpers ──────────────────────────────────────────────────────────────
function writeU16(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = value & 0xff
  buf[offset + 1] = (value >>> 8) & 0xff
}

function writeU32(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = value & 0xff
  buf[offset + 1] = (value >>> 8) & 0xff
  buf[offset + 2] = (value >>> 16) & 0xff
  buf[offset + 3] = (value >>> 24) & 0xff
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0
  for (const part of parts) total += part.length
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

const textEncoder = new TextEncoder()
function encodeUtf8(value: string): Uint8Array {
  return textEncoder.encode(value)
}

function getDosDateTime(now: Date = new Date()): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, now.getFullYear())
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f)
  const dosDate =
    (((year - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f)
  return { dosTime, dosDate }
}

// ── Stored ZIP builder (method 0 — accepted natively by Word, Pages, Docs) ──────
function createZip(files: { name: string; content: Uint8Array }[]): Uint8Array {
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
  const { dosTime, dosDate } = getDosDateTime()
  let offset = 0

  for (const file of files) {
    const nameBytes = encodeUtf8(file.name)
    const data = file.content
    const crc = crc32(data)

    // Local file header (30 bytes)
    const lh = new Uint8Array(30)
    writeU32(lh, 0, 0x04034b50) // signature
    writeU16(lh, 4, 20) // version needed: 2.0
    writeU16(lh, 6, 0x0800) // UTF-8 filename flag
    writeU16(lh, 8, 0) // compression method: stored
    writeU16(lh, 10, dosTime)
    writeU16(lh, 12, dosDate)
    writeU32(lh, 14, crc)
    writeU32(lh, 18, data.length)
    writeU32(lh, 22, data.length)
    writeU16(lh, 26, nameBytes.length)
    writeU16(lh, 28, 0) // extra length

    // Central directory header (46 bytes)
    const ch = new Uint8Array(46)
    writeU32(ch, 0, 0x02014b50) // signature
    writeU16(ch, 4, 20) // version made by
    writeU16(ch, 6, 20) // version needed
    writeU16(ch, 8, 0x0800) // UTF-8 filename flag
    writeU16(ch, 10, 0) // compression method: stored
    writeU16(ch, 12, dosTime)
    writeU16(ch, 14, dosDate)
    writeU32(ch, 16, crc)
    writeU32(ch, 20, data.length)
    writeU32(ch, 24, data.length)
    writeU16(ch, 28, nameBytes.length)
    writeU16(ch, 30, 0) // extra length
    writeU16(ch, 32, 0) // comment length
    writeU16(ch, 34, 0) // disk number start
    writeU16(ch, 36, 0) // internal file attributes
    writeU32(ch, 38, 0) // external file attributes
    writeU32(ch, 42, offset) // relative offset of local header

    locals.push(lh, nameBytes, data)
    centrals.push(ch, nameBytes)
    offset += 30 + nameBytes.length + data.length
  }

  const centralDirectory = concatBytes(centrals)
  const endOfCentralDir = new Uint8Array(22)
  writeU32(endOfCentralDir, 0, 0x06054b50)
  writeU16(endOfCentralDir, 4, 0)
  writeU16(endOfCentralDir, 6, 0)
  writeU16(endOfCentralDir, 8, files.length)
  writeU16(endOfCentralDir, 10, files.length)
  writeU32(endOfCentralDir, 12, centralDirectory.length)
  writeU32(endOfCentralDir, 16, offset)
  writeU16(endOfCentralDir, 20, 0)

  return concatBytes([...locals, centralDirectory, endOfCentralDir])
}

// ── OOXML helpers ───────────────────────────────────────────────────────────────

/** Strips XML 1.0 illegal control characters and escapes reserved entities. */
function xmlEscape(input: string): string {
  // eslint-disable-next-line no-control-regex
  const clean = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
  return clean
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

interface RunStyle {
  bold?: boolean
  italic?: boolean
  sizeHalfPt?: number
  color?: string
  font?: string
}

function makeRun(text: string, style: RunStyle = {}): string {
  const font = style.font ?? 'Calibri'
  const size = style.sizeHalfPt ?? 22
  const parts: string[] = [
    `<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>`,
  ]
  if (style.bold) parts.push('<w:b/>')
  if (style.italic) parts.push('<w:i/>')
  parts.push(`<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`)
  if (style.color) parts.push(`<w:color w:val="${style.color}"/>`)
  return `<w:r><w:rPr>${parts.join('')}</w:rPr><w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r>`
}

function stripHash(hex: string): string {
  return hex.replace(/^#/, '').toUpperCase()
}

function titleParagraph(title: string): string {
  return [
    '<w:p>',
    '<w:pPr>',
    '<w:spacing w:before="0" w:after="160"/>',
    `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="6" w:color="${COLOR_ACCENT}"/></w:pBdr>`,
    '</w:pPr>',
    makeRun(title, { bold: true, sizeHalfPt: 52, color: COLOR_TITLE, font: 'Georgia' }),
    '</w:p>',
  ].join('')
}

function metaRowParagraph(label: string, value: string, isFirst: boolean, isLast: boolean): string {
  const before = isFirst ? '100' : '40'
  const after = isLast ? '120' : '40'
  return [
    '<w:p>',
    '<w:pPr>',
    `<w:spacing w:before="${before}" w:after="${after}" w:line="260" w:lineRule="auto"/>`,
    '<w:ind w:left="140" w:right="140"/>',
    `<w:shd w:val="clear" w:color="auto" w:fill="${COLOR_META_BG}"/>`,
    `<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${COLOR_ACCENT}"/></w:pBdr>`,
    '</w:pPr>',
    makeRun(`${label}: `, { bold: true, sizeHalfPt: 20, color: COLOR_MUTED }),
    makeRun(value, { sizeHalfPt: 20, color: COLOR_TITLE }),
    '</w:p>',
  ].join('')
}

function sectionHeadingParagraph(heading: string): string {
  return [
    '<w:p>',
    '<w:pPr>',
    '<w:spacing w:before="280" w:after="120"/>',
    '<w:keepNext/>',
    `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${COLOR_DIVIDER}"/></w:pBdr>`,
    '</w:pPr>',
    makeRun(heading, { bold: true, sizeHalfPt: 28, color: COLOR_HEADING, font: 'Georgia' }),
    '</w:p>',
  ].join('')
}

function storyBodyParagraph(text: string): string {
  if (!text.trim()) {
    return '<w:p><w:pPr><w:spacing w:before="0" w:after="100"/></w:pPr></w:p>'
  }
  return [
    '<w:p>',
    '<w:pPr>',
    '<w:spacing w:before="0" w:after="140" w:line="300" w:lineRule="auto"/>',
    '</w:pPr>',
    makeRun(text, { sizeHalfPt: 24, color: COLOR_BODY, font: 'Georgia' }),
    '</w:p>',
  ].join('')
}

function mutedItalicParagraph(text: string): string {
  return [
    '<w:p>',
    '<w:pPr><w:spacing w:before="40" w:after="120"/></w:pPr>',
    makeRun(text, { italic: true, sizeHalfPt: 22, color: COLOR_MUTED }),
    '</w:p>',
  ].join('')
}

function cardParagraph(selected: SelectedCard, index: number): string {
  const theme = DECK_THEMES[selected.category as CardCategory]
  const categoryLabel = theme?.label ?? selected.category.replace(/_/g, ' ')
  const categoryColor = theme ? stripHash(theme.ink) : COLOR_MUTED

  const customWild = selected.customWildText?.trim()
  const cardText = selected.card.text?.trim()
  const isWildcard = Boolean(selected.card.wildcard)

  const runs: string[] = [
    makeRun(`${index + 1}. `, { bold: true, sizeHalfPt: 20, color: COLOR_MUTED }),
    makeRun(`[${categoryLabel}] `, { bold: true, sizeHalfPt: 20, color: categoryColor }),
  ]

  if (customWild) {
    runs.push(makeRun(`"${customWild}"`, { sizeHalfPt: 21, color: COLOR_BODY }))
    if (isWildcard) {
      runs.push(makeRun('  (Wildcard)', { italic: true, sizeHalfPt: 18, color: COLOR_WILDCARD }))
    }
  } else if (cardText) {
    runs.push(makeRun(`"${cardText}"`, { sizeHalfPt: 21, color: COLOR_BODY }))
  } else if (isWildcard) {
    runs.push(
      makeRun("Wildcard (student's own idea)", {
        italic: true,
        sizeHalfPt: 20,
        color: COLOR_WILDCARD,
      }),
    )
  } else {
    runs.push(makeRun(selected.card.id, { italic: true, sizeHalfPt: 20, color: COLOR_MUTED }))
  }

  return [
    '<w:p>',
    '<w:pPr>',
    '<w:spacing w:before="30" w:after="60" w:line="260" w:lineRule="auto"/>',
    '<w:ind w:left="180"/>',
    '</w:pPr>',
    ...runs,
    '</w:p>',
  ].join('')
}

function formatStarBar(stars: number): string {
  const clamped = Math.max(0, Math.min(5, Math.round(stars)))
  return `${'★'.repeat(clamped)}${'☆'.repeat(5 - clamped)}`
}

function evaluationSummaryParagraphs(evaluation: StoryEvaluation): string[] {
  const overallRounded = Math.round(evaluation.overallStars * 10) / 10
  const levelInfo = CEFR_LEVELS[evaluation.level]
  const scoreLine =
    `Overall Score: ${formatStarBar(evaluation.overallStars)} ${overallRounded.toFixed(1)}/5  ·  ` +
    `Medals Earned: ${evaluation.totalMedals}/${evaluation.categories.length}  ·  ` +
    `Level: ${levelInfo ? levelInfo.label : evaluation.level}  ·  ` +
    `Words: ${evaluation.wordCount}`

  const paragraphs: string[] = [
    [
      '<w:p>',
      '<w:pPr>',
      '<w:spacing w:before="80" w:after="80" w:line="260" w:lineRule="auto"/>',
      '<w:ind w:left="140" w:right="140"/>',
      `<w:shd w:val="clear" w:color="auto" w:fill="${COLOR_EVAL_BG}"/>`,
      `<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${COLOR_STAR}"/></w:pBdr>`,
      '</w:pPr>',
      makeRun(scoreLine, { bold: true, sizeHalfPt: 21, color: COLOR_TITLE }),
      '</w:p>',
    ].join(''),
  ]

  if (evaluation.senseSummary.trim()) {
    paragraphs.push(
      [
        '<w:p>',
        '<w:pPr>',
        '<w:spacing w:before="40" w:after="60" w:line="260" w:lineRule="auto"/>',
        '<w:ind w:left="140" w:right="140"/>',
        `<w:shd w:val="clear" w:color="auto" w:fill="${COLOR_EVAL_BG}"/>`,
        `<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${COLOR_STAR}"/></w:pBdr>`,
        '</w:pPr>',
        makeRun('Story Sense Summary: ', { bold: true, sizeHalfPt: 20, color: COLOR_MUTED }),
        makeRun(evaluation.senseSummary.trim(), { sizeHalfPt: 20, color: COLOR_BODY }),
        '</w:p>',
      ].join(''),
    )
  }

  if (evaluation.encouragement.trim()) {
    paragraphs.push(
      [
        '<w:p>',
        '<w:pPr>',
        '<w:spacing w:before="20" w:after="120" w:line="260" w:lineRule="auto"/>',
        '<w:ind w:left="140" w:right="140"/>',
        `<w:shd w:val="clear" w:color="auto" w:fill="${COLOR_EVAL_BG}"/>`,
        `<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${COLOR_STAR}"/></w:pBdr>`,
        '</w:pPr>',
        makeRun(evaluation.encouragement.trim(), { italic: true, sizeHalfPt: 20, color: COLOR_MUTED }),
        '</w:p>',
      ].join(''),
    )
  }

  return paragraphs
}

function evaluationCategoryParagraphs(category: CategoryEvaluation): string[] {
  const isMedal = category.earnedMedal || category.stars === 5
  const starsDisplay = `${formatStarBar(category.stars)} ${category.stars}/5`

  const headlineRuns: string[] = [
    makeRun(`${category.label}: `, { bold: true, sizeHalfPt: 21, color: COLOR_TITLE }),
    makeRun(starsDisplay, { bold: true, sizeHalfPt: 21, color: COLOR_STAR }),
  ]

  if (isMedal) {
    headlineRuns.push(
      makeRun(`   🏅 MEDAL: ${category.medalName}`, {
        bold: true,
        sizeHalfPt: 20,
        color: COLOR_MEDAL_TEXT,
      }),
    )
  }

  const out: string[] = [
    [
      '<w:p>',
      '<w:pPr>',
      '<w:spacing w:before="80" w:after="20" w:line="260" w:lineRule="auto"/>',
      '<w:ind w:left="180"/>',
      '</w:pPr>',
      ...headlineRuns,
      '</w:p>',
    ].join(''),
  ]

  const detailText = [category.summary?.trim(), category.tip?.trim() ? `Tip: ${category.tip.trim()}` : '']
    .filter(Boolean)
    .join(' — ')

  if (detailText) {
    out.push(
      [
        '<w:p>',
        '<w:pPr>',
        '<w:spacing w:before="0" w:after="60" w:line="240" w:lineRule="auto"/>',
        '<w:ind w:left="320"/>',
        '</w:pPr>',
        makeRun(detailText, { sizeHalfPt: 19, color: COLOR_MUTED }),
        '</w:p>',
      ].join(''),
    )
  }

  return out
}

function footerCreditParagraph(): string {
  return [
    '<w:p>',
    '<w:pPr>',
    '<w:spacing w:before="320" w:after="0"/>',
    `<w:pBdr><w:top w:val="single" w:sz="6" w:space="6" w:color="${COLOR_DIVIDER}"/></w:pBdr>`,
    '</w:pPr>',
    makeRun(FOOTER_CREDIT, { italic: true, sizeHalfPt: 18, color: COLOR_FOOTER }),
    '</w:p>',
  ].join('')
}

// ── Filename & Date helpers ─────────────────────────────────────────────────────

function formatDayMonthInternal(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}`
}

function sanitizeFilenameSegment(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function sanitizeExplicitFilename(filename: string): string {
  const withoutExt = filename.replace(/\.docx$/i, '')
  const cleaned = sanitizeFilenameSegment(withoutExt).slice(0, 96)
  return `${cleaned || 'story'}.docx`
}

export interface StoryFilenameParams {
  title?: string
  studentName?: string
  modeId: string
  dateObj?: Date
}

export function buildStoryFilename(params: StoryFilenameParams): string {
  const date = params.dateObj ?? new Date()
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const dateStamp = `${day}-${month}`

  const studentSeg = params.studentName ? sanitizeFilenameSegment(params.studentName) : ''
  const titleSeg = params.title ? sanitizeFilenameSegment(params.title) : ''
  const modeSeg = sanitizeFilenameSegment(getModeDisplayName(params.modeId))

  const parts: string[] = []
  if (studentSeg) parts.push(studentSeg.slice(0, 32))
  if (titleSeg && titleSeg.toLowerCase() !== 'untitled-story') {
    parts.push(titleSeg.slice(0, 40))
  } else if (modeSeg) {
    parts.push(modeSeg.slice(0, 32))
  }
  parts.push(dateStamp)

  const base = parts.filter(Boolean).join('-') || `story-${dateStamp}`
  return `${base.slice(0, 96)}.docx`
}

// ── Public API ──────────────────────────────────────────────────────────────────

export interface DocxParams {
  title: string
  studentName?: string
  modeId: string
  date: string
  storyText: string
  selectedCards: SelectedCard[]
  cefrLevel?: CefrLevel
  evaluation?: StoryEvaluation
  genres?: StoryGenreId[]
  filenameOverride?: string
}

export function buildStoryDocxBytes(params: DocxParams): Uint8Array {
  const {
    title,
    studentName,
    modeId,
    date,
    storyText,
    selectedCards,
    cefrLevel,
    evaluation,
    genres,
  } = params

  const safeTitle = title.trim() || 'Untitled Story'
  const safeStudent = studentName?.trim() || 'Not provided'
  const modeName = getModeDisplayName(modeId)
  const resolvedLevel = cefrLevel ?? evaluation?.level
  const levelLabel = resolvedLevel
    ? CEFR_LEVELS[resolvedLevel]?.label ?? resolvedLevel
    : undefined

  const genreLabels = (genres ?? [])
    .map(id => {
      const def = STORY_GENRES.find(g => g.id === id)
      return def ? `${def.emoji} ${def.label}` : id
    })
    .filter(Boolean)

  // Metadata rows
  const metaRows: { label: string; value: string }[] = [
    { label: 'Student', value: safeStudent },
    { label: 'Activity / Mode', value: modeName },
  ]
  if (levelLabel) {
    metaRows.push({ label: 'Level', value: levelLabel })
  }
  metaRows.push({ label: 'Date', value: date || formatDayMonthInternal() })
  if (genreLabels.length > 0) {
    metaRows.push({ label: 'Genres', value: genreLabels.join(', ') })
  }

  const metaParas = metaRows.map((row, idx) =>
    metaRowParagraph(row.label, row.value, idx === 0, idx === metaRows.length - 1),
  )

  // Story paragraphs
  const trimmedStory = storyText.trim()
  const storyParas = trimmedStory
    ? trimmedStory.split(/\r?\n/).map(storyBodyParagraph)
    : [mutedItalicParagraph('(No story text was written.)')]

  // Cards used
  const cardsParas =
    selectedCards.length > 0
      ? selectedCards.map((card, idx) => cardParagraph(card, idx))
      : [mutedItalicParagraph('(No cards were recorded for this story.)')]

  // Optional evaluation & medals section
  const evalParas: string[] = []
  if (evaluation) {
    evalParas.push(sectionHeadingParagraph('Story Evaluation & Medals'))
    evalParas.push(...evaluationSummaryParagraphs(evaluation))
    for (const cat of evaluation.categories) {
      evalParas.push(...evaluationCategoryParagraphs(cat))
    }
  }

  const bodyContent = [
    titleParagraph(safeTitle),
    ...metaParas,
    '<w:p><w:pPr><w:spacing w:before="120" w:after="60"/></w:pPr></w:p>',
    ...storyParas,
    sectionHeadingParagraph('Cards Used'),
    ...cardsParas,
    ...evalParas,
    footerCreditParagraph(),
  ].join('\n    ')

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyContent}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`

  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>${xmlEscape(safeTitle)}</dc:title>
  <dc:creator>${xmlEscape(safeStudent)}</dc:creator>
  <dc:description>${xmlEscape(`${modeName} · Mr TeacherDan's Imaginarium Machine`)}</dc:description>
</cp:coreProperties>`

  return createZip([
    {
      name: '[Content_Types].xml',
      content: encodeUtf8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`),
    },
    {
      name: '_rels/.rels',
      content: encodeUtf8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`),
    },
    {
      name: 'docProps/core.xml',
      content: encodeUtf8(coreXml),
    },
    {
      name: 'word/document.xml',
      content: encodeUtf8(documentXml),
    },
  ])
}

export function buildStoryDocxFile(params: DocxParams): File {
  const bytes = buildStoryDocxBytes(params)
  const filename = params.filenameOverride
    ? sanitizeExplicitFilename(params.filenameOverride)
    : buildStoryFilename({
        title: params.title,
        studentName: params.studentName,
        modeId: params.modeId,
      })
  // Copy into a fresh ArrayBuffer-backed Uint8Array for strict BlobPart compatibility
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return new File([copy], filename, {
    type: DOCX_MIME_TYPE,
    lastModified: Date.now(),
  })
}

export function downloadStoryDocx(params: DocxParams): void {
  const bytes = buildStoryDocxBytes(params)
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy], { type: DOCX_MIME_TYPE })
  const url = URL.createObjectURL(blob)
  const filename = params.filenameOverride
    ? sanitizeExplicitFilename(params.filenameOverride)
    : buildStoryFilename({
        title: params.title,
        studentName: params.studentName,
        modeId: params.modeId,
      })

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  // Delay revocation slightly so Safari / older WebViews finish reading the blob
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export interface MailtoLinkParams {
  teacherEmail?: string
  to?: string
  title?: string
  studentName?: string
  modeId: string
  storyText?: string
  body?: string
  dateObj?: Date
}

export function buildMailtoLink(params: MailtoLinkParams): string {
  const recipient = (params.to ?? params.teacherEmail ?? '').trim()
  const displayName = params.studentName?.trim() || 'Student'
  const modeName = getModeDisplayName(params.modeId)
  const datePart = formatDayMonthInternal(params.dateObj)
  const subject = `${displayName} - ${modeName} - ${datePart}`
  const body = params.body ?? DEFAULT_MAILTO_BODY

  const encodedTo = recipient
    ? recipient.replace(/[^a-zA-Z0-9.!#$%&'*+/=?^_`{|}~@-]/g, ch => encodeURIComponent(ch))
    : ''

  return `mailto:${encodedTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
