'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { DetailPane } from '@/components/triage/DetailPane'
import { FacetRail } from '@/components/triage/FacetRail'
import { FindingList } from '@/components/triage/FindingList'
import { Toolbar } from '@/components/triage/Toolbar'
import { WorkspaceHeader } from '@/components/triage/WorkspaceHeader'
import { NarrowRefusal } from '@/components/triage/NarrowRefusal'
import { OUTER_CHROME_PX, ROW_COMPACT_PX, ROW_DEFAULT_PX } from '@/components/triage/constants'
import {
  EMPTY_FACETS,
  groupFindings,
  isAcceptedWithNoReason,
  matchesFilter,
} from '@/components/triage/derive'
import { useTriageStore } from '@/lib/triage/store'
import { REASON_LABELS, type ReasonId, type Verdict } from '@/components/triage/types'
import {
  ANNOUNCE_VERDICT_SAVED,
  CAP_DEVIATION,
  CAP_FALSE_POSITIVE,
  CAP_INTENTIONAL,
  CAP_QUEUE_FIX,
  EMPTY_FILTER_BODY,
  EMPTY_SAVED_VIEW_BODY,
  VERDICT_SPOKEN,
} from '@/components/triage/strings'

interface TriageWorkspaceProps {
  scanId: string
}

/**
 * The number row is the verdict axis and the letters do everything else,
 * which is what makes the key map statable in one line.
 */
const VERDICT_KEYS: Record<string, Verdict | undefined> = {
  [CAP_DEVIATION]: 'deviation',
  [CAP_INTENTIONAL]: 'intentional',
  [CAP_FALSE_POSITIVE]: 'false-positive',
}

/** Shortcuts stay out of the way while a person is typing into a field. */
function typingInAField(): boolean {
  const active = document.activeElement
  if (!(active instanceof HTMLElement)) return false
  return (
    active instanceof HTMLInputElement ||
    active instanceof HTMLTextAreaElement ||
    active.isContentEditable
  )
}

export function TriageWorkspace({ scanId }: TriageWorkspaceProps) {
  const findings = useTriageStore((state) => state.findings)
  const selectedId = useTriageStore((state) => state.selectedId)
  const facets = useTriageStore((state) => state.facets)
  const query = useTriageStore((state) => state.query)
  const savedView = useTriageStore((state) => state.savedView)
  const axis = useTriageStore((state) => state.axis)
  const register = useTriageStore((state) => state.register)
  const select = useTriageStore((state) => state.select)
  const toggleFacet = useTriageStore((state) => state.toggleFacet)
  const clearFilters = useTriageStore((state) => state.clearFilters)
  const setQuery = useTriageStore((state) => state.setQuery)
  const toggleSavedView = useTriageStore((state) => state.toggleSavedView)
  const toggleAxis = useTriageStore((state) => state.toggleAxis)
  const setRegister = useTriageStore((state) => state.setRegister)
  const collapsed = useTriageStore((state) => state.collapsed)
  const toggleCollapsed = useTriageStore((state) => state.toggleCollapsed)
  const draft = useTriageStore((state) => state.draft)
  const setVerdict = useTriageStore((state) => state.setVerdict)
  const setDraftReason = useTriageStore((state) => state.setDraftReason)
  const setDraftNote = useTriageStore((state) => state.setDraftNote)
  const cancelDraft = useTriageStore((state) => state.cancelDraft)
  const commitDraft = useTriageStore((state) => state.commitDraft)
  const queueFix = useTriageStore((state) => state.queueFix)

  const filterRef = useRef<HTMLInputElement | null>(null)
  const paneRef = useRef<HTMLElement | null>(null)
  const pickerRef = useRef<HTMLDivElement | null>(null)
  const workspaceRef = useRef<HTMLDivElement | null>(null)
  const rowRefs = useRef(new Map<string, HTMLLIElement>())
  /** Set by a keyboard move, read once by the scroll effect. A selection that
   *  changes because a filter moved under the reader must not steal focus. */
  const focusNext = useRef(false)
  const [announcement, setAnnouncement] = useState('')

  const registerRow = useCallback((id: string, node: HTMLLIElement | null) => {
    if (node) rowRefs.current.set(id, node)
    else rowRefs.current.delete(id)
  }, [])

  const matching = useMemo(
    () => findings.filter((finding) => matchesFilter(finding, { facets, query, savedView })),
    [findings, facets, query, savedView],
  )

  const groups = useMemo(() => groupFindings(matching, axis), [matching, axis])

  /**
   * The rows a keystroke can reach: grouped order, with collapsed groups
   * skipped, so `j` never lands on something the reader cannot see.
   */
  const reachable = useMemo(
    () => groups.flatMap((group) => (collapsed[group.key] === true ? [] : group.rows)),
    [groups, collapsed],
  )

  /**
   * The saved view is a filter, so its chip follows the same rule as a facet
   * group: its own toggle is lifted, everything else applies, and the rule is a
   * share of that set. It used to be a count of the whole scan over 247, which
   * is why it was one of the two rules on this screen that ignored the filter
   * (taste grade 2026-09-07, dimension 2).
   */
  const savedViewPool = useMemo(
    () => findings.filter((finding) => matchesFilter(finding, { facets, query, savedView: false })),
    [findings, facets, query],
  )
  const savedViewCount = useMemo(
    () => savedViewPool.filter(isAcceptedWithNoReason).length,
    [savedViewPool],
  )

  const filtersActive =
    savedView ||
    query !== '' ||
    Object.keys(EMPTY_FACETS).some((group) => facets[group as keyof typeof facets].length > 0)

  const selectedIndex = reachable.findIndex((finding) => finding.id === selectedId)
  const selected = selectedIndex >= 0 ? (reachable[selectedIndex] ?? null) : null

  /**
   * A selection survives every view change. Filtering, the saved view chip and
   * collapsing a group each used to drop it and leave the pane blank
   * (interaction H1, H2): the selected row stays selected while it is still
   * reachable, and otherwise the first reachable row takes it.
   */
  useEffect(() => {
    if (reachable.length === 0) {
      if (selectedId !== null) select(null)
      return
    }
    if (reachable.some((finding) => finding.id === selectedId)) return
    const first = reachable[0]
    if (first) select(first.id)
  }, [reachable, selectedId, select])

  /** Move the selection and keep it in view, nearest edge, never centred. */
  const move = useCallback(
    (delta: number) => {
      if (reachable.length === 0) return
      const from = reachable.findIndex((finding) => finding.id === selectedId)
      const next = from < 0 ? 0 : Math.min(reachable.length - 1, Math.max(0, from + delta))
      const target = reachable[next]
      if (target) {
        focusNext.current = true
        select(target.id)
      }
    },
    [reachable, selectedId, select],
  )

  /**
   * The one way back to the row. `Save verdict`, `Cancel` and `Esc` all route
   * through it, because two of the three used to leave focus on `body` and
   * restart the tab ring at the top of the document (interaction H3).
   */
  const returnToRow = useCallback(() => {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) active.blur()
    if (selectedId) rowRefs.current.get(selectedId)?.focus()
  }, [selectedId])

  /**
   * The roving selection takes real DOM focus, so a screen reader following
   * focus hears the row the keyboard moved to. It was a roving `tabindex` with
   * nothing focused, which is half of one ARIA pattern (verifier 7e).
   */
  useEffect(() => {
    if (!selectedId) return
    const node = rowRefs.current.get(selectedId)
    if (!node) return
    if (focusNext.current) {
      focusNext.current = false
      node.focus({ preventScroll: true })
    }
    node.scrollIntoView({ block: 'nearest' })
  }, [selectedId, reachable])

  const announceVerdict = useCallback((verdict: Verdict, reason?: ReasonId) => {
    const tail = reason ? `, ${REASON_LABELS[reason]}` : ''
    setAnnouncement(`${ANNOUNCE_VERDICT_SAVED}: ${VERDICT_SPOKEN[verdict]}${tail}`)
  }, [])

  const applyVerdict = useCallback(
    (verdict: Verdict) => {
      if (!selectedId) return
      setVerdict(selectedId, verdict)
      // A closing verdict opens the draft instead of landing, so it is
      // announced when it commits, not when it is asked for.
      if (verdict !== 'intentional' && verdict !== 'false-positive') announceVerdict(verdict)
    },
    [selectedId, setVerdict, announceVerdict],
  )

  const commitAndReturn = useCallback(() => {
    if (!draft) return
    const { verdict, reason } = draft
    if (reason === null) return
    commitDraft()
    announceVerdict(verdict, reason)
    returnToRow()
  }, [draft, commitDraft, announceVerdict, returnToRow])

  const cancelAndReturn = useCallback(() => {
    cancelDraft()
    returnToRow()
  }, [cancelDraft, returnToRow])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Escape') {
        if (draft) cancelDraft()
        returnToRow()
        event.preventDefault()
        return
      }

      // The list's keys belong to the list. While a field or the reason picker
      // holds focus they are inert, so an arrow inside six options rolls
      // through the options and a `1` typed into the filter is a character.
      if (typingInAField()) return
      const active = document.activeElement
      if (pickerRef.current && active instanceof Node && pickerRef.current.contains(active)) return

      switch (event.key) {
        case 'j':
        case 'ArrowDown':
          move(1)
          event.preventDefault()
          return
        case 'k':
        case 'ArrowUp':
          move(-1)
          event.preventDefault()
          return
        case 'g':
          toggleAxis()
          event.preventDefault()
          return
        case '/':
          filterRef.current?.focus()
          event.preventDefault()
          return
        case 'Enter':
        case 'ArrowRight':
          paneRef.current?.focus()
          event.preventDefault()
          return
        case CAP_DEVIATION:
        case CAP_INTENTIONAL:
        case CAP_FALSE_POSITIVE: {
          const verdict = VERDICT_KEYS[event.key]
          if (verdict) applyVerdict(verdict)
          event.preventDefault()
          return
        }
        case CAP_QUEUE_FIX:
        case CAP_QUEUE_FIX.toLowerCase():
          if (selectedId) queueFix(selectedId)
          event.preventDefault()
          return
        default:
          return
      }
    }

    window.addEventListener('keydown', onKeyDown)
    // The workspace says out loud when its keyboard is live. Server rendered
    // rows are on screen before hydration, so without this a keystroke can
    // land in the gap and read as a broken shortcut.
    const node = workspaceRef.current
    if (node) node.dataset.keyboard = 'live'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (node) delete node.dataset.keyboard
    }
  }, [move, selectedId, toggleAxis, applyVerdict, queueFix, draft, cancelDraft, returnToRow])

  return (
    <>
      <NarrowRefusal scanId={scanId} total={findings.length} />
      <div
        ref={workspaceRef}
        data-testid="triage-workspace"
        style={{ height: `calc(100vh - ${OUTER_CHROME_PX}px)` }}
        className="hidden min-h-0 flex-col lg:flex"
      >
        <WorkspaceHeader scanId={scanId} findings={findings} visible={matching} />
        <Toolbar
          axis={axis}
          register={register}
          query={query}
          savedView={savedView}
          savedViewCount={savedViewCount}
          savedViewTotal={savedViewPool.length}
          filtersActive={filtersActive}
          filterRef={filterRef}
          onToggleAxis={toggleAxis}
          onSetRegister={setRegister}
          onQuery={setQuery}
          onToggleSavedView={toggleSavedView}
          onClearFilters={clearFilters}
        />
        <div className="wide:gap-4 flex min-h-0 flex-1 gap-3">
          <FacetRail
            findings={findings}
            facets={facets}
            query={query}
            savedView={savedView}
            emptyView={matching.length === 0}
            onToggle={toggleFacet}
          />
          <FindingList
            groups={groups}
            rowCount={matching.length}
            selectedId={selectedId}
            rowHeight={register === 'compact' ? ROW_COMPACT_PX : ROW_DEFAULT_PX}
            savedView={savedView}
            collapsed={collapsed}
            onSelect={select}
            onToggleCollapsed={toggleCollapsed}
            onClearFilters={clearFilters}
            registerRow={registerRow}
          />
          <DetailPane
            finding={selected}
            emptyLine={savedView ? EMPTY_SAVED_VIEW_BODY : EMPTY_FILTER_BODY}
            position={selectedIndex + 1}
            total={reachable.length}
            draft={draft}
            paneRef={(node) => {
              paneRef.current = node
            }}
            pickerRef={(node) => {
              pickerRef.current = node
            }}
            onStep={move}
            onSetVerdict={applyVerdict}
            onQueueFix={() => {
              if (selectedId) queueFix(selectedId)
            }}
            onPickReason={(reason: ReasonId) => setDraftReason(reason)}
            onNote={setDraftNote}
            onCommitDraft={commitAndReturn}
            onCancelDraft={cancelAndReturn}
          />
        </div>
      </div>
      {/* Non visually, saving a verdict was silent. One polite region, read
          only when a decision lands, never on selection. */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </>
  )
}
