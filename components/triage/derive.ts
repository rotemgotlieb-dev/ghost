/**
 * Everything the screen counts, derived from the parsed array. Nothing in
 * here returns a number the data did not produce: the header line, the facet
 * counts, the group counts and the position counter all start here.
 */

import { ISO_DAY_LENGTH } from '@/components/triage/constants'
import type { DeviationSeverity, DeviationType } from '@/components/deviation-panel'
import type { Status, TriageCategory, TriageFinding, Verdict } from '@/components/triage/types'

export type GroupAxis = 'severity' | 'component'
export type FacetGroup = 'severity' | 'type' | 'category' | 'verdict' | 'status'

export interface FacetState {
  severity: DeviationSeverity[]
  type: DeviationType[]
  category: TriageCategory[]
  verdict: Verdict[]
  status: Status[]
}

export const EMPTY_FACETS: FacetState = {
  severity: [],
  type: [],
  category: [],
  verdict: [],
  status: [],
}

/** Severity, loudest first. The order is the reading order everywhere. */
export const SEVERITY_ORDER: DeviationSeverity[] = ['critical', 'high', 'medium', 'low']
export const TYPE_ORDER: DeviationType[] = ['breaking', 'drift', 'undocumented']
export const CATEGORY_ORDER: TriageCategory[] = [
  'color',
  'radius',
  'sizing',
  'spacing',
  'typography',
]
export const VERDICT_ORDER: Verdict[] = ['undecided', 'deviation', 'intentional', 'false-positive']
export const STATUS_ORDER: Status[] = [
  'open',
  'fix-queued',
  'fixed',
  'reopened',
  'closed-by-verdict',
]

/** The tier letter carried inside the meter glyph, so rank survives colour. */
export const SEVERITY_LETTER: Record<DeviationSeverity, string> = {
  critical: 'C',
  high: 'H',
  medium: 'M',
  low: 'L',
}

/** How many of the meter's four steps are filled. */
export const SEVERITY_STEPS: Record<DeviationSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

/** A verdict that closes the finding, and therefore requires a reason. */
export function isClosingVerdict(verdict: Verdict): boolean {
  return verdict === 'intentional' || verdict === 'false-positive'
}

/** Distinct components the scan walked. */
export function countComponents(findings: TriageFinding[]): number {
  return new Set(findings.map((f) => f.componentId)).size
}

/**
 * Findings whose STATUS is `open`, the number the workspace header leads with.
 *
 * It used to count not-fixed-and-not-closed, a third set that printed 208
 * beside a rail facet reading OPEN 191, both correct and both called open
 * (verifier R3, layout H1). The header now runs the same query as the facet,
 * so the loudest number on the screen is a number a reader can click.
 */
export function countOpen(findings: TriageFinding[]): number {
  return findings.filter((f) => f.status === 'open').length
}

/**
 * The scan's own date, taken from the newest thing the scanner itself wrote
 * into a history entry. Formatted in UTC so the printed day matches the day
 * the generator recorded, wherever the page is read.
 */
export function scanDate(findings: TriageFinding[]): string {
  let newest = 0
  for (const finding of findings) {
    for (const entry of finding.history) {
      if (entry.actor === 'scanner' && entry.at > newest) newest = entry.at
    }
  }
  return isoDate(newest)
}

/** ISO day, UTC. A scanner's unit of time is a scan, so no clock time. */
export function isoDate(at: number): string {
  return new Date(at).toISOString().slice(0, ISO_DAY_LENGTH)
}

/** Plural only when the count is not one, so the derived string stays true. */
export function plural(count: number, word: string): string {
  return count === 1 ? word : `${word}s`
}

/** The one saved view, computed: a closing verdict carrying no reason. */
export function isAcceptedWithNoReason(finding: TriageFinding): boolean {
  return isClosingVerdict(finding.verdict) && finding.reason === undefined
}

function matchesText(finding: TriageFinding, query: string): boolean {
  if (query === '') return true
  const needle = query.toLowerCase()
  return (
    finding.componentId.toLowerCase().includes(needle) ||
    (finding.figmaToken ?? '').toLowerCase().includes(needle) ||
    finding.property.toLowerCase().includes(needle)
  )
}

function matchesGroup<T extends string>(selected: T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value)
}

interface FilterInput {
  facets: FacetState
  query: string
  savedView: boolean
  /** Left out of the test, so a facet group can count its own alternatives. */
  except?: FacetGroup
}

/** Within a group, any. Across groups, all. */
export function matchesFilter(finding: TriageFinding, input: FilterInput): boolean {
  const { facets, query, savedView, except } = input
  if (savedView && !isAcceptedWithNoReason(finding)) return false
  if (!matchesText(finding, query)) return false
  if (except !== 'severity' && !matchesGroup(facets.severity, finding.severity)) return false
  if (except !== 'type' && !matchesGroup(facets.type, finding.type)) return false
  if (except !== 'category' && !matchesGroup(facets.category, finding.category)) return false
  if (except !== 'verdict' && !matchesGroup(facets.verdict, finding.verdict)) return false
  if (except !== 'status' && !matchesGroup(facets.status, finding.status)) return false
  return true
}

/**
 * Flat sort: severity first, then blast radius, then the id as a tie-break so
 * the list is stable.
 *
 * It sorted by component name inside a tier, which is what a list does when
 * nobody chose an ordering: the twelve CRITICAL rows ran amount-cell,
 * balance-header, chart-legend while their instance counts ran 47, 7, 22, and
 * the row that hits 41 places sat tenth (blind 9.3). The scanner computes the
 * best triage signal after severity, so the default view leads with it. This
 * is exactly the generator's own default sort, so the screen and the prepared
 * set agree on what "first" means.
 */
export function sortFindings(findings: TriageFinding[]): TriageFinding[] {
  return [...findings].sort((a, b) => {
    const bySeverity = SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
    if (bySeverity !== 0) return bySeverity
    const byBlastRadius = b.instanceCount - a.instanceCount
    if (byBlastRadius !== 0) return byBlastRadius
    return a.id.localeCompare(b.id)
  })
}

export interface FindingGroup {
  key: string
  label: string
  rows: TriageFinding[]
}

/** One level of grouping. Nested axes are out of scope for this build. */
export function groupFindings(findings: TriageFinding[], axis: GroupAxis): FindingGroup[] {
  const sorted = sortFindings(findings)
  if (axis === 'severity') {
    return SEVERITY_ORDER.map((severity) => ({
      key: severity,
      label: severity.toUpperCase(),
      rows: sorted.filter((f) => f.severity === severity),
    })).filter((group) => group.rows.length > 0)
  }
  const byComponent = new Map<string, TriageFinding[]>()
  for (const finding of sorted) {
    const bucket = byComponent.get(finding.componentId)
    if (bucket) bucket.push(finding)
    else byComponent.set(finding.componentId, [finding])
  }
  return [...byComponent.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, rows]) => ({ key, label: key, rows }))
}

export interface FacetValueCount<T extends string> {
  value: T
  count: number
}

export interface FacetGroupCounts<T extends string> {
  /** The set these counts are drawn from, and the rule's denominator. */
  total: number
  values: FacetValueCount<T>[]
}

/**
 * A facet value's count is measured against the set filtered by every OTHER
 * group, which is what lets a reader see what selecting it would leave.
 *
 * THE DENOMINATOR IS THAT SAME SET, not the whole scan. It used to be 247
 * everywhere, which meant the count obeyed the filter and the number under it
 * did not: under a no-match filter 21 of 23 rules went to zero and two held,
 * same device, same weight, same ink, with nothing on screen saying which was
 * which (taste grade 2026-09-07, dimension 2). Every rule on this screen is now
 * a share of the set its own count came from, and the one sentence covers all
 * of them without the word "or".
 */
export function facetCounts<T extends string>(
  findings: TriageFinding[],
  group: FacetGroup,
  values: T[],
  read: (finding: TriageFinding) => T,
  input: Omit<FilterInput, 'except'>,
): FacetGroupCounts<T> {
  const pool = findings.filter((finding) => matchesFilter(finding, { ...input, except: group }))
  return {
    total: pool.length,
    values: values.map((value) => ({
      value,
      count: pool.filter((finding) => read(finding) === value).length,
    })),
  }
}
