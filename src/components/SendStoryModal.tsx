import React, { useMemo, useState } from 'react'
import { useGame } from '../context/GameContext'
import {
  buildDeliverySubject,
  canNativeShareDocx,
  createGmailDraftWithAttachment,
  DEFAULT_EMAIL_BODY,
  downloadEmlDraft,
  openGmailWebComposeFallback,
  shareDocxViaOsSheet,
} from '../services/emailDeliveryService'
import {
  buildMailtoLink,
  buildStoryDocxBytes,
  buildStoryDocxFile,
  buildStoryFilename,
  downloadStoryDocx,
} from '../utils/docxExport'
import type { StorySession } from '../types'

interface SendStoryModalProps {
  session: StorySession
  title: string
  setTitle: (v: string) => void
  studentName: string
  setStudentName: (v: string) => void
  storyText: string
  onClose: () => void
  onSaveBeforeSend?: () => Promise<void> | void
}

export function SendStoryModal({
  session,
  title,
  setTitle,
  studentName,
  setStudentName,
  storyText,
  onClose,
  onSaveBeforeSend,
}: SendStoryModalProps) {
  const { googleClientId } = useGame()
  const [includeEvaluation, setIncludeEvaluation] = useState(Boolean(session.evaluation))
  const [statusMessage, setStatusMessage] = useState<string>('')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [busyAction, setBusyAction] = useState<'gmail' | 'share' | null>(null)

  const today = useMemo(() => new Date(), [])
  const dateString = useMemo(
    () =>
      today.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [today]
  )

  const subject = useMemo(
    () => buildDeliverySubject(studentName, session.modeId, today),
    [studentName, session.modeId, today]
  )

  const filename = useMemo(
    () =>
      buildStoryFilename({
        title: title.trim() || undefined,
        studentName: studentName.trim() || undefined,
        modeId: session.modeId,
        dateObj: today,
      }),
    [title, studentName, session.modeId, today]
  )

  const supportsNativeShare = useMemo(() => canNativeShareDocx(), [])

  function getDocxParams() {
    return {
      title: title.trim() || 'Untitled Imaginarium Story',
      studentName: studentName.trim() || undefined,
      modeId: session.modeId,
      cefrLevel: session.cefrLevel,
      genres: session.genres,
      date: dateString,
      storyText,
      selectedCards: session.selectedCards,
      evaluation: includeEvaluation ? session.evaluation : undefined,
      filenameOverride: filename,
    }
  }

  async function handleDownloadWord() {
    setErrorMessage('')
    await onSaveBeforeSend?.()
    downloadStoryDocx(getDocxParams())
    setStatusMessage(`Downloaded "${filename}" to your device!`)
  }

  async function handleGoogleMail() {
    setErrorMessage('')
    setStatusMessage('')
    await onSaveBeforeSend?.()
    const docxBytes = buildStoryDocxBytes(getDocxParams())

    if (googleClientId.trim()) {
      setBusyAction('gmail')
      try {
        const { draftUrl } = await createGmailDraftWithAttachment({
          clientId: googleClientId.trim(),
          subject,
          body: DEFAULT_EMAIL_BODY,
          docxBytes,
          filename,
        })
        setStatusMessage(
          'Gmail draft created with your Word file attached! Opening Gmail—just add the recipient email and click Send.'
        )
        window.open(draftUrl, '_blank', 'noopener,noreferrer')
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.'
        setErrorMessage(
          `${msg} You can still use Gmail Compose below (your Word file downloads automatically).`
        )
      } finally {
        setBusyAction(null)
      }
      return
    }

    // No Google OAuth Client ID configured yet: download .docx + open pre-filled Gmail compose
    openGmailWebComposeFallback({
      subject,
      body: DEFAULT_EMAIL_BODY,
      docxBytes,
      filename,
    })
    setStatusMessage(
      `Downloaded "${filename}" and opened Gmail Compose with your subject & message ready. Drag the Word file into Gmail and add the recipient!`
    )
  }

  async function handleEmlDraft() {
    setErrorMessage('')
    await onSaveBeforeSend?.()
    const docxBytes = buildStoryDocxBytes(getDocxParams())
    downloadEmlDraft({
      subject,
      body: DEFAULT_EMAIL_BODY,
      docxBytes,
      filename,
    })
    setStatusMessage(
      'Downloaded ready-to-send email draft (.eml) with your Word document already attached! Double-click it to open in Outlook, Apple Mail, or Thunderbird.'
    )
  }

  async function handleNativeShare() {
    setErrorMessage('')
    setBusyAction('share')
    try {
      await onSaveBeforeSend?.()
      const file = buildStoryDocxFile(getDocxParams())
      const result = await shareDocxViaOsSheet({
        subject,
        body: DEFAULT_EMAIL_BODY,
        file,
      })
      if (result === 'shared') {
        setStatusMessage('Shared your Word story successfully!')
      } else if (result === 'unsupported') {
        setErrorMessage('Native file sharing is not supported on this browser.')
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not share file.')
    } finally {
      setBusyAction(null)
    }
  }

  async function handleMailto() {
    setErrorMessage('')
    await onSaveBeforeSend?.()
    downloadStoryDocx(getDocxParams())
    const link = buildMailtoLink({
      teacherEmail: '',
      title: title.trim() || 'Untitled Imaginarium Story',
      studentName: studentName.trim(),
      modeId: session.modeId,
      storyText,
    })
    window.open(link, '_blank')
    setStatusMessage(
      `Opened your default email app and saved "${filename}" locally so you can attach it.`
    )
  }

  return (
    <div
      className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="storybook-surface rounded-4xl max-w-xl w-full p-5 sm:p-6 flex flex-col gap-4 animate-card-pop my-auto max-h-[92vh] overflow-y-auto scroll-area"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-body font-extrabold uppercase tracking-widest text-deck-starter">
              📄 Export &amp; Mail Agent
            </span>
            <h2 className="font-display text-2xl text-ink leading-tight mt-0.5">
              Download or Send Your Story
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-paper-200 hover:bg-paper-300 text-ink flex items-center justify-center font-extrabold"
            aria-label="Close delivery modal"
          >
            ✕
          </button>
        </div>

        {/* Name & Title fields (gentle, right before sending) */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
              Student Name
            </label>
            <input
              type="text"
              value={studentName}
              onChange={e => setStudentName(e.target.value)}
              placeholder="e.g. Sofia"
              maxLength={80}
              className="px-3.5 py-2 rounded-2xl border-2 border-paper-200 bg-white font-body font-bold text-sm text-ink focus:outline-none focus:border-deck-starter"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-body font-extrabold uppercase tracking-wider text-ink-muted">
              Story Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Name your story..."
              maxLength={90}
              className="px-3.5 py-2 rounded-2xl border-2 border-paper-200 bg-white font-display text-sm text-ink focus:outline-none focus:border-deck-starter"
            />
          </div>
        </div>

        {/* Live Email Preview Card */}
        <div className="rounded-2xl bg-paper-100 border border-paper-300 p-3.5 text-xs font-body flex flex-col gap-1.5">
          <p className="font-extrabold uppercase tracking-wider text-ink-muted text-[0.65rem]">
            Pre-filled Email Preview
          </p>
          <div className="flex gap-2">
            <span className="font-extrabold text-ink-muted w-14">To:</span>
            <span className="italic text-ink-muted">(You enter the teacher&apos;s email!)</span>
          </div>
          <div className="flex gap-2">
            <span className="font-extrabold text-ink-muted w-14">Subject:</span>
            <span className="font-extrabold text-ink">{subject}</span>
          </div>
          <div className="flex gap-2">
            <span className="font-extrabold text-ink-muted w-14">Body:</span>
            <span className="text-ink">&ldquo;{DEFAULT_EMAIL_BODY}&rdquo;</span>
          </div>
          <div className="flex gap-2 items-center pt-1">
            <span className="font-extrabold text-ink-muted w-14">File:</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-paper-300 font-extrabold text-ink">
              📎 {filename}
            </span>
          </div>
        </div>

        {session.evaluation && (
          <label className="inline-flex items-center gap-2 text-xs font-body font-bold text-ink-light cursor-pointer">
            <input
              type="checkbox"
              checked={includeEvaluation}
              onChange={e => setIncludeEvaluation(e.target.checked)}
              className="accent-deck-starter"
            />
            Include the 7-category Star Plaque &amp; Medals inside the Word document
          </label>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleGoogleMail}
            disabled={busyAction !== null}
            className="btn-primary w-full py-3 text-sm sm:text-base justify-between px-5"
          >
            <span className="flex items-center gap-2">
              <span>✉️</span>
              <span>
                {busyAction === 'gmail'
                  ? 'Connecting Google & attaching Word...'
                  : googleClientId
                    ? 'Connect Google · Open Gmail Draft with Word Attached'
                    : 'Open in Gmail (downloads Word + pre-fills email)'}
              </span>
            </span>
            <span className="text-xs opacity-90">→</span>
          </button>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleEmlDraft}
              className="btn-secondary py-2.5 text-xs sm:text-sm"
              title="Downloads a ready-to-send .eml draft with the Word doc already attached for Outlook / Apple Mail"
            >
              📬 Other Mail (.eml with Word attached)
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="btn-secondary py-2.5 text-xs sm:text-sm"
            >
              📄 Download Word (.docx) Only
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            {supportsNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={busyAction !== null}
                className="text-xs font-body font-extrabold text-deck-phrase hover:underline"
              >
                📱 Share .docx via device mail app
              </button>
            )}
            <button
              type="button"
              onClick={handleMailto}
              className="text-xs font-body font-extrabold text-ink-muted hover:text-ink hover:underline ml-auto"
            >
              Use default mail app (mailto)
            </button>
          </div>
        </div>

        {/* Status / Error */}
        {statusMessage && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-xs font-body font-bold text-emerald-900">
            ✅ {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-2xl bg-rose-50 border border-rose-300 px-3.5 py-2.5 text-xs font-body font-bold text-rose-900">
            ⚠️ {errorMessage}
          </div>
        )}
      </div>
    </div>
  )
}
