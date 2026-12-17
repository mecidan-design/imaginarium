import type { SelectedCard } from '../types'

// ── CRC-32 table ────────────────────────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = c & 1 ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    t[i] = c >>> 0
  }
  return t
})()

function crc32(data: Uint8Array): number {
  let c = 0xFFFFFFFF
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xFF] ^ (c >>> 8)
  return (c ^ 0xFFFFFFFF) >>> 0
}

// ── Binary helpers ──────────────────────────────────────────────────────────────
function u16(b: Uint8Array, o: number, v: number) {
  b[o] = v & 0xFF; b[o + 1] = (v >> 8) & 0xFF
}
function u32(b: Uint8Array, o: number, v: number) {
  b[o] = v & 0xFF; b[o + 1] = (v >> 8) & 0xFF
  b[o + 2] = (v >> 16) & 0xFF; b[o + 3] = (v >> 24) & 0xFF
}
function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const p of parts) { out.set(p, off); off += p.length }
  return out
}
const te = new TextEncoder()
function enc(s: string): Uint8Array { return te.encode(s) }

// ── ZIP builder (no compression — Word accepts stored entries) ──────────────────
function createZip(files: { name: string; content: Uint8Array }[]): Uint8Array {
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const name = enc(file.name)
    const data = file.content
    const crc  = crc32(data)

    const lh = new Uint8Array(30)
    u32(lh,  0, 0x04034b50); u16(lh, 4, 20)
    u32(lh, 14, crc); u32(lh, 18, data.length); u32(lh, 22, data.length)
    u16(lh, 26, name.length)

    const ch = new Uint8Array(46)
    u32(ch,  0, 0x02014b50); u16(ch, 4, 20); u16(ch, 6, 20)
    u32(ch, 16, crc); u32(ch, 20, data.length); u32(ch, 24, data.length)
    u16(ch, 28, name.length); u32(ch, 42, offset)

    locals.push(lh, name, data)
    centrals.push(ch, name)
    offset += 30 + name.length + data.length
  }

  const cd  = concat(centrals)
  const eod = new Uint8Array(22)
  u32(eod,  0, 0x06054b50)
  u16(eod,  8, files.length); u16(eod, 10, files.length)
  u32(eod, 12, cd.length);    u32(eod, 16, offset)

  return concat([...locals, cd, eod])
}

// ── XML helpers ─────────────────────────────────────────────────────────────────
function xe(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

function titlePara(text: string): string {
  return `<w:p><w:r><w:rPr><w:b/><w:sz w:val="52"/><w:szCs w:val="52"/></w:rPr><w:t xml:space="preserve">${xe(text)}</w:t></w:r></w:p>`
}
function metaPara(text: string): string {
  return `<w:p><w:r><w:rPr><w:i/><w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="888888"/></w:rPr><w:t xml:space="preserve">${xe(text)}</w:t></w:r></w:p>`
}
function dividerPara(): string {
  return `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="DDDDDD"/></w:pBdr></w:pPr></w:p>`
}
function bodyPara(text: string): string {
  if (!text.trim()) return '<w:p/>'
  return `<w:p><w:r><w:rPr><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${xe(text)}</w:t></w:r></w:p>`
}
function smallPara(text: string): string {
  return `<w:p><w:r><w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/><w:color w:val="AAAAAA"/></w:rPr><w:t xml:space="preserve">${xe(text)}</w:t></w:r></w:p>`
}

// ── Public API ──────────────────────────────────────────────────────────────────

const MODE_NAMES: Record<string, string> = {
  solo: 'Solo', pass_along: 'Pass-Along', echo: 'Echo',
  reverse_ending: 'Reverse Ending', free: 'Free', drawing: 'Drawing', acting: 'Acting',
}

export interface DocxParams {
  title: string
  studentName?: string
  modeId: string
  date: string
  storyText: string
  selectedCards: SelectedCard[]
}

export function buildStoryDocxBytes(params: DocxParams): Uint8Array {
  const { title, studentName, modeId, date, storyText, selectedCards } = params
  const modeName = MODE_NAMES[modeId] ?? modeId.replace(/_/g, ' ')
  const bodyLines = (storyText.trim() || '(No story text was written.)').split(/\r?\n/)

  const cardLines = selectedCards.map(sc =>
    sc.card.text
      ? `  "${sc.card.text}"  [${sc.category}]`
      : `  [${sc.category}]`
  )

  const paras = [
    titlePara(title || 'Untitled Story'),
    '<w:p/>',
    metaPara(`Date: ${date}`),
    metaPara(`Student's name: ${studentName?.trim() || 'Not provided'}`),
    metaPara(`Mode: ${modeName}`),
    dividerPara(),
    ...bodyLines.map(bodyPara),
    '<w:p/>',
    dividerPara(),
    smallPara('Cards used in this story:'),
    ...cardLines.map(smallPara),
    '<w:p/>',
    smallPara('❖ Mr TeacherDan’s Imaginarium Machine'),
  ].join('\n    ')

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${paras}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`

  return createZip([
    {
      name: '[Content_Types].xml',
      content: enc(`<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`),
    },
    {
      name: '_rels/.rels',
      content: enc(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`),
    },
    {
      name: 'docProps/core.xml',
      content: enc(`<?xml version="1.0" encoding="UTF-8"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>${xe(title || 'Untitled Story')}</dc:title>
</cp:coreProperties>`),
    },
    {
      name: 'word/document.xml',
      content: enc(documentXml),
    },
  ])
}

export function downloadStoryDocx(params: DocxParams): void {
  const bytes = buildStoryDocxBytes(params)
  const blob  = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
  const url = URL.createObjectURL(blob)
  const a   = document.createElement('a')
  a.href    = url
  a.download = `${(params.title || 'story').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.docx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function buildMailtoLink(params: {
  teacherEmail: string
  title: string
  studentName?: string
  modeId: string
  storyText: string
}): string {
  const modeName = MODE_NAMES[params.modeId] ?? params.modeId.replace(/_/g, ' ')
  const subject  = `Story: ${params.title || 'Untitled Story'}`
  const body = [
    params.title || 'Untitled Story',
    `Date: ${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`,
    `Student's name: ${params.studentName?.trim() || 'Not provided'}`,
    `Mode: ${modeName}`,
    '',
    '─────────────────────',
    '',
    params.storyText.trim() || '(No story text was written.)',
    '',
    '─────────────────────',
    'Sent from Mr TeacherDan\'s Imaginarium Machine',
  ].join('\n')

  const to = encodeURIComponent(params.teacherEmail)
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
