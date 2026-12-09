/**
 * Every string a person reads on /scan/atlas-042, quoted from the screen's
 * copy deck.
 * No count is written here: counts are computed from the parsed array and
 * composed at render time.
 */

import type { ReasonId, Status, Verdict } from '@/components/triage/types'

/** Region B, workspace header. */
export const SCAN_PREFIX = 'scan'
export const PAGE_NAME = 'Meridian · payments dashboard'
/**
 * The pages this scan walked. atlas-042 is one page read in depth, so the
 * header's page count is this list's length rather than a typed number.
 */
export const PAGES_SCANNED = [PAGE_NAME]
export const WORD_FINDING = 'finding'
export const WORD_COMPONENT = 'component'
export const WORD_PAGE = 'page'
export const WORD_SCANNED = 'scanned'
/**
 * The header's counter names the STATUS axis's `open` set, the same query the
 * rail's OPEN facet runs, in the same casing. One word, one number
 * (verifier R3, 2026-09-07).
 */
export const WORD_OPEN = 'OPEN'

/** Region C, toolbar. */
export const GROUP_LABEL = 'Group'
export const REGISTER_DEFAULT = 'DEFAULT'
export const REGISTER_COMPACT = 'COMPACT'
export const FILTER_PLACEHOLDER = 'Filter component, token or property'
export const SAVED_VIEW_NAME = 'Accepted with no reason'
export const CLEAR_FILTERS = 'Clear filters'

/** Region D, filter rail. */
export const FACET_RULE_LINE = 'Within a group, any. Across groups, all.'

/** Region E, column headers. */
export const COL_SEVERITY = 'SEV'
export const COL_COMPONENT = 'COMPONENT'
export const COL_TOKEN = 'TOKEN'
export const COL_DELTA = 'EXPECTED → FOUND'
export const COL_FOUND = 'FOUND'
export const COL_INSTANCES = 'INST'
export const COL_VERDICT = 'VERDICT'
export const COL_STATUS = 'STATUS'

/** Region E, a finding the scanner read no token for. */
export const NO_TOKEN = 'no token'

/** Region G, detail pane section labels. */
export const PANE_EXPECTED = 'EXPECTED'
export const PANE_FOUND = 'FOUND'
export const PANE_TOKEN = 'TOKEN'
export const PANE_PROPERTY = 'PROPERTY'
export const PANE_INSTANCES = 'INSTANCES'
export const PANE_RECOMMENDATION = 'Recommendation'
export const PANE_VERDICT = 'Verdict'
export const PANE_REASON = 'Reason'
export const PANE_NOTE = 'Note'
export const PANE_HISTORY = 'History'
export const PANE_CLOSED_BY_VERDICT = 'CLOSED BY VERDICT'
export const CROP_CAPTION_SUFFIX = 'production render'
/**
 * `Scroll to see the rest.` is gone with the thing it described. Every crop is
 * one fixed window at 1:1 with its marker whole inside it, so no crop scrolls
 * and a hint offering to scroll would be a control that does nothing.
 */
/** A location box that names no region of the mock has nothing to show. */
export const CROP_NO_CAPTURE = 'No capture for this location.'
export const STEP_PREVIOUS = 'Previous finding'
export const STEP_NEXT = 'Next finding'

/** Region H, verdict control and reason picker. */
export const QUEUE_FIX = 'Queue fix'
export const REASON_REQUIRED_LINE = "Required. The reason is written into this finding's history."
export const NOTE_OPTIONAL = 'Optional note'
export const NOTE_REQUIRED = 'Required note'
export const SAVE_VERDICT = 'Save verdict'
export const CANCEL = 'Cancel'

/** Region I, per-finding history. */
export const ACTOR_ROTEM = 'Rotem'

/** Region J, the three designed empty states. */
export const EMPTY_FILTER_HEADING = 'No findings match this filter.'
export const EMPTY_FILTER_BODY = 'Clear a facet to widen the set.'
export const EMPTY_SAVED_VIEW_BODY = 'Every accepted finding has a reason.'
export const EMPTY_SCAN_HEADING = 'No scan with that id.'
export const EMPTY_SCAN_BODY = 'Two scans exist:'
export const EMPTY_SCAN_GLOSS_ATLAS = 'the full scan'
export const EMPTY_SCAN_GLOSS_MERIDIAN = 'the demo scan'
/** Quoted from brief 4.7. The width itself is composed from the constant. */
export const REFUSAL_HEAD = 'This workspace needs '
export const REFUSAL_TAIL = 'px or wider. It is built for a desktop triage session.'
export const REFUSAL_COUNT_TAIL = 'in'

/** Region K, key caps. Each cap is printed on the control its key drives. */
export const CAP_DEVIATION = '1'
export const CAP_INTENTIONAL = '2'
export const CAP_FALSE_POSITIVE = '3'
export const CAP_QUEUE_FIX = 'F'
export const CAP_GROUP = 'G'
export const CAP_FILTER = '/'

/** Verdict labels. Inter, because a person decided it. */
export const VERDICT_LABELS: Record<Verdict, string> = {
  undecided: 'UNDECIDED',
  deviation: 'DEVIATION',
  intentional: 'INTENTIONAL',
  'false-positive': 'FALSE POSITIVE',
}

/**
 * Status labels. Mono, because the system wrote them. `fix-queued` renders
 * QUEUED in every region: one state never gets two names on this screen.
 */
export const STATUS_LABELS: Record<Status, string> = {
  open: 'OPEN',
  'fix-queued': 'QUEUED',
  fixed: 'FIXED',
  reopened: 'REOPENED',
  'closed-by-verdict': PANE_CLOSED_BY_VERDICT,
}

/**
 * The row's status sub-column is 58px, which `CLOSED BY VERDICT` (123px) does
 * not fit. The row prints the short form so every one of the 247 rows renders
 * a status and the rail's CLOSED BY VERDICT facet has a cell to point at; the
 * rail and the pane, which have the room, keep the full phrase.
 */
export const STATUS_ROW_LABELS: Record<Status, string> = {
  ...STATUS_LABELS,
  'closed-by-verdict': 'CLOSED',
}

/** Region G, the collapsible block of values the row already carries. */
export const PANE_MEASURED = 'MEASURED VALUES'

/** Region H, the verdict a person is part way through committing. */
export const PENDING_LABEL = 'Pending'

/**
 * Region L, spoken only. The polite live region that says a verdict landed,
 * and the verdict words as a screen reader should hear them.
 */
export const ANNOUNCE_VERDICT_SAVED = 'Verdict saved'
export const VERDICT_SPOKEN: Record<Verdict, string> = {
  undecided: 'undecided',
  deviation: 'deviation',
  intentional: 'intentional',
  'false-positive': 'false positive',
}

/** Region L, the names assistive tech reads for the four unlabelled regions. */
export const ARIA_FINDINGS = 'Findings'
export const ARIA_FILTERS = 'Filters'
export const ARIA_FINDING_DETAIL = 'Finding detail'

/** Facet group headers. */
export const FACET_SEVERITY = 'SEVERITY'
export const FACET_TYPE = 'TYPE'
export const FACET_CATEGORY = 'CATEGORY'
export const FACET_VERDICT = 'VERDICT'
export const FACET_STATUS = 'STATUS'

/**
 * The reason list a closing verdict picks from. `intentional` offers six,
 * `false-positive` offers three, per the amendments section C.3.
 */
export const INTENTIONAL_REASONS: ReasonId[] = [
  'spec-stale',
  'local-override',
  'third-party',
  'accepted-risk',
  'duplicate',
  'other',
]

export const FALSE_POSITIVE_REASONS: ReasonId[] = ['scanner-error', 'duplicate', 'other']

/** Group axis labels, shown on the one grouping control. */
export const AXIS_SEVERITY = 'severity'
export const AXIS_COMPONENT = 'component'
