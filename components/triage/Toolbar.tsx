'use client'

import type { RefObject } from 'react'

import { PositionCount } from '@/components/triage/PositionCount'
import { TOOLBAR_PX } from '@/components/triage/constants'
import type { GroupAxis } from '@/components/triage/derive'
import type { Register } from '@/lib/triage/store'
import {
  AXIS_COMPONENT,
  AXIS_SEVERITY,
  CAP_FILTER,
  CAP_GROUP,
  CLEAR_FILTERS,
  FILTER_PLACEHOLDER,
  GROUP_LABEL,
  REGISTER_COMPACT,
  REGISTER_DEFAULT,
  SAVED_VIEW_NAME,
} from '@/components/triage/strings'

interface ToolbarProps {
  axis: GroupAxis
  register: Register
  query: string
  savedView: boolean
  /** Rows the OTHER filters leave that carry no reason, and how many rows the
   *  other filters leave. The chip's own toggle is lifted, exactly as a facet
   *  group's own selections are, so the chip keeps saying what turning it on
   *  would return. */
  savedViewCount: number
  savedViewTotal: number
  filtersActive: boolean
  filterRef: RefObject<HTMLInputElement | null>
  onToggleAxis: () => void
  onSetRegister: (register: Register) => void
  onQuery: (query: string) => void
  onToggleSavedView: () => void
  onClearFilters: () => void
}

/** A key cap, printed on the control its key drives and nowhere else. */
function Cap({ children }: { children: string }) {
  return (
    <kbd className="border-border text-text-secondary rounded-docked border px-1 font-mono text-[11px] leading-4">
      {children}
    </kbd>
  )
}

/**
 * Grouping, filtering and the saved view share one region, because splitting
 * them across the screen is the tutorial pattern and not what the tools this
 * reader already uses do.
 */
export function Toolbar({
  axis,
  register,
  query,
  savedView,
  savedViewCount,
  savedViewTotal,
  filtersActive,
  filterRef,
  onToggleAxis,
  onSetRegister,
  onQuery,
  onToggleSavedView,
  onClearFilters,
}: ToolbarProps) {
  return (
    <div
      style={{ height: TOOLBAR_PX }}
      className="border-border flex shrink-0 items-center gap-3 border-b"
    >
      <div className="border-border focus-within:border-text-secondary rounded-docked flex h-7 w-70 items-center gap-2 border px-2">
        <input
          ref={filterRef}
          type="text"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={FILTER_PLACEHOLDER}
          aria-label={FILTER_PLACEHOLDER}
          data-testid="triage-filter"
          className="text-text-primary placeholder:text-text-tertiary min-w-0 flex-1 bg-transparent text-[13px] outline-none"
        />
        <Cap>{CAP_FILTER}</Cap>
      </div>

      <button
        type="button"
        onClick={onToggleAxis}
        data-testid="group-toggle"
        className="border-border hover:bg-bg-hover focus-visible:outline-ring rounded-docked flex h-7 items-center gap-2 border px-2 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span className="text-text-primary">
          {GROUP_LABEL}: {axis === 'severity' ? AXIS_SEVERITY : AXIS_COMPONENT}
        </span>
        <Cap>{CAP_GROUP}</Cap>
      </button>

      <div className="border-border rounded-docked flex h-7 items-center border">
        <button
          type="button"
          onClick={() => onSetRegister('default')}
          aria-pressed={register === 'default'}
          className={`focus-visible:outline-ring h-full px-2 font-mono text-[11px] tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
            register === 'default' ? 'bg-bg-hover text-text-primary' : 'text-text-secondary'
          }`}
        >
          {REGISTER_DEFAULT}
        </button>
        <button
          type="button"
          onClick={() => onSetRegister('compact')}
          aria-pressed={register === 'compact'}
          className={`focus-visible:outline-ring border-border h-full border-l px-2 font-mono text-[11px] tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${
            register === 'compact' ? 'bg-bg-hover text-text-primary' : 'text-text-secondary'
          }`}
        >
          {REGISTER_COMPACT}
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleSavedView}
        aria-pressed={savedView}
        data-testid="saved-view"
        className={`border-border hover:bg-bg-hover focus-visible:outline-ring rounded-docked flex h-9 items-center gap-2 border px-2 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 ${
          savedView ? 'bg-bg-hover' : ''
        }`}
      >
        <span className={savedView ? 'text-text-primary' : 'text-text-secondary'}>
          {SAVED_VIEW_NAME}
        </span>
        <PositionCount count={savedViewCount} total={savedViewTotal} className="w-14" />
      </button>

      {filtersActive && (
        <button
          type="button"
          onClick={onClearFilters}
          className="text-text-secondary hover:text-text-primary focus-visible:outline-ring rounded-docked text-[13px] underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {CLEAR_FILTERS}
        </button>
      )}
    </div>
  )
}
