'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react'

import { EvidenceCrop } from '@/components/triage/EvidenceCrop'
import { FindingHistory } from '@/components/triage/FindingHistory'
import { PositionCount } from '@/components/triage/PositionCount'
import { ReasonPicker } from '@/components/triage/ReasonPicker'
import { VerdictControl } from '@/components/triage/VerdictControl'
import {
  ARIA_FINDING_DETAIL,
  FACET_STATUS,
  NO_TOKEN,
  PANE_CLOSED_BY_VERDICT,
  PANE_EXPECTED,
  PANE_FOUND,
  PANE_INSTANCES,
  PANE_MEASURED,
  PANE_NOTE,
  PANE_PROPERTY,
  PANE_REASON,
  PANE_RECOMMENDATION,
  PANE_TOKEN,
  STATUS_LABELS,
  STEP_NEXT,
  STEP_PREVIOUS,
} from '@/components/triage/strings'
import { isClosingVerdict } from '@/components/triage/derive'
import {
  REASON_LABELS,
  type ReasonId,
  type TriageFinding,
  type Verdict,
} from '@/components/triage/types'
import type { ReasonDraft } from '@/lib/triage/store'

interface DetailPaneProps {
  finding: TriageFinding | null
  emptyLine: string
  position: number
  total: number
  draft: ReasonDraft | null
  paneRef: (node: HTMLElement | null) => void
  pickerRef: (node: HTMLDivElement | null) => void
  onStep: (delta: number) => void
  onSetVerdict: (verdict: Verdict) => void
  onQueueFix: () => void
  onPickReason: (reason: ReasonId) => void
  onNote: (note: string) => void
  onCommitDraft: () => void
  onCancelDraft: () => void
}

/** A mono label naming a value the scanner read. */
function ValueLabel({ children }: { children: string }) {
  return (
    <div className="text-text-secondary font-mono text-[11px] tracking-[0.06em]">{children}</div>
  )
}

/**
 * The restated values, on one line each rather than in a 52px stack. Four of
 * the five are already on the row, and they were spending 260px of an 846px
 * pane restating it while the evidence got 74px (layout H4).
 */
function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <ValueLabel>{label}</ValueLabel>
      <div className="text-text-primary truncate font-mono text-[13px] tabular-nums">{value}</div>
    </div>
  )
}

function Stepper({ label, onClick, up }: { label: string; onClick: () => void; up: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="border-border text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:outline-ring rounded-docked flex h-6 w-6 items-center justify-center border focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {up ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
    </button>
  )
}

/**
 * The docked detail pane. It carries the evidence and takes the verdict.
 * Docked rather than floating, so it gets a border and the docked radius and
 * spends no shadow, and its content never animates: at keyboard triage speed
 * a per selection transition queues into a stutter.
 *
 * Order: position, subject, claim, EVIDENCE, DECISION, status, then the
 * restated values, the instruction and the receipt. The verdict block used to
 * start at 632px inside a 668px pane, so the screen's primary action was below
 * the fold on first paint at both graded viewports (layout B2). The five
 * restated spec fields moved under it and collapse, because the row already
 * carries four of the five.
 */
export function DetailPane({
  finding,
  emptyLine,
  position,
  total,
  draft,
  paneRef,
  pickerRef,
  onStep,
  onSetVerdict,
  onQueueFix,
  onPickReason,
  onNote,
  onCommitDraft,
  onCancelDraft,
}: DetailPaneProps) {
  const [specOpen, setSpecOpen] = useState(true)
  const scroller = useRef<HTMLElement | null>(null)
  const evidence = useRef<HTMLDivElement | null>(null)

  /**
   * Opening the picker used to scroll the evidence off the top, so the values
   * a person was deciding about left the screen at the moment of the decision
   * (blind 9.2). The pane scrolls TO the evidence instead, which puts the crop
   * at the top of the fold and the whole draft under it.
   */
  useEffect(() => {
    if (!draft) return
    const pane = scroller.current
    const figure = evidence.current
    if (!pane || !figure) return
    // Measured against the pane's own box rather than an offsetParent that is
    // not guaranteed to be the pane, so the crop's frame clears the fold.
    const delta = figure.getBoundingClientRect().top - pane.getBoundingClientRect().top
    pane.scrollTo({ top: Math.max(0, pane.scrollTop + delta - 12) })
  }, [draft])

  return (
    <aside
      ref={(node) => {
        scroller.current = node
        paneRef(node)
      }}
      tabIndex={-1}
      aria-label={ARIA_FINDING_DETAIL}
      data-testid="detail-pane"
      className="border-border bg-bg-card rounded-docked wide:w-96 w-88 shrink-0 overflow-y-auto overscroll-contain border p-4 outline-none"
    >
      {finding ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-2">
            <PositionCount count={position} total={total} pad lead className="w-24" />
            <div className="flex items-center gap-1">
              <Stepper label={STEP_PREVIOUS} up onClick={() => onStep(-1)} />
              <Stepper label={STEP_NEXT} up={false} onClick={() => onStep(1)} />
            </div>
          </div>

          <h2 className="text-text-primary truncate font-mono text-[20px] leading-7 font-semibold">
            {finding.componentId}
          </h2>

          <p className="text-text-secondary text-[13px] leading-5">{finding.message}</p>

          <div ref={evidence}>
            <EvidenceCrop finding={finding} />
          </div>

          {draft ? (
            <ReasonPicker
              draft={draft}
              pickerRef={pickerRef}
              onPick={onPickReason}
              onNote={onNote}
              onCommit={onCommitDraft}
              onCancel={onCancelDraft}
            />
          ) : (
            <VerdictControl
              verdict={finding.verdict}
              canQueueFix={finding.verdict === 'deviation' && finding.status !== 'fix-queued'}
              queued={finding.status === 'fix-queued'}
              onSetVerdict={onSetVerdict}
              onQueueFix={onQueueFix}
            />
          )}

          <ValueRow
            label={FACET_STATUS}
            value={
              isClosingVerdict(finding.verdict)
                ? PANE_CLOSED_BY_VERDICT
                : STATUS_LABELS[finding.status]
            }
          />

          <div className="border-border flex flex-col gap-2 border-t pt-3">
            <button
              type="button"
              onClick={() => setSpecOpen((open) => !open)}
              aria-expanded={specOpen}
              data-testid="spec-toggle"
              className="text-text-secondary hover:text-text-primary focus-visible:outline-ring rounded-docked flex items-center gap-1 font-mono text-[11px] tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {specOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              {PANE_MEASURED}
            </button>
            {specOpen && (
              <div data-testid="spec-fields" className="flex flex-col gap-2">
                <ValueRow label={PANE_EXPECTED} value={finding.expectedValue} />
                <ValueRow label={PANE_FOUND} value={finding.implValue} />
                <ValueRow label={PANE_TOKEN} value={finding.figmaToken ?? NO_TOKEN} />
                <ValueRow label={PANE_PROPERTY} value={finding.property} />
                <ValueRow label={PANE_INSTANCES} value={String(finding.instanceCount)} />
              </div>
            )}
          </div>

          {finding.aiRecommendation && (
            <div className="flex flex-col gap-1">
              <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
                {PANE_RECOMMENDATION}
              </div>
              <p className="text-text-primary text-[13px] leading-5">{finding.aiRecommendation}</p>
            </div>
          )}

          {finding.reason && (
            <div className="flex flex-col gap-1">
              <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
                {PANE_REASON}
              </div>
              <p className="text-text-primary text-[13px] leading-5">
                {REASON_LABELS[finding.reason]}
              </p>
            </div>
          )}

          {finding.note && (
            <div className="flex flex-col gap-1">
              <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
                {PANE_NOTE}
              </div>
              <p className="text-text-primary text-[13px] leading-5">{finding.note}</p>
            </div>
          )}

          <FindingHistory history={finding.history} />
        </div>
      ) : (
        /* The pane held 384x670 of nothing whenever a filter removed the
           selected row (layout H6, interaction H2). A selection survives every
           view change now, so this state is reached only when the filter
           matches no row at all, and it says the same thing the list says. */
        <p data-testid="pane-empty" className="text-text-secondary text-[13px]">
          {emptyLine}
        </p>
      )}
    </aside>
  )
}
