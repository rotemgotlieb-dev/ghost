'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import { ComparisonSlider, type DeviationMarker } from '@/components/comparison-slider'
import { ScanReportHeader } from '@/components/scan-report/ScanReportHeader'
import { SeverityBreakdown } from '@/components/scan-report/SeverityBreakdown'
import { DeviationPanel } from '@/components/deviation-panel'
import type { DeviationType } from '@/components/deviation-panel'
import { DesignSpecPanel, ProductionPanel } from '@/components/mock-visual-blocks'
import { ViewModeSwitcher, type ViewMode } from '@/components/view-mode-switcher'
import { DriftTimeline, type Frame } from '@/components/drift-timeline'
import { FixActivityLog, type AuditEntry as FixLogEntry } from '@/components/fix-activity-log'
import { useAuditLog } from '@/lib/audit/use-audit-log'
import { useReducedMotion } from '@/lib/motion/use-reduced-motion'
import { DEMO_DEVIATIONS, type DemoDeviation } from '@/data/demo-deviations'
import {
  SeverityRule,
  markerAccessibleName,
  severityBorderPx,
  severityChipClass,
  severityRank,
} from '@/components/severity'

/** Fixed design resolution for the mock panels (16/10). Panels lay out in
 * absolute pixels, so rendering at one resolution and scaling to fit keeps
 * the percentage-based markers aligned in every mode and at every width. */
const DESIGN_WIDTH = 1024
const DESIGN_HEIGHT = 640

const EASE = [0.16, 1, 0.3, 1] as const

const typeHex: Record<DeviationType, string> = {
  breaking: '#EF4444',
  drift: '#F59E0B',
  undocumented: '#3B82F6',
}

const typeFill: Record<DeviationType, string> = {
  breaking: 'rgba(239, 68, 68, 0.25)',
  drift: 'rgba(245, 158, 11, 0.20)',
  undocumented: 'rgba(59, 130, 246, 0.20)',
}

const pillClasses: Record<DeviationType, { on: string; off: string }> = {
  breaking: {
    on: 'border-breaking/50 bg-breaking/15 text-breaking',
    off: 'border-border text-muted-foreground hover:border-breaking/40 hover:text-breaking',
  },
  drift: {
    on: 'border-drift/50 bg-drift/15 text-drift',
    off: 'border-border text-muted-foreground hover:border-drift/40 hover:text-drift',
  },
  undocumented: {
    on: 'border-undocumented/50 bg-undocumented/15 text-undocumented',
    off: 'border-border text-muted-foreground hover:border-undocumented/40 hover:text-undocumented',
  },
}

/* The severity chip's ink and fill live in components/severity.tsx, measured
   against --card and against the row hover ground. The two ranks that matter
   most were the two least legible here: CRITICAL read 4.32:1 and HIGH 3.95:1,
   both under the 4.5:1 floor, because each was its own hue at 90 percent over a
   10 to 15 percent wash of the same hue. */

const typeLabels: Record<DeviationType, string> = {
  breaking: 'Breaking',
  drift: 'Drift',
  undocumented: 'Undocumented',
}

/** The two orders the list offers. Severity leads, because rank is the
 * question this screen exists to answer; type is a narrowing, not a ranking. */
type SortKey = 'severity' | 'type'

const sortLabels: Record<SortKey, string> = { severity: 'Severity', type: 'Type' }

const typeRankOrder: DeviationType[] = ['breaking', 'drift', 'undocumented']

function compareDeviations(a: DemoDeviation, b: DemoDeviation, key: SortKey): number {
  const bySeverity = severityRank(a.severity) - severityRank(b.severity)
  const byType = typeRankOrder.indexOf(a.type) - typeRankOrder.indexOf(b.type)
  // Each order falls back to the other, so neither is ever arbitrary.
  return key === 'severity' ? bySeverity || byType : byType || bySeverity
}

/**
 * THE REPORT OPENS ON A FINDING.
 *
 * It used to open with the rail holding a ranked-but-unopened summary and the
 * detail empty, so the first thing a screen share showed was a screen waiting
 * for a click: the list carried seven rows and none of them was the subject.
 * The report now opens on the row the list already ranks first, which is the
 * same row under either sort key, so the slider's active marker, the list's
 * active row and the detail all name one finding on load.
 *
 * The empty rail is not deleted, it is reached rather than defaulted to:
 * `Close panel` on the detail clears the selection and the severity breakdown
 * comes back. That is the state a person chooses, not the state they land in.
 */
function openingDeviationId(rows: DemoDeviation[]): string | null {
  const ranked = [...rows].sort((a, b) => compareDeviations(a, b, 'severity'))
  return ranked[0]?.id ?? null
}

/** Renders a mock panel at the fixed design resolution, scaled to fill the
 * nearest positioned ancestor. Keeps panel proportions identical at any size. */
function ScaledPanel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setScale(el.clientWidth / DESIGN_WIDTH)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div
        style={{
          position: 'relative',
          width: DESIGN_WIDTH,
          height: DESIGN_HEIGHT,
          transform: `scale(${scale ?? 1})`,
          transformOrigin: 'top left',
          visibility: scale === null ? 'hidden' : 'visible',
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** Corner chip naming each panel in side-by-side and overlay modes. */
function PanelLabel({ text, side }: { text: string; side: 'left' | 'right' }) {
  return (
    <span
      className={`pointer-events-none absolute top-3 z-20 rounded-[var(--radius-sm)] bg-black/65 px-2 py-1 font-mono text-[11px] font-semibold tracking-widest text-white uppercase backdrop-blur-sm ${
        side === 'left' ? 'left-3' : 'right-3'
      }`}
    >
      {text}
    </span>
  )
}

/** Clickable deviation markers for the non-slider modes. Mirrors the marker
 * styling that ComparisonSlider draws internally in slider mode. */
function MarkerOverlay({
  markers,
  activeId,
  greenIds,
  onMarkerClick,
}: {
  markers: DeviationMarker[]
  activeId: string | null
  greenIds: Set<string>
  onMarkerClick: (id: string) => void
}) {
  return (
    <>
      {markers.map((marker) => {
        const isGreen = greenIds.has(marker.id)
        const border = isGreen ? '#10B981' : typeHex[marker.type]
        const fill = isGreen ? 'rgba(16, 185, 129, 0.10)' : typeFill[marker.type]
        const isActive = activeId === marker.id
        return (
          <button
            key={marker.id}
            type="button"
            onClick={() => onMarkerClick(marker.id)}
            aria-label={markerAccessibleName(marker)}
            className="absolute z-10 cursor-pointer rounded-[var(--radius-sm)]"
            style={{
              left: `${marker.location.x}%`,
              top: `${marker.location.y}%`,
              width: `${marker.location.width}%`,
              height: `${marker.location.height}%`,
              background: fill,
              border: `${marker.severity ? severityBorderPx[marker.severity] : 2.5}px solid ${border}`,
              outline: isActive ? `2px solid ${border}` : 'none',
              outlineOffset: '2px',
              boxShadow: `0 0 0 3px ${border}26`,
            }}
          >
            {marker.severity && <SeverityRule severity={marker.severity} />}
          </button>
        )
      })}
    </>
  )
}

export interface ScanReportViewProps {
  scanId: string
  /** Forwarded to DeviationPanel so tests can shorten the fix animation. */
  diagnosingMs?: number
}

export function ScanReportView({ scanId, diagnosingMs }: ScanReportViewProps) {
  const [mode, setMode] = useState<ViewMode>('slider')
  const [activeDeviationId, setActiveDeviationId] = useState<string | null>(() =>
    openingDeviationId(DEMO_DEVIATIONS),
  )
  const [fixedIds, setFixedIds] = useState<Set<string>>(new Set())
  const [intentionalIds, setIntentionalIds] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<DeviationType | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('severity')
  const [overlayOpacity, setOverlayOpacity] = useState(0.5)
  const [activity, setActivity] = useState<FixLogEntry[]>([])
  const addEntry = useAuditLog((state) => state.addEntry)
  const reducedMotion = useReducedMotion()
  const sortGroupId = useId()

  const deviations = DEMO_DEVIATIONS
  const filtered = useMemo(() => {
    const rows = filter === null ? deviations : deviations.filter((d) => d.type === filter)
    return [...rows].sort((a, b) => compareDeviations(a, b, sortKey))
  }, [deviations, filter, sortKey])

  const counts = useMemo(() => {
    const result: Record<DeviationType, number> = { breaking: 0, drift: 0, undocumented: 0 }
    for (const d of deviations) result[d.type] += 1
    return result
  }, [deviations])

  /** Fixed or marked intentional: both render green. */
  const greenIds = useMemo(
    () => new Set<string>([...fixedIds, ...intentionalIds]),
    [fixedIds, intentionalIds],
  )

  const openCount = deviations.length - greenIds.size

  const markers: DeviationMarker[] = useMemo(
    () =>
      filtered.map((d) => ({
        id: d.id,
        label: d.label,
        type: d.type,
        severity: d.severity,
        location: d.location,
      })),
    [filtered],
  )

  const active = deviations.find((d) => d.id === activeDeviationId) ?? null

  const handleMarkerClick = useCallback((id: string) => {
    setActiveDeviationId(id)
  }, [])

  const handleFixApplied = useCallback(
    (id: string) => {
      const d = deviations.find((x) => x.id === id)
      if (!d) return
      setFixedIds((prev) => new Set(prev).add(id))
      setActivity((prev) => [
        ...prev,
        {
          id: `fix-${id}`,
          at: Date.now(),
          verb: 'Applied',
          text: `${d.componentId} · ${d.property} updated · ${d.implValue} → ${d.expectedValue}`,
        },
      ])
      addEntry('fix.applied', { component: d.componentId, deviation: id, scan: scanId })
    },
    [addEntry, deviations, scanId],
  )

  const handleUndoFix = useCallback(
    (id: string) => {
      const d = deviations.find((x) => x.id === id)
      if (!d) return
      setFixedIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setActivity((prev) => prev.filter((entry) => entry.id !== `fix-${id}`))
      addEntry('fix.undone', { component: d.componentId, deviation: id, scan: scanId })
    },
    [addEntry, deviations, scanId],
  )

  const handleMarkIntentional = useCallback(
    (id: string) => {
      const d = deviations.find((x) => x.id === id)
      if (!d) return
      const wasIntentional = intentionalIds.has(id)
      setIntentionalIds((prev) => {
        const next = new Set(prev)
        if (wasIntentional) {
          next.delete(id)
        } else {
          next.add(id)
        }
        return next
      })
      // Accepting a deviation is a decision, so it writes the same class of
      // record a fix writes: a row chip, a log line, and one off the open count.
      setActivity((prev) =>
        wasIntentional
          ? prev.filter((entry) => entry.id !== `intentional-${id}`)
          : [
              ...prev,
              {
                id: `intentional-${id}`,
                at: Date.now(),
                verb: 'Accepted',
                text: `${d.componentId} · ${d.property} accepted as intentional · ${d.implValue} kept`,
              },
            ],
      )
      addEntry(wasIntentional ? 'deviation.unmarked-intentional' : 'deviation.marked-intentional', {
        component: d.componentId,
        deviation: id,
        scan: scanId,
      })
    },
    [addEntry, deviations, intentionalIds, scanId],
  )

  const timelineFrames: Frame[] = useMemo(() => {
    const mini = (panel: ReactNode) => (
      <div className="pointer-events-none absolute inset-0" aria-hidden inert>
        <ScaledPanel>{panel}</ScaledPanel>
      </div>
    )
    return [
      { id: 'mon', label: 'Mon', subLabel: '0 deviations', thumb: mini(<DesignSpecPanel />) },
      { id: 'tue', label: 'Tue', subLabel: '2 deviations', thumb: mini(<DesignSpecPanel />) },
      { id: 'wed', label: 'Wed', subLabel: '5 deviations', thumb: mini(<ProductionPanel />) },
      { id: 'thu', label: 'Thu', subLabel: '7 deviations', thumb: mini(<ProductionPanel />) },
    ]
  }, [])

  return (
    <div className="flex flex-col" data-scan-id={scanId}>
      <ScanReportHeader scanId={scanId} openCount={openCount} total={deviations.length} />

      {/* ONE TOOLBAR, under the header, the way the triage route stacks its
          workspace bar and its toolbar. The report used to spend two rows and
          two gaps here: a heading row carrying the mode switcher, then a
          separate sort-and-filter row. Both rows are controls over the same
          list, so they are one bar now, and the 88px that bought the reader
          nothing goes to the findings. Sort leads on the left because rank is
          what the list is for; a type filter narrows, it does not rank. */}
      <div className="border-border/60 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b py-2.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2">
            <span
              id={`${sortGroupId}-label`}
              className="text-muted-foreground font-mono text-[11px] tracking-[0.06em] uppercase"
            >
              Sort
            </span>
            <div
              role="group"
              aria-labelledby={`${sortGroupId}-label`}
              className="border-border/60 flex items-center rounded-[var(--radius-docked)] border p-0.5"
            >
              {(['severity', 'type'] as const).map((key) => {
                const isOn = sortKey === key
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isOn}
                    data-testid={`sort-${key}`}
                    onClick={() => setSortKey(key)}
                    className={`focus-visible:outline-ring cursor-pointer rounded-[3px] px-2.5 py-1 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors motion-safe:duration-200 ${
                      isOn
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {sortLabels[key]}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter deviations by type"
          >
            {(['breaking', 'drift', 'undocumented'] as const).map((t) => {
              const isOn = filter === t
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => setFilter(isOn ? null : t)}
                  className={`focus-visible:outline-ring flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors motion-safe:duration-200 ${
                    isOn ? pillClasses[t].on : pillClasses[t].off
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: typeHex[t] }}
                    aria-hidden
                  />
                  {typeLabels[t]}{' '}
                  <span className="font-mono text-[11px] opacity-70">{counts[t]}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {mode === 'overlay' && (
            <label className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>Production opacity</span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(overlayOpacity * 100)}
                onChange={(e) => setOverlayOpacity(Number(e.target.value) / 100)}
                aria-label="Production opacity"
                className="accent-brand h-1.5 w-28 cursor-pointer"
              />
              <span className="text-foreground w-9 font-mono text-[11px]">
                {Math.round(overlayOpacity * 100)}%
              </span>
            </label>
          )}
          <ViewModeSwitcher value={mode} onChange={setMode} />
        </div>
      </div>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[1fr_360px]">
        {/* Left column: comparison, findings, decision log */}
        <div className="flex min-w-0 flex-col gap-4">
          <div data-mode={mode} className="border-border/40 bg-card rounded-lg border p-1">
            {mode === 'slider' && (
              <ComparisonSlider
                figmaPanel={
                  <ScaledPanel>
                    <DesignSpecPanel />
                  </ScaledPanel>
                }
                implPanel={
                  <ScaledPanel>
                    <ProductionPanel />
                  </ScaledPanel>
                }
                figmaAlt="Meridian Figma design"
                implAlt="Meridian production render"
                deviationMarkers={markers}
                onMarkerClick={handleMarkerClick}
                activeMarkerId={activeDeviationId}
                fixedIds={greenIds}
              />
            )}

            {mode === 'side-by-side' && (
              <div
                data-testid="comparison-slider"
                className="grid grid-cols-2 overflow-hidden rounded-[var(--radius-lg)]"
              >
                <div className="border-border relative aspect-[16/10] border-r">
                  <div aria-hidden inert>
                    <ScaledPanel>
                      <DesignSpecPanel />
                    </ScaledPanel>
                  </div>
                  <PanelLabel text="Design system" side="left" />
                </div>
                <div className="relative aspect-[16/10]">
                  <div aria-hidden inert>
                    <ScaledPanel>
                      <ProductionPanel />
                    </ScaledPanel>
                  </div>
                  <PanelLabel text="Production" side="right" />
                  <MarkerOverlay
                    markers={markers}
                    activeId={activeDeviationId}
                    greenIds={greenIds}
                    onMarkerClick={handleMarkerClick}
                  />
                </div>
              </div>
            )}

            {mode === 'overlay' && (
              <div
                data-testid="comparison-slider"
                className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)]"
              >
                <div aria-hidden inert>
                  <ScaledPanel>
                    <DesignSpecPanel />
                  </ScaledPanel>
                </div>
                <div
                  className="absolute inset-0"
                  style={{ opacity: overlayOpacity }}
                  aria-hidden
                  inert
                >
                  <ScaledPanel>
                    <ProductionPanel />
                  </ScaledPanel>
                </div>
                <PanelLabel text="Design system" side="left" />
                <PanelLabel text="Production" side="right" />
                <MarkerOverlay
                  markers={markers}
                  activeId={activeDeviationId}
                  greenIds={greenIds}
                  onMarkerClick={handleMarkerClick}
                />
              </div>
            )}

            {mode === 'timeline' && (
              <div data-testid="comparison-slider" className="p-4">
                <DriftTimeline frames={timelineFrames} />
              </div>
            )}
          </div>

          {/* Deviation list */}
          <ul
            className="border-border/40 bg-card m-0 flex list-none flex-col rounded-lg border p-1.5"
            aria-label="Deviations"
          >
            {filtered.map((d, i) => {
              const isGreen = greenIds.has(d.id)
              const isActive = activeDeviationId === d.id
              return (
                <motion.li
                  key={d.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reducedMotion ? 0 : i * 0.03, duration: 0.2, ease: EASE }}
                >
                  <button
                    type="button"
                    data-testid={`deviation-row-${d.id}`}
                    data-fixed={isGreen ? 'true' : 'false'}
                    data-severity={d.severity}
                    data-type={d.type}
                    onClick={() => setActiveDeviationId(d.id)}
                    className={`focus-visible:outline-ring group flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 motion-safe:transition-colors motion-safe:duration-200 ${
                      isActive ? 'bg-muted/60' : 'hover:bg-muted/40'
                    }`}
                  >
                    <span
                      className="h-2 w-2 flex-shrink-0 rounded-full"
                      style={{ background: isGreen ? '#10B981' : typeHex[d.type] }}
                      aria-hidden
                    />
                    {/* Rank sits in a fixed column immediately after the type
                        dot, so the two axes read side by side and every chip
                        lands on one vertical line. Trailing the row, the chips
                        wandered with the length of the value beside them, which
                        is the wrong place for the column this screen ranks by. */}
                    <span
                      className={`w-[62px] shrink-0 rounded-[var(--radius-docked)] px-2 py-0.5 text-center text-[10px] font-semibold tracking-wider uppercase ${severityChipClass[d.severity]}`}
                    >
                      {d.severity}
                    </span>
                    <span className="text-foreground min-w-0 flex-1 truncate text-[13px] font-medium">
                      {d.category} · {d.componentId}
                    </span>
                    <span
                      className={`text-muted-foreground hidden text-right font-mono text-[12px] sm:block ${
                        isGreen ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {d.expectedValue} → {d.implValue}
                    </span>
                    {/* Both decisions annotate the row, and the chip says which
                        one. Before this, only Fix left a trace and Mark as
                        Intentional wrote nothing anywhere. */}
                    {isGreen && (
                      <span
                        data-testid={`row-state-${d.id}`}
                        className="text-success bg-success/10 shrink-0 rounded-[var(--radius-docked)] px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
                      >
                        {fixedIds.has(d.id) ? 'Patched' : 'Accepted'}
                      </span>
                    )}
                    <ChevronRight
                      size={14}
                      className="text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-200"
                      aria-hidden
                    />
                  </button>
                </motion.li>
              )
            })}
            {filtered.length === 0 && (
              <li className="text-muted-foreground px-3 py-4 text-[13px]">
                No deviations of this type.
              </li>
            )}
          </ul>

          <FixActivityLog entries={activity} />
        </div>

        {/* Right column: sticky deviation detail */}
        <aside className="flex flex-col gap-4 self-start xl:sticky xl:top-20">
          {active !== null ? (
            <DeviationPanel
              deviation={{ ...active, markedIntentional: intentionalIds.has(active.id) }}
              {...(diagnosingMs !== undefined ? { diagnosingMs } : {})}
              onClose={() => setActiveDeviationId(null)}
              onFixApplied={handleFixApplied}
              onUndoFix={handleUndoFix}
              onMarkIntentional={handleMarkIntentional}
            />
          ) : (
            <SeverityBreakdown deviations={deviations} resolvedIds={greenIds} />
          )}
        </aside>
      </div>
    </div>
  )
}

export default ScanReportView
