'use client'

import { ChevronDown, ChevronRight } from 'lucide-react'

import { FindingRow, rowDomId } from '@/components/triage/FindingRow'
import { PositionCount } from '@/components/triage/PositionCount'
import { ROW_GRID } from '@/components/triage/row-grid'
import {
  ARIA_FINDINGS,
  CLEAR_FILTERS,
  COL_COMPONENT,
  COL_DELTA,
  COL_FOUND,
  COL_INSTANCES,
  COL_SEVERITY,
  COL_STATUS,
  COL_TOKEN,
  COL_VERDICT,
  EMPTY_FILTER_BODY,
  EMPTY_FILTER_HEADING,
  EMPTY_SAVED_VIEW_BODY,
} from '@/components/triage/strings'
import { COLUMN_HEADER_PX, GROUP_HEADER_PX } from '@/components/triage/constants'
import type { FindingGroup } from '@/components/triage/derive'

interface FindingListProps {
  groups: FindingGroup[]
  /** Rows the current filter leaves. Every group's rule is a share of THIS,
   *  never of the whole scan: a group header reading `12 / 247` beside a list
   *  holding 41 rows is a second denominator on the signature's own device
   *  (taste grade 2026-09-07, dimension 2). */
  rowCount: number
  selectedId: string | null
  rowHeight: number
  savedView: boolean
  collapsed: Record<string, boolean>
  onSelect: (id: string) => void
  onToggleCollapsed: (key: string) => void
  onClearFilters: () => void
  registerRow: (id: string, node: HTMLLIElement | null) => void
}

/** The column header. Mono, uppercase: it names values, so it speaks mono. */
function ColumnHeader() {
  return (
    <div
      style={{ height: COLUMN_HEADER_PX }}
      className={`${ROW_GRID} border-border text-text-secondary shrink-0 border-b font-mono text-[11px] tracking-[0.06em] whitespace-nowrap`}
    >
      <span>{COL_SEVERITY}</span>
      <span className="truncate">{COL_COMPONENT}</span>
      <span className="truncate">{COL_TOKEN}</span>
      <span className="truncate">
        <span className="wide:inline hidden">{COL_DELTA}</span>
        <span className="wide:hidden">{COL_FOUND}</span>
      </span>
      <span className="truncate text-right">{COL_INSTANCES}</span>
      <span className="truncate">{COL_VERDICT}</span>
      <span className="truncate">{COL_STATUS}</span>
    </div>
  )
}

/**
 * A sticky group header, carrying the group's own count as a position in the
 * FILTERED set with its share rule. The third of the signature's four surfaces.
 *
 * It sits on the list's own ground, opaque, with a hairline under it, because
 * a transparent pinned band lets the rows scroll through the label. Its `li`
 * carries `role="presentation"`, so the listbox above it owns only groups and
 * options; the toggle stays a real button but leaves the tab ring, which is
 * what stopped `Tab` from a row walking into the middle of the list.
 */
function GroupHeader({
  label,
  count,
  total,
  collapsed,
  onToggle,
}: {
  label: string
  count: number
  total: number
  collapsed: boolean
  onToggle: () => void
}) {
  return (
    <li role="presentation" className="bg-bg sticky top-0 z-10">
      <button
        type="button"
        tabIndex={-1}
        onClick={onToggle}
        aria-expanded={!collapsed}
        data-testid="group-header"
        style={{ height: GROUP_HEADER_PX }}
        className="border-border bg-bg hover:bg-bg-hover focus-visible:outline-ring flex w-full items-center gap-2 border-b px-1 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
      >
        {collapsed ? (
          <ChevronRight size={12} className="text-text-secondary shrink-0" />
        ) : (
          <ChevronDown size={12} className="text-text-secondary shrink-0" />
        )}
        <span className="text-text-primary truncate font-mono text-[11px] tracking-[0.06em]">
          {label}
        </span>
        <PositionCount count={count} total={total} className="ml-auto w-16 shrink-0" />
      </button>
    </li>
  )
}

export function FindingList({
  groups,
  rowCount,
  selectedId,
  rowHeight,
  savedView,
  collapsed,
  onSelect,
  onToggleCollapsed,
  onClearFilters,
  registerRow,
}: FindingListProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <ColumnHeader />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {rowCount === 0 ? (
          <div className="flex flex-col items-start gap-2 px-3 py-8">
            {savedView ? (
              <p className="text-text-secondary text-[13px]">{EMPTY_SAVED_VIEW_BODY}</p>
            ) : (
              <>
                <p className="text-text-primary text-[15px] font-semibold">
                  {EMPTY_FILTER_HEADING}
                </p>
                <p className="text-text-secondary text-[13px]">{EMPTY_FILTER_BODY}</p>
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="text-text-primary focus-visible:outline-ring rounded-docked text-[13px] underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {CLEAR_FILTERS}
                </button>
              </>
            )}
          </div>
        ) : (
          <ul
            role="listbox"
            aria-label={ARIA_FINDINGS}
            aria-activedescendant={selectedId ? rowDomId(selectedId) : undefined}
            data-testid="finding-list"
          >
            {groups.map((group) => (
              <li role="presentation" key={group.key}>
                <ul role="group" aria-label={group.label}>
                  <GroupHeader
                    label={group.label}
                    count={group.rows.length}
                    total={rowCount}
                    collapsed={collapsed[group.key] === true}
                    onToggle={() => onToggleCollapsed(group.key)}
                  />
                  {collapsed[group.key] !== true &&
                    group.rows.map((finding) => (
                      <FindingRow
                        key={finding.id}
                        finding={finding}
                        selected={finding.id === selectedId}
                        height={rowHeight}
                        onSelect={onSelect}
                        registerRef={registerRow}
                      />
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
