import type { Deviation } from '@/components/deviation-panel'

/**
 * Wave 0 data contract for the atlas triage screen.
 * Extends the panel's existing Deviation interface
 * (components/deviation-panel.tsx:11-22) per
 * BRIEF-AMENDMENTS-2026-09-06.md section F item 9.
 * Read by lib/schemas/triage.ts and scripts/gen-atlas-data.ts.
 */

/** Real category values, read from data/demo-deviations.ts. Never invent a sixth. */
export type TriageCategory = 'color' | 'radius' | 'sizing' | 'spacing' | 'typography'

/**
 * Is the drift real. Set by a person (amendments section C, table in
 * brief section 2.1). `false-positive` is new: the scanner is wrong.
 */
export type Verdict = 'undecided' | 'deviation' | 'intentional' | 'false-positive'

/**
 * What has happened. Set by the system, or a person triggering it.
 * `closed-by-verdict` is new: setting verdict to `intentional` or
 * `false-positive` closes the finding (amendments section C.3).
 */
export type Status = 'open' | 'fix-queued' | 'fixed' | 'reopened' | 'closed-by-verdict'

/**
 * Union of the reason ids from both lists in amendments section C.3:
 * the six `intentional` reasons (brief section 2.1) plus the three
 * `false-positive` reasons. `duplicate` and `other` are shared across
 * both lists; `scanner-error` is new to the false-positive list.
 */
export type ReasonId =
  | 'spec-stale'
  | 'local-override'
  | 'third-party'
  | 'accepted-risk'
  | 'duplicate'
  | 'other'
  | 'scanner-error'

/** Reason id to display string, both lists (amendments section C.3). */
export const REASON_LABELS: Record<ReasonId, string> = {
  'spec-stale': 'Spec is stale',
  'local-override': 'Local override',
  'third-party': 'Third-party component',
  'accepted-risk': 'Accepted risk, tracked',
  duplicate: 'Duplicate of another finding',
  other: 'Other (required note)',
  'scanner-error': 'Scanner error',
}

export interface HistoryEntry {
  at: number
  actor: 'scanner' | 'rotem'
  action: string
  reason?: ReasonId
  note?: string
}

/** The real location box shape, percentages of the 1024x640 mock. */
export interface TriageLocation {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Extends the panel's Deviation interface. `implValue` and `expectedValue`
 * narrow from optional to required, the same pattern already used by
 * `DemoDeviation` in data/demo-deviations.ts.
 */
export interface TriageFinding extends Deviation {
  implValue: string
  expectedValue: string
  category: TriageCategory
  property: string
  location: TriageLocation
  /**
   * The words the crop caption adds when the marker is a PART of the component
   * rather than the whole of it. Present only when the component's own element
   * is bigger than the one crop window, so the crop marks the painted subject
   * inside it (a row's name and date, a card's title) and says which. Absent
   * means the marker IS the component. A caption may not name a thing the
   * pixels do not hold, which is what this field exists to keep true.
   */
  locationPart?: string
  verdict: Verdict
  status: Status
  reason?: ReasonId
  note?: string
  instanceCount: number
  firstSeenScan: 'atlas-041' | 'atlas-042'
  history: HistoryEntry[]
}

/**
 * Amendments section C.3, the coherence rule between the two axes:
 * status advances only while verdict is `deviation` (open, fix-queued,
 * fixed, reopened, in any combination). Setting verdict to `intentional`
 * or `false-positive` closes the finding (`closed-by-verdict`). `undecided`
 * is always `open`. No incoherent pair passes this check.
 */
export function isCoherent(finding: Pick<TriageFinding, 'verdict' | 'status'>): boolean {
  if (finding.verdict === 'undecided') {
    return finding.status === 'open'
  }
  if (finding.verdict === 'intentional' || finding.verdict === 'false-positive') {
    return finding.status === 'closed-by-verdict'
  }
  return (
    finding.status === 'open' ||
    finding.status === 'fix-queued' ||
    finding.status === 'fixed' ||
    finding.status === 'reopened'
  )
}
