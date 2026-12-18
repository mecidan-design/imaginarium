import type { GameModeId } from '../types'
import { DOCX_MIME_TYPE, getModeDisplayName } from '../utils/docxExport'

export const DEFAULT_EMAIL_BODY = 'Hi, this is my story!'

const GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client'
const GMAIL_COMPOSE_SCOPE = 'https://www.googleapis.com/auth/gmail.compose'
const GMAIL_DRAFTS_ENDPOINT = 'https://gmail.googleapis.com/gmail/v1/users/me/drafts'
const GSI_LOAD_TIMEOUT_MS = 12_000

const textEncoder = new TextEncoder()

// ── Google Identity Services (GIS) strict type declarations ─────────────────────

interface GoogleTokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface GoogleTokenClientError {
  type: string
  message?: string
}

interface GoogleTokenClient {
  requestAccessToken(overrideConfig?: { prompt?: string }): void
}

interface GoogleTokenClientConfig {
  client_id: string
  scope: string
  callback: (response: GoogleTokenResponse) => void
  error_callback?: (error: GoogleTokenClientError) => void
}

interface GoogleAccountsOAuth2 {
  initTokenClient(config: GoogleTokenClientConfig): GoogleTokenClient
}

interface GoogleNamespace {
  accounts?: {
    oauth2?: GoogleAccountsOAuth2
  }
}

interface WindowWithGoogle extends Window {
  google?: GoogleNamespace
}

interface GmailDraftApiResponse {
  id?: string
  message?: {
    id?: string
    threadId?: string
  }
  error?: {
    code?: number
    message?: string
  }
}

// ── Date & Subject helpers ──────────────────────────────────────────────────────

/** Formats a Date as zero-padded "DD/MM" (e.g. "17/12"). */
export function formatDayMonth(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}`
}

/**
 * Builds the standardized classroom email subject:
 * "[Student Name] - [Activity/Mode] - [DD/MM]"
 * e.g. "Sofia - Solo Mode - 17/12"
 */
export function buildDeliverySubject(
  studentName: string,
  modeId: GameModeId,
  date: Date = new Date(),
): string {
  const cleanName = studentName.replace(/[\r\n]+/g, ' ').trim() || 'Student'
  const modeName = getModeDisplayName(modeId)
  return `${cleanName} - ${modeName} - ${formatDayMonth(date)}`
}

// ── Chunk-safe Base64 & MIME helpers ────────────────────────────────────────────

/**
 * Chunk-safe Uint8Array -> Base64 encoder.
 * Never spreads large Uint8Arrays into String.fromCharCode(...bytes).
 */
export function uint8ArrayToBase64(bytes: Uint8Array): string {
  const CHUNK_SIZE = 0x8000 // 32 KiB per chunk
  const chunks: string[] = []
  for (let offset = 0; offset < bytes.length; offset += CHUNK_SIZE) {
    const end = Math.min(offset + CHUNK_SIZE, bytes.length)
    let binary = ''
    for (let i = offset; i < end; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    chunks.push(binary)
  }
  return btoa(chunks.join(''))
}

/** Chunk-safe Uint8Array -> RFC 4648 Base64URL encoder (for Gmail API raw messages). */
export function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  return uint8ArrayToBase64(bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function wrapBase64Lines(base64: string, maxLineLength = 76): string {
  if (base64.length === 0) return ''
  const lines: string[] = []
  for (let i = 0; i < base64.length; i += maxLineLength) {
    lines.push(base64.slice(i, i + maxLineLength))
  }
  return lines.join('\r\n')
}

function stripHeaderLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function isPurePrintableAscii(value: string): boolean {
  return /^[\x20-\x7E]*$/.test(value)
}

/**
 * RFC 2047 UTF-8 Base64 header encoding for non-ASCII headers (e.g., accented names).
 * Splits cleanly at Unicode codepoint boundaries so every encoded-word stays <= 75 chars.
 */
function encodeRfc2047Header(value: string): string {
  const clean = stripHeaderLineBreaks(value)
  if (isPurePrintableAscii(clean)) {
    return clean
  }

  const MAX_CHUNK_BYTES = 42 // 42 raw bytes -> 56 base64 chars + 12 wrapper chars = 68 chars
  const encodedWords: string[] = []
  let currentText = ''
  let currentByteLen = 0

  for (const char of clean) {
    const charBytes = textEncoder.encode(char).length
    if (currentByteLen > 0 && currentByteLen + charBytes > MAX_CHUNK_BYTES) {
      const b64 = uint8ArrayToBase64(textEncoder.encode(currentText))
      encodedWords.push(`=?UTF-8?B?${b64}?=`)
      currentText = char
      currentByteLen = charBytes
    } else {
      currentText += char
      currentByteLen += charBytes
    }
  }

  if (currentText.length > 0) {
    const b64 = uint8ArrayToBase64(textEncoder.encode(currentText))
    encodedWords.push(`=?UTF-8?B?${b64}?=`)
  }

  return encodedWords.join('\r\n ')
}

function formatRfc2822Date(date: Date = new Date()): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ]
  const dayName = days[date.getUTCDay()]
  const dayNum = String(date.getUTCDate()).padStart(2, '0')
  const monthName = months[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  const hours = String(date.getUTCHours()).padStart(2, '0')
  const minutes = String(date.getUTCMinutes()).padStart(2, '0')
  const seconds = String(date.getUTCSeconds()).padStart(2, '0')
  return `${dayName}, ${dayNum} ${monthName} ${year} ${hours}:${minutes}:${seconds} +0000`
}

function sanitizeAttachmentFilename(rawFilename: string): {
  asciiFilename: string
  utf8Filename: string
} {
  const clean = stripHeaderLineBreaks(rawFilename)
    .replace(/[/\\:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

  const withExt = /\.docx$/i.test(clean) ? clean : `${clean || 'story'}.docx`

  const asciiBase = withExt
    .replace(/\.docx$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._ -]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

  const asciiFilename = `${asciiBase || 'story'}.docx`
  return { asciiFilename, utf8Filename: withExt }
}

function createMimeBoundary(): string {
  const randomBytes = new Uint8Array(12)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(randomBytes)
  } else {
    for (let i = 0; i < randomBytes.length; i++) {
      randomBytes[i] = Math.floor(Math.random() * 256)
    }
  }
  let hex = ''
  for (let i = 0; i < randomBytes.length; i++) {
    hex += randomBytes[i].toString(16).padStart(2, '0')
  }
  return `----=_Imaginarium_${hex}`
}

export interface EmlDraftParams {
  subject: string
  body: string
  docxBytes: Uint8Array
  filename: string
  to?: string
}

interface InternalMimeParams extends EmlDraftParams {
  includeUnsentHeader: boolean
}

function buildMimeMessageBytes(params: InternalMimeParams): Uint8Array {
  const boundary = createMimeBoundary()
  const cleanTo = params.to ? stripHeaderLineBreaks(params.to) : ''
  const encodedSubject = encodeRfc2047Header(params.subject)
  const { asciiFilename, utf8Filename } = sanitizeAttachmentFilename(params.filename)
  const normalizedBody = (params.body || DEFAULT_EMAIL_BODY).replace(/\r?\n/g, '\r\n')

  const headers: string[] = []
  if (params.includeUnsentHeader) {
    headers.push('X-Unsent: 1')
  }
  headers.push(`Date: ${formatRfc2822Date()}`)
  headers.push(`To: ${cleanTo}`)
  headers.push(`Subject: ${encodedSubject}`)
  headers.push('MIME-Version: 1.0')
  headers.push(`Content-Type: multipart/mixed; boundary="${boundary}"`)

  // Plain-text body part: use 7bit for short pure-ASCII text, base64 for UTF-8/long lines
  const isSimpleAsciiBody =
    /^[\x20-\x7E\r\n\t]*$/.test(normalizedBody) &&
    normalizedBody.split('\r\n').every(line => line.length <= 900)

  const textPartLines: string[] = [
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    `Content-Transfer-Encoding: ${isSimpleAsciiBody ? '7bit' : 'base64'}`,
    '',
    isSimpleAsciiBody
      ? normalizedBody
      : wrapBase64Lines(uint8ArrayToBase64(textEncoder.encode(normalizedBody))),
  ]

  // Word .docx attachment part
  const filenameParam =
    asciiFilename === utf8Filename
      ? `filename="${asciiFilename}"`
      : `filename="${asciiFilename}"; filename*=UTF-8''${encodeURIComponent(utf8Filename)}`

  const docxBase64 = wrapBase64Lines(uint8ArrayToBase64(params.docxBytes))
  const attachmentPartLines: string[] = [
    `--${boundary}`,
    `Content-Type: ${DOCX_MIME_TYPE}; name="${asciiFilename}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; ${filenameParam}`,
    '',
    docxBase64,
    `--${boundary}--`,
    '',
  ]

  const mimeString = [
    headers.join('\r\n'),
    '',
    textPartLines.join('\r\n'),
    attachmentPartLines.join('\r\n'),
  ].join('\r\n')

  return textEncoder.encode(mimeString)
}

// ── 1. RFC-2822 .eml Draft Builder & Download ───────────────────────────────────

/**
 * Builds a standards-compliant RFC-2822 `.eml` draft (`X-Unsent: 1`) with the
 * `.docx` already attached as Base64. Double-clicking it opens Outlook, Apple Mail,
 * or Thunderbird directly in editable Compose mode with an empty `To:` field.
 */
export function buildEmlDraftBytes(params: EmlDraftParams): Uint8Array {
  return buildMimeMessageBytes({
    ...params,
    includeUnsentHeader: true,
  })
}

export interface DownloadEmlDraftParams extends EmlDraftParams {
  emlFilename?: string
}

export function downloadEmlDraft(params: DownloadEmlDraftParams): void {
  const emlBytes = buildEmlDraftBytes(params)
  const copy = new Uint8Array(emlBytes.byteLength)
  copy.set(emlBytes)

  const blob = new Blob([copy], { type: 'message/rfc822' })
  const url = URL.createObjectURL(blob)

  const { asciiFilename } = sanitizeAttachmentFilename(params.filename)
  const downloadName = params.emlFilename
    ? (/\.eml$/i.test(params.emlFilename) ? params.emlFilename : `${params.emlFilename}.eml`)
    : asciiFilename.replace(/\.docx$/i, '.eml')

  const link = document.createElement('a')
  link.href = url
  link.download = downloadName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ── 2. Web Share API Level 2 (OS Share Sheet with .docx file) ───────────────────

export function canNativeShareDocx(): boolean {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function' ||
    typeof File === 'undefined'
  ) {
    return false
  }
  try {
    const probe = new File([''], 'story.docx', { type: DOCX_MIME_TYPE })
    return navigator.canShare({ files: [probe] })
  } catch {
    return false
  }
}

export interface ShareDocxParams {
  subject: string
  body: string
  file: File
}

export async function shareDocxViaOsSheet(
  params: ShareDocxParams,
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function'
  ) {
    return 'unsupported'
  }

  let canShareFile = false
  try {
    canShareFile = navigator.canShare({ files: [params.file] })
  } catch {
    return 'unsupported'
  }

  if (!canShareFile) {
    return 'unsupported'
  }

  try {
    await navigator.share({
      files: [params.file],
      title: params.subject,
      text: params.body,
    })
    return 'shared'
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return 'cancelled'
      }
      if (error.name === 'TypeError') {
        return 'unsupported'
      }
    }
    throw error
  }
}

// ── 3. Gmail API Draft Creation with Real .docx Attachment ──────────────────────

let gsiLoadPromise: Promise<void> | null = null

function getGoogleOAuth2(): GoogleAccountsOAuth2 | null {
  if (typeof window === 'undefined') return null
  return (window as WindowWithGoogle).google?.accounts?.oauth2 ?? null
}

function loadGoogleIdentityServices(): Promise<void> {
  if (getGoogleOAuth2()) {
    return Promise.resolve()
  }

  if (gsiLoadPromise) {
    return gsiLoadPromise
  }

  if (typeof document === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in a browser environment.'))
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    let finished = false

    const fail = (message: string) => {
      if (finished) return
      finished = true
      gsiLoadPromise = null
      reject(new Error(message))
    }

    const succeed = () => {
      if (finished) return
      if (!getGoogleOAuth2()) {
        fail('Google Identity Services loaded, but OAuth2 client was unavailable.')
        return
      }
      finished = true
      resolve()
    }

    const timeoutId = window.setTimeout(() => {
      fail('Timed out loading Google Sign-In. Check your internet connection or school firewall.')
    }, GSI_LOAD_TIMEOUT_MS)

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_URL}"]`,
    )

    if (existing) {
      if (getGoogleOAuth2()) {
        window.clearTimeout(timeoutId)
        succeed()
        return
      }
      existing.addEventListener(
        'load',
        () => {
          window.clearTimeout(timeoutId)
          succeed()
        },
        { once: true },
      )
      existing.addEventListener(
        'error',
        () => {
          window.clearTimeout(timeoutId)
          fail('Could not load Google Sign-In script (offline or blocked).')
        },
        { once: true },
      )
      return
    }

    const script = document.createElement('script')
    script.src = GSI_SCRIPT_URL
    script.async = true
    script.defer = true
    script.onload = () => {
      window.clearTimeout(timeoutId)
      succeed()
    }
    script.onerror = () => {
      window.clearTimeout(timeoutId)
      script.remove()
      fail('Could not load Google Sign-In (offline or blocked by network/ad-blocker).')
    }
    document.head.appendChild(script)
  })

  return gsiLoadPromise
}

function requestGmailAccessToken(clientId: string): Promise<string> {
  const oauth2 = getGoogleOAuth2()
  if (!oauth2) {
    return Promise.reject(new Error('Google OAuth2 client is not loaded.'))
  }

  return new Promise<string>((resolve, reject) => {
    let settled = false

    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: GMAIL_COMPOSE_SCOPE,
      callback: (response: GoogleTokenResponse) => {
        if (settled) return
        settled = true
        if (response.error) {
          const detail = response.error_description || response.error
          reject(new Error(`Google authorization failed: ${detail}`))
          return
        }
        if (!response.access_token) {
          reject(new Error('Google did not return an access token.'))
          return
        }
        resolve(response.access_token)
      },
      error_callback: (err: GoogleTokenClientError) => {
        if (settled) return
        settled = true
        if (err.type === 'popup_closed') {
          reject(new Error('Google sign-in popup was closed before completing.'))
        } else if (err.type === 'popup_failed_to_open') {
          reject(
            new Error('Google sign-in popup was blocked by your browser. Please allow popups and try again.'),
          )
        } else {
          reject(new Error(err.message || `Google sign-in error: ${err.type}`))
        }
      },
    })

    client.requestAccessToken({ prompt: '' })
  })
}

export interface CreateGmailDraftParams {
  clientId: string
  subject: string
  body: string
  docxBytes: Uint8Array
  filename: string
  to?: string
}

export interface GmailDraftResult {
  draftId: string
  draftUrl: string
}

/**
 * Creates a real Gmail draft in the signed-in user's mailbox with the Word `.docx`
 * already attached, subject pre-filled, body set, and `To:` left blank unless provided.
 */
export async function createGmailDraftWithAttachment(
  params: CreateGmailDraftParams,
): Promise<GmailDraftResult> {
  const trimmedClientId = params.clientId.trim()
  if (!trimmedClientId) {
    throw new Error('A Google OAuth Client ID is required to create a Gmail draft.')
  }

  await loadGoogleIdentityServices()
  const accessToken = await requestGmailAccessToken(trimmedClientId)

  const mimeBytes = buildMimeMessageBytes({
    subject: params.subject,
    body: params.body,
    docxBytes: params.docxBytes,
    filename: params.filename,
    to: params.to,
    includeUnsentHeader: false,
  })

  const rawBase64Url = uint8ArrayToBase64Url(mimeBytes)

  const response = await fetch(GMAIL_DRAFTS_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: {
        raw: rawBase64Url,
      },
    }),
  })

  let result: GmailDraftApiResponse = {}
  try {
    result = (await response.json()) as GmailDraftApiResponse
  } catch {
    // Response body wasn't JSON; handled below via response.ok
  }

  if (!response.ok) {
    const apiMsg = result.error?.message || `HTTP ${response.status}`
    throw new Error(`Could not create Gmail draft: ${apiMsg}`)
  }

  const draftId = result.id ?? ''
  const messageId = result.message?.id ?? ''
  const draftUrl = messageId
    ? `https://mail.google.com/mail/u/0/#drafts?compose=${encodeURIComponent(messageId)}`
    : 'https://mail.google.com/mail/u/0/#drafts'

  return { draftId, draftUrl }
}

// ── 4. Gmail Web Compose Fallback (+ optional automatic .docx download) ─────────

export interface GmailWebComposeParams {
  subject: string
  body: string
  to?: string
  docxBytes?: Uint8Array
  filename?: string
}

function triggerDocxDownload(docxBytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(docxBytes.byteLength)
  copy.set(docxBytes)
  const blob = new Blob([copy], { type: DOCX_MIME_TYPE })
  const url = URL.createObjectURL(blob)
  const { asciiFilename } = sanitizeAttachmentFilename(filename)

  const link = document.createElement('a')
  link.href = url
  link.download = asciiFilename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Opens Gmail web compose pre-filled with Subject & Body (and empty `To:` by default).
 * If `docxBytes` is supplied, downloads the `.docx` first so the student can attach it right away.
 */
export function openGmailWebComposeFallback(params: GmailWebComposeParams): void {
  if (params.docxBytes && typeof document !== 'undefined') {
    triggerDocxDownload(params.docxBytes, params.filename || 'story.docx')
  }

  const url = new URL('https://mail.google.com/mail/')
  url.searchParams.set('view', 'cm')
  url.searchParams.set('fs', '1')
  if (params.to?.trim()) {
    url.searchParams.set('to', stripHeaderLineBreaks(params.to))
  }
  url.searchParams.set('su', stripHeaderLineBreaks(params.subject))
  url.searchParams.set('body', params.body || DEFAULT_EMAIL_BODY)

  if (typeof window !== 'undefined') {
    window.open(url.toString(), '_blank', 'noopener,noreferrer')
  }
}
