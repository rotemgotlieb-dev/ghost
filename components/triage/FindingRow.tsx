'use client'

import { memo } from 'react'

import { ROW_GRID } from '@/components/triage/row-grid'
import { SeverityMeter } from '@/components/triage/SeverityMeter'
import { NO_TOKEN, STATUS_ROW_LABELS, VERDICT_LABELS } from '@/components/triage/strings'
import type { TriageFinding } from '@/components/triage/types'

interface FindingRowProps {
  finding: TriageFinding
  selected: boolean
  height: number
  onSelect: (id: string) => void
  registerRef: (id: string, node: HTMLLIElement | null) => void
}

/** The id `aria-activedescendant` on the listbox points at. */
export function rowDomId(findingId: string): string {
  return `finding-${findingId}`
}

/**
 * One finding. Seven fields, no authored sentence: everything on the row is a
 * value the scanner read, plus the two decision cells.
 *
 * Verdict and status are separate grid columns, each on its own axis, so the
 * status can be read straight down the column instead of starting wherever the
 * verdict's word length happened to end. The verdict carries full ink at 12px
 * because a person decided it; the status sits one ink step quieter at mono
 * 11px because the system wrote it. The quieter step is `--text-secondary`,
 * reached by raising the verdict rather than by dropping the status, since
 * amendment E keeps `--text-tertiary` off every row.
 */
function FindingRowInner({ finding, selected, height, onSelect, registerRef }: FindingRowProps) {
  return (
    <li
      ref={(node) => registerRef(finding.id, node)}
      id={rowDomId(finding.id)}
      role="option"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      data-finding-id={finding.id}
      onClick={() => onSelect(finding.id)}
      style={{
        height,
        // The one place the brand indigo appears as a rail: it marks the row
        // the keyboard is on. Drawn inside, so selection never moves a column.
        boxShadow: selected ? 'inset 2px 0 0 0 var(--brand)' : undefined,
      }}
      className={`${ROW_GRID} border-border focus-visible:outline-ring cursor-default border-b outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 forced-colors:aria-selected:[outline:2px_solid_Highlight] forced-colors:aria-selected:[outline-offset:-2px] ${
        // Under forced colors the selected ground and the indigo rail are both
        // dropped, so the row is drawn with an outline, which is not. The rule
        // rides the `aria-selected` variant rather than this ternary, because a
        // plain `forced-colors:outline` utility loses to the `outline-none`
        // that keeps the UA ring off the row: same specificity, later in the
        // sheet. The compound selector outranks it.
        selected ? 'bg-bg-hover' : 'hover:bg-bg-hover/60'
      }`}
    >
      <SeverityMeter severity={finding.severity} />
      <span className="text-text-primary truncate font-mono text-[13px]">
        {finding.componentId}
      </span>
      <span className="text-text-secondary truncate font-mono text-[12px]">
        {finding.figmaToken ?? NO_TOKEN}
      </span>
      <span className="text-text-secondary truncate font-mono text-[12px] tabular-nums">
        <span className="wide:inline hidden">
          {finding.expectedValue} → {finding.implValue}
        </span>
        {/* The narrow register's own value. The variant that is not showing is
            `display: none`, so it is out of the accessibility tree and out of
            `innerText`; only a raw `textContent` read sees both. */}
        <span className="wide:hidden">{finding.implValue}</span>
      </span>
      <span className="text-text-secondary text-right font-mono text-[12px] tabular-nums">
        x{finding.instanceCount}
      </span>
      <span className="text-text-primary truncate text-[12px] tracking-[0.06em] whitespace-nowrap">
        {VERDICT_LABELS[finding.verdict]}
      </span>
      <span className="text-text-secondary truncate font-mono text-[11px] tracking-[0.06em] whitespace-nowrap">
        {STATUS_ROW_LABELS[finding.status]}
      </span>
    </li>
  )
}

export const FindingRow = memo(FindingRowInner)
