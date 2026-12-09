'use client'

import { useCallback, useEffect, useRef } from 'react'

import { DURATION_REASON_PICKER_MS } from '@/components/triage/constants'
import {
  CANCEL,
  FALSE_POSITIVE_REASONS,
  INTENTIONAL_REASONS,
  NOTE_OPTIONAL,
  NOTE_REQUIRED,
  PANE_REASON,
  PENDING_LABEL,
  REASON_REQUIRED_LINE,
  SAVE_VERDICT,
  VERDICT_LABELS,
} from '@/components/triage/strings'
import { REASON_LABELS, type ReasonId, type Verdict } from '@/components/triage/types'
import type { ReasonDraft } from '@/lib/triage/store'

interface ReasonPickerProps {
  draft: ReasonDraft
  onPick: (reason: ReasonId) => void
  onNote: (note: string) => void
  onCommit: () => void
  onCancel: () => void
  pickerRef: (node: HTMLDivElement | null) => void
}

function reasonsFor(verdict: Verdict): ReasonId[] {
  return verdict === 'false-positive' ? FALSE_POSITIVE_REASONS : INTENTIONAL_REASONS
}

/**
 * The justification beat. A closing verdict cannot be committed without a
 * reason, and the reason is written into the finding's history, which is what
 * makes the decision defensible later. One list plus one optional note, and
 * nothing more: a heavy multi field dismissal form is a field people lie in.
 *
 * It takes the verdict control's slot rather than stacking under it, which is
 * why it names the pending verdict on its own line: the four segments are not
 * on screen to show a pressed state while a draft is open, and the one moment
 * the screen demands a decision was the one moment it did not say which
 * decision was pending (interaction M2, blind 7.1).
 *
 * It owns its own keys. Arrows roll through the reasons and never reach the
 * list, `Enter` commits once a reason is picked, and neither one discards the
 * draft: an ArrowDown inside six options used to destroy the picker and throw
 * the required reason away without a word (interaction B1).
 *
 * Floating and transient, so this is the one surface that spends the shadow
 * and the floating radius, and the one motion on the screen: 160ms, because
 * it interrupts.
 */
export function ReasonPicker({
  draft,
  onPick,
  onNote,
  onCommit,
  onCancel,
  pickerRef,
}: ReasonPickerProps) {
  const reasons = reasonsFor(draft.verdict)
  const options = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    // The pane scrolls itself to keep the evidence in frame, so the picker
    // takes focus without letting the browser scroll to it.
    options.current[0]?.focus({ preventScroll: true })
  }, [draft.findingId, draft.verdict])

  const noteRequired = draft.reason === 'other'
  const commitReady = draft.reason !== null && (!noteRequired || draft.note.trim() !== '')

  const moveWithin = useCallback(
    (from: number, delta: number) => {
      const next = Math.min(reasons.length - 1, Math.max(0, from + delta))
      options.current[next]?.focus({ preventScroll: true })
    },
    [reasons.length],
  )

  return (
    <div
      ref={pickerRef}
      data-testid="reason-picker"
      style={{
        transitionDuration: `${DURATION_REASON_PICKER_MS}ms`,
        boxShadow: 'var(--shadow-elevated)',
      }}
      className="border-border bg-bg-card rounded-float flex flex-col gap-2 border p-3 opacity-100 transition-opacity motion-reduce:transition-none"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
          {PANE_REASON}
        </div>
        <div data-testid="pending-verdict" className="text-text-primary text-[12px]">
          {PENDING_LABEL}: {VERDICT_LABELS[draft.verdict]}
        </div>
      </div>
      <p className="text-text-secondary text-[12px] leading-4">{REASON_REQUIRED_LINE}</p>
      {/* One column, one reading axis. Two columns fit the height but wrapped
          half the labels onto a second line, which turns a list of six
          choices into a ragged block. The pane scrolls to the evidence when
          the draft opens, so the height is affordable. */}
      <ul className="flex flex-col">
        {reasons.map((reason, index) => (
          <li key={reason}>
            <button
              ref={(node) => {
                options.current[index] = node
              }}
              type="button"
              onClick={() => onPick(reason)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                  moveWithin(index, 1)
                  event.preventDefault()
                } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                  moveWithin(index, -1)
                  event.preventDefault()
                }
              }}
              aria-pressed={draft.reason === reason}
              data-testid={`reason-${reason}`}
              className={`hover:bg-bg-hover focus-visible:outline-ring rounded-docked w-full px-2 py-1 text-left text-[13px] leading-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
                draft.reason === reason ? 'bg-bg-hover text-text-primary' : 'text-text-secondary'
              }`}
            >
              {REASON_LABELS[reason]}
            </button>
          </li>
        ))}
      </ul>
      <input
        type="text"
        value={draft.note}
        onChange={(event) => onNote(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && commitReady) {
            onCommit()
            event.preventDefault()
          }
        }}
        placeholder={noteRequired ? NOTE_REQUIRED : NOTE_OPTIONAL}
        aria-label={noteRequired ? NOTE_REQUIRED : NOTE_OPTIONAL}
        data-testid="reason-note"
        className="border-border focus-within:border-text-secondary text-text-primary placeholder:text-text-tertiary rounded-docked h-8 border px-2 text-[13px] outline-none"
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCommit}
          disabled={!commitReady}
          data-testid="save-verdict"
          className={`focus-visible:outline-ring rounded-docked h-8 px-3 text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
            commitReady
              ? 'bg-brand text-text-primary'
              : 'border-border text-text-tertiary cursor-not-allowed border'
          }`}
        >
          {SAVE_VERDICT}
        </button>
        <button
          type="button"
          onClick={onCancel}
          data-testid="cancel-draft"
          className="text-text-secondary hover:text-text-primary focus-visible:outline-ring rounded-docked text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {CANCEL}
        </button>
      </div>
    </div>
  )
}
