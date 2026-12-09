/**
 * Seeded generator for the atlas-042 triage finding set.
 *
 * Emits data/atlas-042.ts (247 findings total: 30 hand rows + 217 generated
 * rows, parsed through parseFindings at import) and, when the hand-authored
 * JSON is not yet on disk, a placeholder data/atlas-042-hand.ts standing in
 * for it.
 *
 * Self-contained on purpose: this file runs under plain
 * `node --experimental-strip-types`, which does not resolve the repo's `@/`
 * path alias or accept extensioned relative imports (tsc forbids those
 * without `allowImportingTsExtensions`, which is not set here). The literal
 * union types below mirror components/triage/types.ts; keep them in sync
 * by hand if that file's unions change.
 *
 * Run: pnpm gen:atlas [-- --hand <path-to-json>]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// ---------------------------------------------------------------------------
// Mirrored literal types (components/triage/types.ts). Runtime-only file, so
// these are plain string unions, not imports. See file header.
// ---------------------------------------------------------------------------

type DeviationType = 'breaking' | 'drift' | 'undocumented'
type DeviationSeverity = 'low' | 'medium' | 'high' | 'critical'
type TriageCategory = 'color' | 'radius' | 'sizing' | 'spacing' | 'typography'
type Verdict = 'undecided' | 'deviation' | 'intentional' | 'false-positive'
type Status = 'open' | 'fix-queued' | 'fixed' | 'reopened' | 'closed-by-verdict'
type ReasonId =
  | 'spec-stale'
  | 'local-override'
  | 'third-party'
  | 'accepted-risk'
  | 'duplicate'
  | 'other'
  | 'scanner-error'
type FirstSeenScan = 'atlas-041' | 'atlas-042'

interface TriageLocation {
  x: number
  y: number
  width: number
  height: number
}

interface HistoryEntry {
  at: number
  actor: 'scanner' | 'rotem'
  action: string
  reason?: ReasonId
  note?: string
}

interface GeneratedRow {
  id: string
  componentId: string
  type: DeviationType
  severity: DeviationSeverity
  message: string
  figmaToken: string
  implValue: string
  expectedValue: string
  aiRecommendation: string
  category: TriageCategory
  property: string
  location: TriageLocation
  /** Present only when the marker is a PART of the component (see COMPONENTS). */
  locationPart?: string
  verdict: Verdict
  status: Status
  reason?: ReasonId
  note?: string
  instanceCount: number
  firstSeenScan: FirstSeenScan
  history: HistoryEntry[]
}

// ---------------------------------------------------------------------------
// Seeded RNG (mulberry32). Fixed integer seed so the set is reproducible.
// ---------------------------------------------------------------------------

const SEED = 20260904

function mulberry32(seed: number): () => number {
  let a = seed
  return function nextRandom(): number {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(rng: () => number, pool: readonly T[]): T {
  if (pool.length === 0) throw new Error('pick: empty pool')
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length))
  const value = pool[index]
  if (value === undefined) throw new Error('pick: index out of range')
  return value
}

function shuffle<T>(rng: () => number, input: readonly T[]): T[] {
  const arr = [...input]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const ai = arr[i]
    const aj = arr[j]
    if (ai === undefined || aj === undefined) throw new Error('shuffle: index out of range')
    arr[i] = aj
    arr[j] = ai
  }
  return arr
}

function repeat<T extends object>(value: T, count: number): T[] {
  return Array.from({ length: count }, () => ({ ...value }))
}

function expand<T>(entries: ReadonlyArray<readonly [T, number]>): T[] {
  const out: T[] = []
  for (const [value, count] of entries) {
    for (let i = 0; i < count; i++) out.push(value)
  }
  return out
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min
  return Math.min(max, Math.max(min, value))
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function at<T>(arr: readonly T[], index: number): T {
  const value = arr[index]
  if (value === undefined) throw new Error(`at: index ${index} out of range`)
  return value
}

// ---------------------------------------------------------------------------
// Scan timestamps (brief section 4.1: atlas-041 dated 2026-08-28, atlas-042
// dated 2026-09-04).
// ---------------------------------------------------------------------------

const DAY_MS = 86_400_000
const ATLAS_041_MS = Date.UTC(2026, 7, 28)
const ATLAS_042_MS = Date.UTC(2026, 8, 4)

// ---------------------------------------------------------------------------
// MEASURED MOCK REGIONS (data/mock-regions.json).
//
// Written by scripts/measure-mock-boxes.mjs off the rendered ProductionPanel,
// never typed. Every location box on this screen is derived from a rectangle
// the mock actually paints, because the evidence crop is the one place the
// tool shows the thing it is arguing about, and a typed percentage is a guess
// about a layout nobody measured. The guesses cost 38 boxes framing flat
// background with nothing in them and 185 boxes cutting their own subject
// (crop diagnostic, 2026-09-07).
// ---------------------------------------------------------------------------

interface MeasuredRect {
  x: number
  y: number
  width: number
  height: number
}

interface MeasuredNode {
  path: string
  tag: string
  rect: MeasuredRect
  ink: MeasuredRect | null
  glyph: MeasuredRect | null
  borderTop: MeasuredRect | null
  paintsItself: boolean
  /** What the mock's own markup says this element IS (`data-role`). */
  role: string | null
}

interface MockRegions {
  mock: { width: number; height: number }
  signature: string
  nodes: Record<string, MeasuredNode>
}

/**
 * The structure of the mock this map was authored against. If
 * components/mock-visual-blocks.tsx changes shape, re-run
 * `node scripts/measure-mock-boxes.mjs`, look at the new tree, and fix the map
 * here. Generation fails loudly rather than sliding all 247 boxes off their
 * subjects in silence.
 */
const MOCK_SIGNATURE = 'ac7e1a4293bc2437'

/**
 * Breathing room, in mock pixels, between the marker box and its subject's
 * paint. Four is enough to clear a glyph's antialiasing and a card's 3px drop
 * shadow, and small enough that the box still reads as pointing at ONE thing.
 */
const BOX_MARGIN_PX = 4

function readMockRegions(): MockRegions {
  const regionsPath = path.resolve(
    fileURLToPath(import.meta.url),
    '..',
    '..',
    'data',
    'mock-regions.json',
  )
  if (!existsSync(regionsPath)) {
    throw new Error(
      `data/mock-regions.json is missing. Serve the app and run: node scripts/measure-mock-boxes.mjs`,
    )
  }
  const parsed: unknown = JSON.parse(readFileSync(regionsPath, 'utf8'))
  const regions = parsed as MockRegions
  if (typeof regions.signature !== 'string' || typeof regions.nodes !== 'object') {
    throw new Error('data/mock-regions.json is not the shape measure-mock-boxes.mjs writes')
  }
  if (regions.signature !== MOCK_SIGNATURE) {
    throw new Error(
      `the mock changed: data/mock-regions.json signature is ${regions.signature}, the region map ` +
        `below was authored against ${MOCK_SIGNATURE}. Re-read the measured tree and fix the map.`,
    )
  }
  return regions
}

const MOCK = readMockRegions()

/**
 * The one crop window, READ OUT OF THE COMPONENT THAT RENDERS IT rather than
 * retyped here. Every crop is this window at 1:1, so a marker that does not fit
 * it can never be shown whole, and the generator refuses to emit one. Two files
 * holding the same number by hand is how the number drifts.
 */
function readCropWindow(): { width: number; height: number } {
  const constantsPath = path.resolve(
    fileURLToPath(import.meta.url),
    '..',
    '..',
    'components',
    'triage',
    'constants.ts',
  )
  const source = readFileSync(constantsPath, 'utf8')
  const read = (name: string): number => {
    const found = new RegExp(`export const ${name} = (\\d+)`).exec(source)
    if (found === null) throw new Error(`components/triage/constants.ts does not export ${name}`)
    return Number(found[1])
  }
  return { width: read('CROP_WINDOW_WIDTH_PX'), height: read('CROP_WINDOW_HEIGHT_PX') }
}

const CROP_WINDOW = readCropWindow()
const CROP_WINDOW_WIDTH_PX = CROP_WINDOW.width
const CROP_WINDOW_HEIGHT_PX = CROP_WINDOW.height

// ---------------------------------------------------------------------------
// Component pool: 63 distinct ids, in the mock's own vocabulary
// (components/mock-visual-blocks.tsx ProductionPanel), each with ONE id form:
// kebab-case, lowercase, no slashes (verifier R1, 2026-09-07).
// A drift scanner whose own identity column speaks two vocabularies is the
// defect it exists to report, so the form is asserted below, not assumed.
//
// EVERY ENTRY NAMES A REGION THAT IS THAT COMPONENT, AND SAYS SO.
// The previous map placed ids on "the closest real region BY SHAPE", which put
// `modal-header` on the Income tile's $12,800, `refund-dialog` on a transaction
// row and `filter-chip` on the primary button: 34 of 247 captions naming a
// component the mock does not contain (taste grade r2, dimension 4, failure 3).
// A labelled evidence surface making a false claim is the defect the product
// exists to report, so shape-matching is gone. Each entry now declares the ROLE
// it claims, the mock declares each element's role in its own markup
// (`data-role`), and generation fails unless the two agree AND the id's own
// wording is in that role's accepted vocabulary (ROLE_TERMS). Ids the mock
// cannot honour were RENAMED to elements it does have, and their hand copy was
// rewritten in the same pass so the sentence and the pixels say one thing.
//
// THE MARKER MUST FIT THE WINDOW. Every crop is one fixed 300x150 window at 1:1
// (components/triage/constants.ts), so a marker wider or taller than that could
// never be read whole without a scrub: 43 of 247 arrived cut. A component whose
// element is bigger than the window (the nav bar, a card, a row, the whole
// list) declares a PART: the painted subject inside it that the crop can show
// whole, plus the words the caption uses for it. The marker is that part, the
// caption names it, and the window still lands on the parent's own corner.
// Two ids the mock cannot mark at all were retired: `panel-background` (the
// page ground has no painted subject inside it) and `panel-divider` (a 936x1
// hairline cannot be marked whole in a 300px window). Their slots now name row
// dates, which the mock really draws.
//
// Ids outnumber markable regions, so some regions carry two: one in the
// scanner's DOM register, one in the copy deck's product register. Both are
// true of the element.
// ---------------------------------------------------------------------------

interface ComponentRegion {
  /** Child-index path into the measured ProductionPanel tree. '' is the root. */
  path: string
}

/**
 * The part of an oversized region that the crop marks instead: a painted
 * descendant small enough to read whole inside the window, plus the caption's
 * words for it. `label` is written for a reader, not derived, because the
 * caption is a claim about pixels and a claim gets authored.
 */
interface ComponentPart {
  path: string
  label: string
}

interface ComponentEntry {
  id: string
  region: ComponentRegion
  /** The role this id claims. Must equal the region's own `data-role`. */
  role: string
  part?: ComponentPart
  categories: readonly TriageCategory[]
}

/**
 * The vocabulary each role accepts. An id must contain at least one term from
 * its role's list, so a name can never drift off the thing it points at without
 * generation failing. This is the check that would have refused `modal-header`
 * on a stat value and `dispute-banner` on the wordmark.
 */
const ROLE_TERMS: Record<string, readonly string[]> = {
  'nav-bar': ['nav-bar'],
  'logo-mark': ['logo'],
  wordmark: ['wordmark'],
  'nav-link': ['link', 'pill', 'nav-item'],
  avatar: ['avatar'],
  'stat-card-row': ['stat-card-row', 'stats-row'],
  'stat-card': ['stat-card', 'kpi-tile', 'expenses-card', 'income-card', 'balance-card'],
  'stat-label': ['label'],
  'stat-value': ['value'],
  'stat-bar': ['bar'],
  'transaction-card': ['transaction-card', 'transaction-list'],
  'card-header': ['header'],
  'card-title': ['title', 'heading'],
  'card-link': ['link'],
  'transaction-row': ['transaction-row'],
  'row-icon': ['icon'],
  'row-text': ['text', 'meta', 'name and date'],
  'row-name': ['name'],
  'row-date': ['date'],
  'row-amount': ['amount'],
  'button-row': ['button-row', 'toolbar'],
  'button-primary': ['button-primary', 'new-transaction-button'],
  'button-secondary': ['export', 'secondary'],
}

const COMPONENTS: readonly ComponentEntry[] = [
  // NavBar
  {
    id: 'nav-bar',
    region: { path: '0' },
    role: 'nav-bar',
    part: { path: '0/0', label: 'logo mark' },
    categories: ['sizing', 'spacing', 'color'],
  },
  {
    id: 'nav-bar-logo',
    region: { path: '0/0' },
    role: 'logo-mark',
    categories: ['color', 'radius'],
  },
  {
    id: 'nav-bar-link-dashboard',
    region: { path: '0/3' },
    role: 'nav-link',
    categories: ['typography', 'color'],
  },
  {
    id: 'nav-bar-link-transactions',
    region: { path: '0/4' },
    role: 'nav-link',
    categories: ['typography', 'color'],
  },
  {
    id: 'nav-bar-link-settings',
    region: { path: '0/5' },
    role: 'nav-link',
    categories: ['typography', 'color'],
  },
  {
    id: 'nav-bar-avatar',
    region: { path: '0/6' },
    role: 'avatar',
    categories: ['radius', 'color'],
  },
  // StatCard
  {
    id: 'stat-card-row',
    region: { path: '1' },
    role: 'stat-card-row',
    part: { path: '1/1/0', label: 'Income label' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'stat-card-total-balance',
    region: { path: '1/0' },
    role: 'stat-card',
    part: { path: '1/0/0', label: 'Total Balance label' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'stat-card-total-balance-label',
    region: { path: '1/0/0' },
    role: 'stat-label',
    categories: ['typography', 'color'],
  },
  {
    id: 'stat-card-total-balance-value',
    region: { path: '1/0/1' },
    role: 'stat-value',
    categories: ['typography', 'color'],
  },
  {
    id: 'stat-card-total-balance-bar',
    region: { path: '1/0/2' },
    role: 'stat-bar',
    categories: ['color', 'sizing'],
  },
  {
    id: 'stat-card-income',
    region: { path: '1/1' },
    role: 'stat-card',
    part: { path: '1/1/2', label: 'Income bar' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'stat-card-income-value',
    region: { path: '1/1/1' },
    role: 'stat-value',
    categories: ['typography', 'color'],
  },
  {
    id: 'stat-card-income-bar',
    region: { path: '1/1/2' },
    role: 'stat-bar',
    categories: ['color', 'sizing'],
  },
  {
    id: 'stat-card-expenses',
    region: { path: '1/2' },
    role: 'stat-card',
    part: { path: '1/2/0', label: 'Expenses label' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'stat-card-expenses-value',
    region: { path: '1/2/1' },
    role: 'stat-value',
    categories: ['typography', 'color'],
  },
  {
    id: 'stat-card-expenses-bar',
    region: { path: '1/2/2' },
    role: 'stat-bar',
    categories: ['color', 'sizing'],
  },
  { id: 'stat-card-value', region: { path: '1/2/1' }, role: 'stat-value', categories: ['color'] },
  // The two slots that used to hold `panel-divider` and `panel-background`.
  // Neither subject can be marked whole at 1:1 in the window, so both were
  // retired for elements the crop can actually show: the row date lines.
  {
    id: 'transaction-row-stripe-payment-date',
    region: { path: '2/1/1/1' },
    role: 'row-date',
    categories: ['color', 'sizing'],
  },
  {
    id: 'transaction-row-aws-services-date',
    region: { path: '2/2/1/1' },
    role: 'row-date',
    categories: ['color'],
  },
  // TransactionCard
  {
    id: 'transaction-card',
    region: { path: '2' },
    role: 'transaction-card',
    part: { path: '2/0/0', label: 'Recent Transactions title' },
    categories: ['spacing', 'radius', 'color'],
  },
  {
    id: 'transaction-card-header',
    region: { path: '2/0' },
    role: 'card-header',
    part: { path: '2/0/1', label: 'View All link' },
    categories: ['typography', 'color'],
  },
  {
    id: 'card-view-all-link',
    region: { path: '2/0/1' },
    role: 'card-link',
    categories: ['typography', 'color'],
  },
  // TransactionRow, one per real transaction name in the mock
  {
    id: 'transaction-row-stripe-payment',
    region: { path: '2/1' },
    role: 'transaction-row',
    part: { path: '2/1/1', label: 'name and date' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'transaction-row-stripe-payment-icon',
    region: { path: '2/1/0' },
    role: 'row-icon',
    categories: ['radius', 'color'],
  },
  {
    id: 'transaction-row-stripe-payment-name',
    region: { path: '2/1/1/0' },
    role: 'row-name',
    categories: ['typography', 'color'],
  },
  {
    id: 'transaction-row-stripe-payment-amount',
    region: { path: '2/1/2' },
    role: 'row-amount',
    categories: ['typography', 'color'],
  },
  {
    id: 'transaction-row-aws-services',
    region: { path: '2/2' },
    role: 'transaction-row',
    part: { path: '2/2/1', label: 'name and date' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'transaction-row-aws-services-icon',
    region: { path: '2/2/0' },
    role: 'row-icon',
    categories: ['color', 'radius'],
  },
  {
    id: 'transaction-row-aws-services-amount',
    region: { path: '2/2/2' },
    role: 'row-amount',
    categories: ['typography', 'color'],
  },
  {
    id: 'transaction-row-client-invoice',
    region: { path: '2/3' },
    role: 'transaction-row',
    part: { path: '2/3/1', label: 'name and date' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'transaction-row-client-invoice-icon',
    region: { path: '2/3/0' },
    role: 'row-icon',
    categories: ['color', 'radius'],
  },
  {
    id: 'transaction-row-client-invoice-name',
    region: { path: '2/3/1/0' },
    role: 'row-name',
    categories: ['typography', 'color'],
  },
  {
    id: 'transaction-row-figma-license',
    region: { path: '2/4' },
    role: 'transaction-row',
    part: { path: '2/4/1', label: 'name and date' },
    categories: ['spacing', 'color'],
  },
  {
    id: 'transaction-row-figma-license-icon',
    region: { path: '2/4/0' },
    role: 'row-icon',
    categories: ['color', 'radius'],
  },
  {
    id: 'transaction-row-figma-license-amount',
    region: { path: '2/4/2' },
    role: 'row-amount',
    categories: ['typography', 'color'],
  },
  {
    id: 'transaction-row-icon',
    region: { path: '2/1/0' },
    role: 'row-icon',
    categories: ['radius', 'color'],
  },
  // Buttons
  {
    id: 'button-primary',
    region: { path: '3/0' },
    role: 'button-primary',
    categories: ['color', 'radius'],
  },
  { id: 'button-row', region: { path: '3' }, role: 'button-row', categories: ['spacing'] },
  {
    id: 'button-row-export-csv',
    region: { path: '3/1' },
    role: 'button-secondary',
    categories: ['color', 'spacing'],
  },
  // The copy deck's 23 ids (copy/atlas-042-first-30.json), in the product's own
  // register. Every one names an element the mock really draws; the fourteen
  // that named a modal, a dialog, a search input, a dispute banner, a chart
  // legend, a currency toggle, pagination, a payout table, a receipt header, a
  // date range picker, a status badge, an invoice link, a side nav item or a
  // sparkline were renamed here and rewritten in the copy deck in the same
  // pass. Categories are exactly what the hand rows use for that id, so the
  // source data always parses and every distribution holds.
  {
    id: 'amount-cell',
    region: { path: '2/1/2' },
    role: 'row-amount',
    categories: ['typography', 'color'],
  },
  { id: 'avatar-trigger', region: { path: '0/6' }, role: 'avatar', categories: ['radius'] },
  {
    id: 'balance-value',
    region: { path: '1/0/1' },
    role: 'stat-value',
    categories: ['typography'],
  },
  { id: 'balance-bar', region: { path: '1/0/2' }, role: 'stat-bar', categories: ['sizing'] },
  { id: 'expenses-bar', region: { path: '1/2/2' }, role: 'stat-bar', categories: ['radius'] },
  { id: 'nav-pill', region: { path: '0/4' }, role: 'nav-link', categories: ['radius'] },
  { id: 'logo-mark', region: { path: '0/0' }, role: 'logo-mark', categories: ['radius'] },
  { id: 'wordmark', region: { path: '0/1' }, role: 'wordmark', categories: ['color'] },
  {
    id: 'export-button',
    region: { path: '3/1' },
    role: 'button-secondary',
    categories: ['spacing', 'color'],
  },
  {
    id: 'new-transaction-button',
    region: { path: '3/0' },
    role: 'button-primary',
    categories: ['color', 'sizing'],
  },
  {
    id: 'transaction-name',
    region: { path: '2/4/1/0' },
    role: 'row-name',
    categories: ['typography'],
  },
  {
    id: 'kpi-tile',
    region: { path: '1/1' },
    role: 'stat-card',
    part: { path: '1/1/1', label: 'Income value' },
    categories: ['spacing'],
  },
  { id: 'transaction-icon', region: { path: '2/2/0' }, role: 'row-icon', categories: ['sizing'] },
  { id: 'income-value', region: { path: '1/1/1' }, role: 'stat-value', categories: ['typography'] },
  { id: 'toolbar', region: { path: '3' }, role: 'button-row', categories: ['sizing', 'color'] },
  {
    id: 'transaction-list',
    region: { path: '2' },
    role: 'transaction-card',
    part: { path: '2/2/1', label: 'AWS Services name and date' },
    categories: ['color'],
  },
  { id: 'transaction-meta', region: { path: '2/3/1' }, role: 'row-text', categories: ['spacing'] },
  {
    id: 'expenses-card',
    region: { path: '1/2' },
    role: 'stat-card',
    part: { path: '1/2/1', label: 'Expenses value' },
    categories: ['spacing'],
  },
  { id: 'list-heading', region: { path: '2/0/0' }, role: 'card-title', categories: ['typography'] },
  { id: 'nav-item', region: { path: '0/5' }, role: 'nav-link', categories: ['color', 'spacing'] },
  {
    id: 'stat-card',
    region: { path: '1/0' },
    role: 'stat-card',
    part: { path: '1/0/2', label: 'balance bar' },
    categories: ['color'],
  },
  {
    id: 'amount-negative',
    region: { path: '2/2/2' },
    role: 'row-amount',
    categories: ['color', 'typography'],
  },
  {
    id: 'transaction-row',
    region: { path: '2/3' },
    role: 'transaction-row',
    part: { path: '2/3/0', label: 'row icon' },
    categories: ['sizing', 'color'],
  },
]

if (COMPONENTS.length !== 63) {
  throw new Error(`COMPONENTS pool must hold 63 entries, holds ${COMPONENTS.length}`)
}

/** One id form across the whole vocabulary: kebab-case, lowercase, no slash. */
const KEBAB_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/

for (const entry of COMPONENTS) {
  if (!KEBAB_ID.test(entry.id)) {
    throw new Error(`COMPONENTS id "${entry.id}" is not kebab-case lowercase`)
  }
}

if (new Set(COMPONENTS.map((entry) => entry.id)).size !== COMPONENTS.length) {
  throw new Error('COMPONENTS pool holds a duplicate id')
}

/**
 * THE PHANTOM-CAPTION GATE. Every id must name a region the mock declares to be
 * that kind of element, and must say so in that role's own words. Both halves
 * matter: the first stops an id sliding onto a foreign region, the second stops
 * an id keeping a name the region cannot honour.
 */
for (const entry of COMPONENTS) {
  const node = MOCK.nodes[entry.region.path]
  if (node === undefined) {
    throw new Error(
      `component "${entry.id}" names mock region "${entry.region.path}", which is not in data/mock-regions.json`,
    )
  }
  if (node.role !== entry.role) {
    throw new Error(
      `component "${entry.id}" claims role "${entry.role}", but mock region "${entry.region.path}" ` +
        `declares role "${node.role ?? 'none'}". A caption may not name a component the mock does not contain.`,
    )
  }
  const terms = ROLE_TERMS[entry.role]
  if (terms === undefined) {
    throw new Error(`role "${entry.role}" has no accepted vocabulary in ROLE_TERMS`)
  }
  if (!terms.some((term) => entry.id.includes(term))) {
    throw new Error(
      `component id "${entry.id}" is not in the accepted vocabulary for role "${entry.role}" ` +
        `(${terms.join(', ')}). Rename the id, or point it at a region that is what it says.`,
    )
  }
  if (entry.part !== undefined) {
    const part = MOCK.nodes[entry.part.path]
    if (part === undefined) {
      throw new Error(
        `component "${entry.id}" names part "${entry.part.path}", which is not measured`,
      )
    }
    if (!part.path.startsWith(`${entry.region.path}/`) && entry.region.path !== '') {
      throw new Error(
        `component "${entry.id}" names part "${entry.part.path}", which is not inside its own region`,
      )
    }
  }
}

/**
 * The marker box for a component: the measured painted extent of the subject
 * the crop marks, grown by BOX_MARGIN_PX on every side and clamped to the mock,
 * expressed as percentages of the 1024x640 canvas (the shape
 * components/triage/types.ts declares and EvidenceCrop reads).
 *
 * The subject is the component's own region when the region fits the crop
 * window, and the declared PART when it does not. Marking a 936px row inside a
 * 300px window can only ever show a slice of the marker, which is what the
 * previous build shipped on 43 of 247 findings; marking the row's name-and-date
 * shows a whole thing and the caption says which thing.
 *
 * It used to be the typed base box plus a random jitter of up to +/-1% on each
 * axis. Jitter on a box tight enough to mark ONE element is the difference
 * between marking it and missing it, so the box is deterministic now: the same
 * component region is the same region on every finding that names it.
 *
 * The two RNG draws the jitter used to make are still taken and discarded, so
 * the regeneration moves only the fields this change is about. The next
 * regeneration made for any other reason should drop them.
 */
function markerSource(entry: ComponentEntry): { node: MeasuredNode; part?: ComponentPart } {
  const region = MOCK.nodes[entry.region.path]
  if (region === undefined) {
    throw new Error(`component "${entry.id}" names an unmeasured region "${entry.region.path}"`)
  }
  if (fitsWindow(region.ink) || entry.part === undefined) return { node: region }
  const part = MOCK.nodes[entry.part.path]
  if (part === undefined) {
    throw new Error(`component "${entry.id}" names an unmeasured part "${entry.part.path}"`)
  }
  return { node: part, part: entry.part }
}

/** Does a marker on this paint fit inside the one crop window, at 1:1? */
function fitsWindow(ink: MeasuredRect | null): boolean {
  if (ink === null) return false
  return (
    ink.width + BOX_MARGIN_PX * 2 <= CROP_WINDOW_WIDTH_PX &&
    ink.height + BOX_MARGIN_PX * 2 <= CROP_WINDOW_HEIGHT_PX
  )
}

function boxForComponent(rng: () => number, entry: ComponentEntry): TriageLocation {
  rng()
  rng()

  const source = markerSource(entry).node.ink
  if (source === null || source.width <= 0 || source.height <= 0) {
    throw new Error(`component "${entry.id}" resolves to a subject that paints nothing`)
  }

  const left = clamp(source.x - BOX_MARGIN_PX, 0, MOCK.mock.width)
  const top = clamp(source.y - BOX_MARGIN_PX, 0, MOCK.mock.height)
  const right = clamp(source.x + source.width + BOX_MARGIN_PX, 0, MOCK.mock.width)
  const bottom = clamp(source.y + source.height + BOX_MARGIN_PX, 0, MOCK.mock.height)

  return {
    x: round2((left / MOCK.mock.width) * 100),
    y: round2((top / MOCK.mock.height) * 100),
    width: round2(((right - left) / MOCK.mock.width) * 100),
    height: round2(((bottom - top) / MOCK.mock.height) * 100),
  }
}

/** The words the caption adds when the marker is a part of the component. */
function partForComponent(entry: ComponentEntry): string | undefined {
  return markerSource(entry).part?.label
}

/**
 * Every subject resolves, paints, and FITS THE WINDOW WHOLE, checked once
 * before a row is built. The last clause is the one the r2 grade bought: a
 * marker wider than the window is a marker the reviewer has to scrub to read,
 * and 43 of 247 were.
 */
for (const entry of COMPONENTS) {
  const box = boxForComponent(mulberry32(SEED), entry)
  if (box.width <= 0 || box.height <= 0) {
    throw new Error(`component "${entry.id}" resolves to a zero-area box`)
  }
  if (box.x < 0 || box.y < 0 || box.x + box.width > 100.01 || box.y + box.height > 100.01) {
    throw new Error(
      `component "${entry.id}" resolves to a box outside the mock: ${JSON.stringify(box)}`,
    )
  }
  const markerWidth = (box.width / 100) * MOCK.mock.width
  const markerHeight = (box.height / 100) * MOCK.mock.height
  if (markerWidth > CROP_WINDOW_WIDTH_PX + 0.01 || markerHeight > CROP_WINDOW_HEIGHT_PX + 0.01) {
    throw new Error(
      `component "${entry.id}" resolves to a ${markerWidth.toFixed(1)}x${markerHeight.toFixed(1)} ` +
        `marker, which cannot be read whole inside the ${CROP_WINDOW_WIDTH_PX}x${CROP_WINDOW_HEIGHT_PX} ` +
        `crop window. Declare a part it can show, or point the id at a smaller element.`,
    )
  }
}

// ---------------------------------------------------------------------------
// Category value-pair pools: real CSS pairs that make sense for the
// category, drawn from the real drift patterns in mock-visual-blocks.tsx
// and the real tokens in data/demo-deviations.ts, extended by the same
// naming convention ($prefix-kebab-name).
// ---------------------------------------------------------------------------

interface ValuePair {
  property: string
  figmaToken: string
  expectedValue: string
  implValue: string
}

const CATEGORY_PAIRS: Record<TriageCategory, readonly ValuePair[]> = {
  radius: [
    { property: 'border-radius', figmaToken: '$radius-md', expectedValue: '8px', implValue: '6px' },
    { property: 'border-radius', figmaToken: '$radius-md', expectedValue: '8px', implValue: '4px' },
    { property: 'border-radius', figmaToken: '$radius-md', expectedValue: '8px', implValue: '50%' },
    { property: 'border-radius', figmaToken: '$radius-sm', expectedValue: '4px', implValue: '2px' },
    {
      property: 'border-radius',
      figmaToken: '$radius-lg',
      expectedValue: '12px',
      implValue: '16px',
    },
  ],
  color: [
    {
      property: 'background',
      figmaToken: '$accent',
      expectedValue: '#4F46E5',
      implValue: '#7C3AED',
    },
    {
      property: 'color',
      figmaToken: '$text-primary',
      expectedValue: '#111827',
      implValue: '#1C1C30',
    },
    {
      property: 'background',
      figmaToken: '$surface-card',
      expectedValue: '#FFFFFF',
      implValue: '#EEEEFF',
    },
    { property: 'color', figmaToken: '$positive', expectedValue: '#10B981', implValue: '#059669' },
    { property: 'color', figmaToken: '$negative', expectedValue: '#EF4444', implValue: '#DC2626' },
    {
      property: 'color',
      figmaToken: '$text-muted',
      expectedValue: '#6B7280',
      implValue: '#9CA3AF',
    },
    {
      property: 'border-color',
      figmaToken: '$border',
      expectedValue: '#E5E7EB',
      implValue: '#D1D5DB',
    },
  ],
  sizing: [
    { property: 'height', figmaToken: '$size-nav', expectedValue: '48px', implValue: '52px' },
    { property: 'width', figmaToken: '$size-icon', expectedValue: '32px', implValue: '28px' },
    { property: 'height', figmaToken: '$size-avatar', expectedValue: '28px', implValue: '24px' },
  ],
  spacing: [
    { property: 'padding', figmaToken: '$space-4', expectedValue: '16px', implValue: '12px' },
    { property: 'gap', figmaToken: '$space-3', expectedValue: '16px', implValue: '12px' },
    { property: 'gap', figmaToken: '$space-2', expectedValue: '12px', implValue: '8px' },
    { property: 'padding', figmaToken: '$space-4', expectedValue: '16px', implValue: '8px' },
  ],
  typography: [
    {
      property: 'font',
      figmaToken: '$text-link-sm',
      expectedValue: '12px / 500',
      implValue: '14px / 700',
    },
    {
      property: 'font',
      figmaToken: '$text-body',
      expectedValue: '13px / 500',
      implValue: '14px / 500',
    },
    {
      property: 'font',
      figmaToken: '$text-label',
      expectedValue: '12px / 500',
      implValue: '11px / 400',
    },
  ],
}

// ---------------------------------------------------------------------------
// Reason pools (amendments section C.3, both lists).
// ---------------------------------------------------------------------------

const INTENTIONAL_REASONS: readonly ReasonId[] = [
  'spec-stale',
  'local-override',
  'third-party',
  'accepted-risk',
  'duplicate',
  'other',
]
const FALSE_POSITIVE_REASONS: readonly ReasonId[] = ['scanner-error', 'duplicate', 'other']

// ---------------------------------------------------------------------------
// Bucket plan: the joint verdict/status/firstSeenScan distribution, exactly
// per the dispatch. 183 + 8 + 9 + 16 + 8 + 14 + 3 + 6 = 247.
// ---------------------------------------------------------------------------

type ReasonSlot = 'none' | 'intentional-with-reason' | 'intentional-no-reason' | 'false-positive'

interface Bucket {
  verdict: Verdict
  status: Status
  firstSeenScan: FirstSeenScan
  reasonSlot: ReasonSlot
}

/** The full 247-row target. Parametrized so the --hand path can reuse the
 * same machinery on the *remaining* 217 after subtracting the hand rows'
 * own contribution (see computeRemaining* below). */
const FULL_BUCKET_TARGETS: ReadonlyArray<{ bucket: Bucket; count: number }> = [
  {
    bucket: {
      verdict: 'undecided',
      status: 'open',
      firstSeenScan: 'atlas-042',
      reasonSlot: 'none',
    },
    count: 183,
  },
  {
    bucket: {
      verdict: 'deviation',
      status: 'open',
      firstSeenScan: 'atlas-042',
      reasonSlot: 'none',
    },
    count: 8,
  },
  {
    bucket: {
      verdict: 'deviation',
      status: 'fix-queued',
      firstSeenScan: 'atlas-042',
      reasonSlot: 'none',
    },
    count: 9,
  },
  {
    bucket: {
      verdict: 'deviation',
      status: 'fixed',
      firstSeenScan: 'atlas-041',
      reasonSlot: 'none',
    },
    count: 16,
  },
  {
    bucket: {
      verdict: 'deviation',
      status: 'reopened',
      firstSeenScan: 'atlas-041',
      reasonSlot: 'none',
    },
    count: 8,
  },
  {
    bucket: {
      verdict: 'intentional',
      status: 'closed-by-verdict',
      firstSeenScan: 'atlas-041',
      reasonSlot: 'intentional-with-reason',
    },
    count: 14,
  },
  {
    bucket: {
      verdict: 'intentional',
      status: 'closed-by-verdict',
      firstSeenScan: 'atlas-041',
      reasonSlot: 'intentional-no-reason',
    },
    count: 3,
  },
  {
    bucket: {
      verdict: 'false-positive',
      status: 'closed-by-verdict',
      firstSeenScan: 'atlas-042',
      reasonSlot: 'false-positive',
    },
    count: 6,
  },
]
const FULL_SEVERITY_TARGETS: ReadonlyArray<readonly [DeviationSeverity, number]> = [
  ['critical', 12],
  ['high', 43],
  ['medium', 98],
  ['low', 94],
]
const FULL_TYPE_TARGETS: ReadonlyArray<readonly [DeviationType, number]> = [
  ['breaking', 47],
  ['drift', 148],
  ['undocumented', 52],
]

function bucketKey(b: Bucket): string {
  return `${b.verdict}|${b.status}|${b.firstSeenScan}|${b.reasonSlot}`
}

function inferReasonSlot(verdict: Verdict, reason: ReasonId | undefined): ReasonSlot {
  if (verdict === 'intentional')
    return reason === undefined ? 'intentional-no-reason' : 'intentional-with-reason'
  if (verdict === 'false-positive') return 'false-positive'
  return 'none'
}

/** STATUS is a computed consequence of VERDICT, not independently authored
 * copy (amendments section C.3: setting verdict to `intentional` or
 * `false-positive` closes the finding). Hand rows may carry a stale or
 * placeholder status for those verdicts; this derives the coherent value
 * rather than trusting the raw field, so the union with generated rows
 * stays coherent by construction. */
function deriveStatus(verdict: Verdict, rawStatus: Status): Status {
  if (verdict === 'intentional' || verdict === 'false-positive') return 'closed-by-verdict'
  return rawStatus
}

/** Subtracts a hand row's bucket, severity and type from the full targets,
 * throwing a clear, actionable error if the hand data claims more of a
 * value than the target allows. Used only on the --hand path. */
function computeRemainingBucketTargets(
  hand: readonly GeneratedRow[],
): Array<{ bucket: Bucket; count: number }> {
  const remaining = new Map<string, { bucket: Bucket; count: number }>()
  for (const target of FULL_BUCKET_TARGETS) remaining.set(bucketKey(target.bucket), { ...target })
  for (const row of hand) {
    const bucket: Bucket = {
      verdict: row.verdict,
      status: row.status,
      firstSeenScan: row.firstSeenScan,
      reasonSlot: inferReasonSlot(row.verdict, row.reason),
    }
    const key = bucketKey(bucket)
    const entry = remaining.get(key)
    if (entry === undefined || entry.count <= 0) {
      throw new Error(
        `hand row "${row.id}" has a verdict/status/reason combination with no remaining target quota: ${key}. ` +
          'Adjust the hand JSON or the FULL_BUCKET_TARGETS counts.',
      )
    }
    entry.count -= 1
  }
  return [...remaining.values()]
}

function computeRemainingCounts<T extends string>(
  targets: ReadonlyArray<readonly [T, number]>,
  taken: readonly T[],
): Array<readonly [T, number]> {
  const remaining = new Map<T, number>(targets.map(([value, count]) => [value, count]))
  for (const value of taken) {
    const current = remaining.get(value)
    if (current === undefined || current <= 0) {
      throw new Error(`hand data has no remaining target quota for value "${value}"`)
    }
    remaining.set(value, current - 1)
  }
  return [...remaining.entries()]
}

/** For each severity the hand rows use, the lowest instanceCount they carry
 * at that severity. A generated row of the same severity must stay below
 * this so it can never outrank a hand row under the default sort. */
function severityCeilings(
  hand: readonly GeneratedRow[],
): Partial<Record<DeviationSeverity, number>> {
  const mins: Partial<Record<DeviationSeverity, number>> = {}
  for (const row of hand) {
    const current = mins[row.severity]
    if (current === undefined || row.instanceCount < current) mins[row.severity] = row.instanceCount
  }
  return mins
}

/** Guarantees the combined set still spans instanceCount 1 to 47 even
 * though the --hand path caps some severities: forces a generated row of
 * an uncapped severity to each missing extreme. Throws if every severity
 * is capped (no safe row to force). */
function ensureInstanceCountBounds(
  hand: readonly GeneratedRow[],
  generated: GeneratedRow[],
  ceilings: Partial<Record<DeviationSeverity, number>>,
): void {
  const combined = [...hand, ...generated]
  const hasMin = combined.some((row) => row.instanceCount === 1)
  const hasMax = combined.some((row) => row.instanceCount === 47)
  const uncapped = generated.filter((row) => ceilings[row.severity] === undefined)
  if (!hasMin) {
    const target = uncapped.find((row) => row.instanceCount !== 1)
    if (target === undefined)
      throw new Error('no uncapped generated row available to force instanceCount 1')
    target.instanceCount = 1
  }
  if (!hasMax) {
    const target = uncapped.find((row) => row.instanceCount !== 47 && row.instanceCount !== 1)
    if (target === undefined)
      throw new Error('no uncapped generated row available to force instanceCount 47')
    target.instanceCount = 47
  }
}

function buildBuckets(
  rng: () => number,
  targets: ReadonlyArray<{ bucket: Bucket; count: number }>,
  total: number,
): Bucket[] {
  const plan: Bucket[] = []
  for (const target of targets) plan.push(...repeat<Bucket>(target.bucket, target.count))
  if (plan.length !== total)
    throw new Error(`bucket plan must total ${total}, totals ${plan.length}`)
  return shuffle(rng, plan)
}

// ---------------------------------------------------------------------------
// Severity / type marginals, independent of the bucket plan.
// ---------------------------------------------------------------------------

function buildFromCounts<T>(
  rng: () => number,
  targets: ReadonlyArray<readonly [T, number]>,
  total: number,
): T[] {
  const pool = expand<T>(targets)
  if (pool.length !== total) throw new Error(`counts must total ${total}, totals ${pool.length}`)
  return shuffle(rng, pool)
}

/** Long-tailed 1 to 47. When the pool is large enough, both ends are
 * guaranteed present. */
function buildInstanceCounts(rng: () => number, total: number): number[] {
  const counts: number[] = []
  for (let i = 0; i < total; i++) {
    const value = Math.round(1 + rng() ** 3 * 46)
    counts.push(clamp(value, 1, 47))
  }
  if (total >= 2) {
    counts[0] = 47
    counts[1] = 1
  }
  return shuffle(rng, counts)
}

/** `mustInclude` appear at least once (guaranteed), the remaining slots
 * random with repeats from the full 63-id pool. */
function buildComponentAssignment(
  rng: () => number,
  total: number,
  mustInclude: readonly ComponentEntry[],
): ComponentEntry[] {
  if (mustInclude.length > total) {
    throw new Error(`cannot guarantee ${mustInclude.length} components in only ${total} rows`)
  }
  const guaranteed = shuffle(rng, mustInclude)
  const rest: ComponentEntry[] = []
  for (let i = mustInclude.length; i < total; i++) rest.push(pick(rng, COMPONENTS))
  return shuffle(rng, [...guaranteed, ...rest])
}

// ---------------------------------------------------------------------------
// History + copy (templated; the hand-authored 30 carry their own copy from
// the copy owner's JSON, see readHandRows below).
// ---------------------------------------------------------------------------

/**
 * Every id in the pool is one kebab-case form (verifier R1, 2026-09-07), so
 * the label a sentence uses IS the id the row and the pane print. Splitting a
 * path here is what used to put a second vocabulary into the prose.
 */
function humanLabel(componentId: string): string {
  return componentId
}

function buildHistory(bucket: Bucket, reason: ReasonId | undefined): HistoryEntry[] {
  const detectedAt = bucket.firstSeenScan === 'atlas-041' ? ATLAS_041_MS : ATLAS_042_MS
  const history: HistoryEntry[] = [
    { at: detectedAt, actor: 'scanner', action: `detected in ${bucket.firstSeenScan} scan` },
  ]
  if (bucket.verdict === 'deviation') {
    history.push({ at: detectedAt + DAY_MS, actor: 'rotem', action: 'marked deviation' })
    if (
      bucket.status === 'fix-queued' ||
      bucket.status === 'fixed' ||
      bucket.status === 'reopened'
    ) {
      history.push({ at: detectedAt + 2 * DAY_MS, actor: 'rotem', action: 'queued a fix' })
    }
    if (bucket.status === 'fixed' || bucket.status === 'reopened') {
      history.push({ at: detectedAt + 3 * DAY_MS, actor: 'rotem', action: 'applied the fix' })
    }
    if (bucket.status === 'reopened') {
      history.push({
        at: ATLAS_042_MS,
        actor: 'scanner',
        action: 'reopened after atlas-042 rescan',
      })
    }
    return history
  }
  if (bucket.reasonSlot === 'intentional-no-reason') {
    history.push({
      at: ATLAS_041_MS,
      actor: 'rotem',
      action: 'accepted, legacy, no reason recorded',
    })
    return history
  }
  if (bucket.verdict === 'intentional') {
    history.push({
      at: detectedAt + DAY_MS,
      actor: 'rotem',
      action: 'marked intentional',
      ...(reason !== undefined ? { reason } : {}),
    })
    return history
  }
  if (bucket.verdict === 'false-positive') {
    history.push({
      at: detectedAt + DAY_MS,
      actor: 'rotem',
      action: 'marked false positive',
      ...(reason !== undefined ? { reason } : {}),
    })
    return history
  }
  return history
}

function buildCopy(
  componentId: string,
  pair: ValuePair,
): { message: string; aiRecommendation: string } {
  const label = humanLabel(componentId)
  return {
    message: `${label} measures ${pair.implValue} for ${pair.property}. The token ${pair.figmaToken} resolves to ${pair.expectedValue}.`,
    aiRecommendation: `Rebind ${pair.property} on ${label} to ${pair.figmaToken} so it matches the spec value ${pair.expectedValue}.`,
  }
}

// ---------------------------------------------------------------------------
// Row assembly
// ---------------------------------------------------------------------------

function severityRank(severity: DeviationSeverity): number {
  switch (severity) {
    case 'critical':
      return 4
    case 'high':
      return 3
    case 'medium':
      return 2
    case 'low':
      return 1
  }
}

function defaultSortCompare(a: GeneratedRow, b: GeneratedRow): number {
  const bySeverity = severityRank(b.severity) - severityRank(a.severity)
  if (bySeverity !== 0) return bySeverity
  return b.instanceCount - a.instanceCount
}

interface Quotas {
  total: number
  buckets: ReadonlyArray<{ bucket: Bucket; count: number }>
  severities: ReadonlyArray<readonly [DeviationSeverity, number]>
  types: ReadonlyArray<readonly [DeviationType, number]>
  /** --hand path only: for a severity the hand rows already use, generated
   * rows of that same severity must stay strictly below this value, so
   * they can never outrank a hand row under the default sort (severity
   * desc, then instanceCount desc). Absent for the placeholder path. */
  instanceCountCeilings?: Partial<Record<DeviationSeverity, number>>
}

function rangeInts(min: number, max: number): number[] {
  const out: number[] = []
  for (let v = min; v <= max; v++) out.push(v)
  return out
}

/** Builds `quotas.total` rows (unassigned ids), unsorted. Used for both the
 * full 247-row placeholder pass and the 217-row remainder pass on the
 * --hand path. */
function buildRows(
  rng: () => number,
  quotas: Quotas,
  mustIncludeComponents: readonly ComponentEntry[],
): GeneratedRow[] {
  const buckets = buildBuckets(rng, quotas.buckets, quotas.total)
  const severities = buildFromCounts(rng, quotas.severities, quotas.total)
  const types = buildFromCounts(rng, quotas.types, quotas.total)
  const instanceCounts = buildInstanceCounts(rng, quotas.total)
  const components = buildComponentAssignment(rng, quotas.total, mustIncludeComponents)

  const rows: GeneratedRow[] = []
  for (let i = 0; i < quotas.total; i++) {
    const bucket = at(buckets, i)
    const componentEntry = at(components, i)
    const category = pick(rng, componentEntry.categories)
    const pair = pick(rng, CATEGORY_PAIRS[category])
    const reason =
      bucket.reasonSlot === 'intentional-with-reason'
        ? pick(rng, INTENTIONAL_REASONS)
        : bucket.reasonSlot === 'false-positive'
          ? pick(rng, FALSE_POSITIVE_REASONS)
          : undefined
    const copy = buildCopy(componentEntry.id, pair)
    const severity = at(severities, i)
    const ceiling = quotas.instanceCountCeilings?.[severity]
    let instanceCount = at(instanceCounts, i)
    if (ceiling !== undefined) {
      if (ceiling <= 1) {
        throw new Error(
          `hand data leaves no room for a generated "${severity}" row: instanceCount ceiling is ${ceiling}`,
        )
      }
      instanceCount = pick(rng, rangeInts(1, ceiling - 1))
    }
    const row: GeneratedRow = {
      id: '',
      componentId: componentEntry.id,
      type: at(types, i),
      severity,
      message: copy.message,
      figmaToken: pair.figmaToken,
      implValue: pair.implValue,
      expectedValue: pair.expectedValue,
      aiRecommendation: copy.aiRecommendation,
      category,
      property: pair.property,
      location: boxForComponent(rng, componentEntry),
      verdict: bucket.verdict,
      status: bucket.status,
      instanceCount,
      firstSeenScan: bucket.firstSeenScan,
      history: buildHistory(bucket, reason),
    }
    const part = partForComponent(componentEntry)
    if (part !== undefined) row.locationPart = part
    if (reason !== undefined) row.reason = reason
    rows.push(row)
  }

  return rows
}

/** Placeholder path only: splits a freshly built 247-row set into the top
 * 30 (by the default sort) and the rest, forcing a strict boundary at rank
 * 30/31 regardless of whatever secondary tie-break the UI's own sort might
 * use, so "the first 30 rows in the default sort come from the hand file"
 * holds unambiguously. */
function splitTop30(rows: GeneratedRow[]): { hand: GeneratedRow[]; generated: GeneratedRow[] } {
  rows.sort(defaultSortCompare)

  let guard = 0
  while (guard < 500) {
    const boundaryTied = defaultSortCompare(at(rows, 29), at(rows, 30)) === 0
    if (!boundaryTied) break
    const row30 = at(rows, 30)
    if (row30.instanceCount <= 1) break
    row30.instanceCount -= 1
    rows.sort(defaultSortCompare)
    guard += 1
  }

  return { hand: rows.slice(0, 30), generated: rows.slice(30, 247) }
}

// ---------------------------------------------------------------------------
// Hand-JSON adapter (scripts/gen-atlas-data.ts --hand <path>). The copy
// owner's JSON uses friendlier field names (`component`, `recommendation`)
// than the shipped TriageFinding shape; `component` is a human label only
// and is not carried into the row.
// ---------------------------------------------------------------------------

interface HandJsonRow {
  id: string
  componentId: string
  category: TriageCategory
  severity: DeviationSeverity
  type: DeviationType
  figmaToken: string
  property: string
  expectedValue: string
  implValue: string
  message: string
  recommendation: string
  instanceCount: number
  verdict: Verdict
  status: Status
  reason?: ReasonId
  note?: string
  firstSeenScan: FirstSeenScan
}

function isHandJsonRow(value: unknown): value is HandJsonRow {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record['id'] === 'string' &&
    typeof record['componentId'] === 'string' &&
    typeof record['category'] === 'string' &&
    typeof record['severity'] === 'string' &&
    typeof record['type'] === 'string' &&
    typeof record['figmaToken'] === 'string' &&
    typeof record['property'] === 'string' &&
    typeof record['expectedValue'] === 'string' &&
    typeof record['implValue'] === 'string' &&
    typeof record['message'] === 'string' &&
    typeof record['recommendation'] === 'string' &&
    typeof record['instanceCount'] === 'number' &&
    typeof record['verdict'] === 'string' &&
    typeof record['status'] === 'string' &&
    typeof record['firstSeenScan'] === 'string'
  )
}

function componentEntryFor(componentId: string): ComponentEntry {
  const entry = COMPONENTS.find((candidate) => candidate.id === componentId)
  if (entry === undefined) {
    throw new Error(
      `hand row references componentId "${componentId}", which is not in the 63-id COMPONENTS pool`,
    )
  }
  return entry
}

function locationForComponent(rng: () => number, componentId: string): TriageLocation {
  return boxForComponent(rng, componentEntryFor(componentId))
}

function handRowToFinding(rng: () => number, raw: HandJsonRow): GeneratedRow {
  const status = deriveStatus(raw.verdict, raw.status)
  const bucket: Bucket = {
    verdict: raw.verdict,
    status,
    firstSeenScan: raw.firstSeenScan,
    reasonSlot: inferReasonSlot(raw.verdict, raw.reason),
  }
  const history = buildHistory(bucket, raw.reason)
  const row: GeneratedRow = {
    id: raw.id,
    componentId: raw.componentId,
    type: raw.type,
    severity: raw.severity,
    message: raw.message,
    figmaToken: raw.figmaToken,
    implValue: raw.implValue,
    expectedValue: raw.expectedValue,
    aiRecommendation: raw.recommendation,
    category: raw.category,
    property: raw.property,
    location: locationForComponent(rng, raw.componentId),
    verdict: raw.verdict,
    status,
    instanceCount: raw.instanceCount,
    firstSeenScan: raw.firstSeenScan,
    history,
  }
  const part = partForComponent(componentEntryFor(raw.componentId))
  if (part !== undefined) row.locationPart = part
  if (raw.reason !== undefined) row.reason = raw.reason
  if (raw.note !== undefined) row.note = raw.note
  return row
}

function readHandRows(rng: () => number, handPath: string): GeneratedRow[] | null {
  if (!existsSync(handPath)) return null
  const raw: unknown = JSON.parse(readFileSync(handPath, 'utf8'))
  if (!Array.isArray(raw)) throw new Error(`--hand file must be a JSON array: ${handPath}`)
  if (raw.length !== 30)
    throw new Error(`--hand file must hold exactly 30 rows, holds ${raw.length}`)
  return raw.map((entry) => {
    if (!isHandJsonRow(entry)) {
      throw new Error(`--hand file row failed shape check: ${JSON.stringify(entry).slice(0, 200)}`)
    }
    return handRowToFinding(rng, entry)
  })
}

// ---------------------------------------------------------------------------
// Serialization: plain-object rows are JSON-safe (no functions, no explicit
// undefined keys), so JSON.stringify already emits valid TS object literal
// syntax. `pnpm format` reformats quotes/spacing to repo style afterward.
// ---------------------------------------------------------------------------

function serializeRows(rows: readonly GeneratedRow[]): string {
  return rows.map((row) => JSON.stringify(row, null, 2)).join(',\n')
}

function writeGeneratedFile(outPath: string, generated: readonly GeneratedRow[]): void {
  const body = `// GENERATED FILE, do not hand-edit.
// Produced by scripts/gen-atlas-data.ts (seed ${SEED}).
// Regenerate: pnpm gen:atlas -- --hand <path-to-json>

import { parseFindings } from '@/lib/schemas/triage'
import type { TriageFinding } from '@/components/triage/types'

import { HAND_ROWS } from './atlas-042-hand'

const GENERATED: TriageFinding[] = [
${serializeRows(generated)}
]

export const DEMO_FINDINGS_ATLAS: TriageFinding[] = parseFindings([...HAND_ROWS, ...GENERATED])
`
  writeFileSync(outPath, body)
}

function writeHandFile(
  outPath: string,
  hand: readonly GeneratedRow[],
  isPlaceholder: boolean,
): void {
  const topComment = isPlaceholder
    ? '// PLACEHOLDER: replace by re-running scripts/gen-atlas-data.ts --hand <json>\n'
    : '// GENERATED FILE, do not hand-edit.\n// Produced by scripts/gen-atlas-data.ts from the hand-authored JSON.\n'
  const body = `${topComment}import type { TriageFinding } from '@/components/triage/types'

export const HAND_ROWS: TriageFinding[] = [
${serializeRows(hand)}
]
`
  writeFileSync(outPath, body)
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function parseHandArg(argv: readonly string[]): string | null {
  const index = argv.indexOf('--hand')
  if (index === -1) return null
  const value = argv[index + 1]
  if (value === undefined) throw new Error('--hand requires a path argument')
  return value
}

/** --hand path only: verifies the hand rows occupy ranks 1-30 under the
 * default sort (severity desc, then instanceCount desc), unambiguously
 * (no tie across the 30/31 boundary). Throws rather than silently
 * reshaping copy-owner-authored data. */
function assertHandRanksFirst(
  hand: readonly GeneratedRow[],
  generated: readonly GeneratedRow[],
): void {
  const combined = [...hand, ...generated].sort(defaultSortCompare)
  const handIds = new Set(hand.map((row) => row.id))
  const top30Ids = new Set(combined.slice(0, 30).map((row) => row.id))
  const missing = [...handIds].filter((id) => !top30Ids.has(id))
  if (missing.length > 0) {
    throw new Error(
      `hand rows do not all rank in the top 30 under the default sort (severity desc, then ` +
        `instanceCount desc): ${missing.join(', ')}. Raise their severity or instanceCount in the hand JSON.`,
    )
  }
  if (combined.length >= 31 && defaultSortCompare(at(combined, 29), at(combined, 30)) === 0) {
    throw new Error(
      'a generated row ties the 30th hand row exactly on (severity, instanceCount); the boundary is ' +
        'ambiguous under a different secondary sort. Re-run (the seed will pick different instance counts).',
    )
  }
}

function main(): void {
  const repoRoot = path.resolve(fileURLToPath(import.meta.url), '..', '..')
  const dataDir = path.join(repoRoot, 'data')
  mkdirSync(dataDir, { recursive: true })

  const handPath = parseHandArg(process.argv.slice(2))
  const rng = mulberry32(SEED)

  const handFromJson = handPath !== null ? readHandRows(rng, handPath) : null

  let hand: GeneratedRow[]
  let generated: GeneratedRow[]
  let isPlaceholder: boolean

  if (handFromJson !== null) {
    // The hand rows are fixed by the copy owner's JSON. Generate exactly
    // the remaining 217 against the target quotas minus the hand rows'
    // own contribution, and guaranteeing whatever component ids the hand
    // rows did not already cover.
    hand = handFromJson
    const ceilings = severityCeilings(hand)
    const quotas: Quotas = {
      total: 217,
      buckets: computeRemainingBucketTargets(hand),
      severities: computeRemainingCounts(
        FULL_SEVERITY_TARGETS,
        hand.map((row) => row.severity),
      ),
      types: computeRemainingCounts(
        FULL_TYPE_TARGETS,
        hand.map((row) => row.type),
      ),
      instanceCountCeilings: ceilings,
    }
    const covered = new Set(hand.map((row) => row.componentId))
    const missingComponents = COMPONENTS.filter((entry) => !covered.has(entry.id))
    generated = buildRows(rng, quotas, missingComponents)
    generated.forEach((row, index) => {
      row.id = `atlas-042-g${String(index + 1).padStart(3, '0')}`
    })
    ensureInstanceCountBounds(hand, generated, ceilings)
    assertHandRanksFirst(hand, generated)
    isPlaceholder = false
  } else {
    const quotas: Quotas = {
      total: 247,
      buckets: FULL_BUCKET_TARGETS,
      severities: FULL_SEVERITY_TARGETS,
      types: FULL_TYPE_TARGETS,
    }
    const draft = buildRows(rng, quotas, COMPONENTS)
    const split = splitTop30(draft)
    hand = split.hand
    generated = split.generated
    hand.forEach((row, index) => {
      row.id = `atlas-042-h${String(index + 1).padStart(2, '0')}`
    })
    generated.forEach((row, index) => {
      row.id = `atlas-042-g${String(index + 1).padStart(3, '0')}`
    })
    isPlaceholder = true
  }

  if (generated.length !== 217) {
    throw new Error(`GENERATED must hold 217 rows, holds ${generated.length}`)
  }
  if (hand.length !== 30) {
    throw new Error(`HAND_ROWS must hold 30 rows, holds ${hand.length}`)
  }

  writeHandFile(path.join(dataDir, 'atlas-042-hand.ts'), hand, isPlaceholder)
  writeGeneratedFile(path.join(dataDir, 'atlas-042.ts'), generated)

  const mode = isPlaceholder
    ? 'placeholder (no --hand file found)'
    : `hand file: ${String(handPath)}`
  console.log(`gen-atlas-data: wrote data/atlas-042.ts + data/atlas-042-hand.ts (${mode})`)
}

main()
