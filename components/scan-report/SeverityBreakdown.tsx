'use client'

import { SEVERITY_ORDER, severityChipClass } from '@/components/severity'
import type { DemoDeviation } from '@/data/demo-deviations'

/**
 * What the right rail holds before anything is selected.
 *
 * It used to hold a dashed box reading "Select a deviation", roughly 326 by 400
 * of dead space beside the hero, and a reviewer driving the page named it as
 * the thing that made the screen look like a template. Worse, the fold at
 * 1280x800 lands inside the comparison, so nothing ranked was on screen in the
 * first ten seconds of a screen whose whole claim is that severity is the
 * spine. The breakdown puts the ranking there instead.
 *
 * The device is the one the triage workspace already owns, in the same tokens:
 * every count is a position in a total, with a rule beneath it filled to that
 * count's share (--sig-rule-w, --sig-rule-ink, --sig-track-ink in globals.css).
 */
export function SeverityBreakdown({
  deviations,
  resolvedIds,
}: {
  deviations: DemoDeviation[]
  resolvedIds: Set<string>
}) {
  const total = deviations.length
  const openTotal = total - resolvedIds.size

  return (
    <section
      data-testid="severity-breakdown"
      aria-label="Open findings by severity"
      className="border-border/40 bg-card flex flex-col gap-4 rounded-lg border p-4"
    >
      <div className="flex items-baseline justify-between">
        <h3 className="text-foreground text-[13px] font-semibold">Open by severity</h3>
        <p className="text-muted-foreground font-mono text-[12px] tracking-[0.04em] tabular-nums">
          <span className="text-foreground font-semibold">{openTotal}</span> / {total}
        </p>
      </div>

      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {SEVERITY_ORDER.map((severity) => {
          const rows = deviations.filter((d) => d.severity === severity)
          const open = rows.filter((d) => !resolvedIds.has(d.id)).length
          const share = total === 0 ? 0 : (open / total) * 100
          return (
            <li key={severity} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`w-[62px] rounded-[var(--radius-docked)] px-2 py-0.5 text-center text-[10px] font-semibold tracking-wider uppercase ${severityChipClass[severity]}`}
                >
                  {severity}
                </span>
                <span className="text-muted-foreground font-mono text-[12px] tabular-nums">
                  <span className="text-foreground">{open}</span> / {rows.length}
                </span>
              </div>
              <div
                aria-hidden
                className="w-full"
                style={{ height: 'var(--sig-rule-w)', background: 'var(--sig-track-ink)' }}
              >
                <div
                  style={{
                    width: `${share}%`,
                    height: '100%',
                    background: 'var(--sig-rule-ink)',
                  }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <p className="text-muted-foreground text-[12px]">Click a marker or a row to open a finding</p>
    </section>
  )
}
