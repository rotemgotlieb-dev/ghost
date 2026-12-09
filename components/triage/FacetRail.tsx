'use client'

import { PositionCount } from '@/components/triage/PositionCount'
import {
  CATEGORY_ORDER,
  SEVERITY_ORDER,
  STATUS_ORDER,
  TYPE_ORDER,
  VERDICT_ORDER,
  facetCounts,
  type FacetGroup,
  type FacetState,
} from '@/components/triage/derive'
import {
  ARIA_FILTERS,
  EMPTY_FILTER_HEADING,
  FACET_CATEGORY,
  FACET_RULE_LINE,
  FACET_SEVERITY,
  FACET_STATUS,
  FACET_TYPE,
  FACET_VERDICT,
  STATUS_LABELS,
  VERDICT_LABELS,
} from '@/components/triage/strings'
import type { TriageFinding } from '@/components/triage/types'

interface FacetRailProps {
  findings: TriageFinding[]
  facets: FacetState
  query: string
  savedView: boolean
  /** The current filter matches no row at all. */
  emptyView: boolean
  onToggle: <K extends keyof FacetState>(group: K, value: FacetState[K][number]) => void
}

interface RowProps {
  label: string
  count: number
  total: number
  active: boolean
  mono: boolean
  onToggle: () => void
}

function FacetValueRow({ label, count, total, active, mono, onToggle }: RowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        className={`hover:bg-bg-hover focus-visible:outline-ring rounded-ground flex w-full items-end justify-between gap-1 px-1 py-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
          active ? 'bg-bg-hover' : ''
        }`}
      >
        <span
          className={`truncate text-[11px] tracking-[0.06em] ${
            mono ? 'font-mono' : ''
          } ${active ? 'text-text-primary' : 'text-text-secondary'}`}
        >
          {label}
        </span>
        <PositionCount count={count} total={total} className="w-16 shrink-0" />
      </button>
    </li>
  )
}

/**
 * Sticky, so the group a value belongs to is on screen whatever the rail's
 * scroll position is. Five groups need 682px of rhythm and the rail gets 670 at
 * 1440 and 570 at 1280, so the fifth group is reached by scrolling; the rail
 * keeps a visible thin scrollbar and a pinned heading rather than hiding a
 * whole facet group behind a blind edge (layout H3).
 *
 * A group holding a selection takes one ink step up. That is the same move the
 * selected VALUE already makes, so it costs no new words and no new colour, and
 * it names the one thing a reader would otherwise have to infer: a group with a
 * selection has its own selections lifted out of its counts, so it is the one
 * group on the rail measuring against a wider set than the view, and the reader
 * can see which one that is.
 */
function GroupHeading({ label, mono, active }: { label: string; mono: boolean; active: boolean }) {
  return (
    <h2
      data-testid="facet-group-heading"
      data-active={active}
      className={`border-border bg-bg sticky top-0 z-10 mt-2 border-t px-1 pt-1.5 pb-1 text-[11px] tracking-[0.06em] ${
        active ? 'text-text-primary' : 'text-text-secondary'
      } ${mono ? 'font-mono' : ''}`}
    >
      {label}
    </h2>
  )
}

/**
 * Five facet groups, each value a count in a total with its share rule.
 * A value's count is measured with its own group's selections lifted, so the
 * rail keeps showing what each alternative would return, and the total under it
 * is that same set: every rule on this screen fills to its count's share of the
 * set the count came from, never of a fixed 247 the filter has already left
 * behind.
 *
 * When the filter matches nothing, all twenty-one values read zero over zero,
 * and the rail's one line of prose becomes the deck's own empty heading rather
 * than the rule line, so a column of zeros is never a silent zero.
 *
 * Severity, type, category and status name things the scanner measured, so
 * their labels are mono. Verdict is the one group a person fills in, so its
 * labels are Inter. The rail teaches the two voices without a word of help text.
 */
export function FacetRail({
  findings,
  facets,
  query,
  savedView,
  emptyView,
  onToggle,
}: FacetRailProps) {
  const input = { facets, query, savedView }
  const counts = <T extends string>(
    group: FacetGroup,
    values: T[],
    read: (finding: TriageFinding) => T,
  ) => facetCounts(findings, group, values, read, input)

  const severity = counts('severity', SEVERITY_ORDER, (f) => f.severity)
  const type = counts('type', TYPE_ORDER, (f) => f.type)
  const category = counts('category', CATEGORY_ORDER, (f) => f.category)
  const verdict = counts('verdict', VERDICT_ORDER, (f) => f.verdict)
  const status = counts('status', STATUS_ORDER, (f) => f.status)

  return (
    <nav
      aria-label={ARIA_FILTERS}
      className="border-border wide:w-56 wide:pr-4 w-48 shrink-0 [scrollbar-width:thin] [scrollbar-color:var(--text-tertiary)_transparent] overflow-y-auto overscroll-contain border-r pr-2"
    >
      <p
        data-testid="facet-rail-line"
        className={`px-1 pt-1 text-[11px] leading-4 ${
          emptyView ? 'text-text-primary' : 'text-text-secondary'
        }`}
      >
        {emptyView ? EMPTY_FILTER_HEADING : FACET_RULE_LINE}
      </p>

      <GroupHeading label={FACET_SEVERITY} mono active={facets.severity.length > 0} />
      <ul>
        {severity.values.map((row) => (
          <FacetValueRow
            key={row.value}
            label={row.value.toUpperCase()}
            count={row.count}
            total={severity.total}
            mono
            active={facets.severity.includes(row.value)}
            onToggle={() => onToggle('severity', row.value)}
          />
        ))}
      </ul>

      <GroupHeading label={FACET_TYPE} mono active={facets.type.length > 0} />
      <ul>
        {type.values.map((row) => (
          <FacetValueRow
            key={row.value}
            label={row.value.toUpperCase()}
            count={row.count}
            total={type.total}
            mono
            active={facets.type.includes(row.value)}
            onToggle={() => onToggle('type', row.value)}
          />
        ))}
      </ul>

      <GroupHeading label={FACET_CATEGORY} mono active={facets.category.length > 0} />
      <ul>
        {category.values.map((row) => (
          <FacetValueRow
            key={row.value}
            label={row.value.toUpperCase()}
            count={row.count}
            total={category.total}
            mono
            active={facets.category.includes(row.value)}
            onToggle={() => onToggle('category', row.value)}
          />
        ))}
      </ul>

      <GroupHeading label={FACET_VERDICT} mono={false} active={facets.verdict.length > 0} />
      <ul>
        {verdict.values.map((row) => (
          <FacetValueRow
            key={row.value}
            label={VERDICT_LABELS[row.value]}
            count={row.count}
            total={verdict.total}
            mono={false}
            active={facets.verdict.includes(row.value)}
            onToggle={() => onToggle('verdict', row.value)}
          />
        ))}
      </ul>

      <GroupHeading label={FACET_STATUS} mono active={facets.status.length > 0} />
      <ul className="pb-4">
        {status.values.map((row) => (
          <FacetValueRow
            key={row.value}
            label={STATUS_LABELS[row.value]}
            count={row.count}
            total={status.total}
            mono
            active={facets.status.includes(row.value)}
            onToggle={() => onToggle('status', row.value)}
          />
        ))}
      </ul>
    </nav>
  )
}
