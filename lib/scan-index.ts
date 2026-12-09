import scansMeta from '@/data/scans.json'
import { DEMO_DEVIATIONS } from '@/data/demo-deviations'
import type { DeviationType } from '@/components/deviation-panel'
import type { Scan } from '@/lib/types'

/**
 * THE OVERVIEW MAY ONLY LIST A SCAN THE DEMO CAN OPEN, AND EVERY COUNT ON THAT
 * ROW IS READ FROM THE SCAN'S OWN FINDINGS.
 *
 * The screen this replaces listed ten scans with hand-typed counts. Its
 * Payments row read "16 deviations · 5 breaking" and linked to a report showing
 * 7 and 2, and nine of the ten ids had no route at all. A reviewer driving the
 * page asked which of the two numbers was the scan, which is the one question a
 * drift scanner cannot afford to leave open.
 *
 * So the join lives here. `data/scans.json` carries only what cannot be
 * derived (id, page name, date, fidelity, the written summary); every count
 * comes from the fixture the route renders. A row whose id is not in ROUTES
 * throws at module load, which fails the build rather than shipping a dead
 * link.
 */

interface ScanMeta {
  id: string
  page: string
  /** The page name the WCAG corpus uses for this surface. */
  wcagPage: string
  date: string
  fidelityScore: number
  aiSummary?: string
}

interface ScanRoute {
  /** Where the row and the hero button send you. */
  href: string
  /** The findings the route renders. The row's counts are these, counted. */
  findings: readonly { type: DeviationType; severity: string }[]
}

const ROUTES: Record<string, ScanRoute> = {
  'meridian-001': { href: '/demo', findings: DEMO_DEVIATIONS },
}

function countType(findings: ScanRoute['findings'], type: DeviationType): number {
  return findings.filter((f) => f.type === type).length
}

export interface IndexedScan extends Scan {
  href: string
  wcagPage: string
  criticalCount: number
}

function build(): IndexedScan[] {
  return (scansMeta as ScanMeta[]).map((meta) => {
    const route = ROUTES[meta.id]
    if (!route) {
      throw new Error(
        `scans.json lists "${meta.id}", which no route renders. Add it to ROUTES or drop the row.`,
      )
    }
    const { findings } = route
    return {
      ...meta,
      href: route.href,
      totalDeviations: findings.length,
      breakingCount: countType(findings, 'breaking'),
      driftCount: countType(findings, 'drift'),
      undocumentedCount: countType(findings, 'undocumented'),
      criticalCount: findings.filter((f) => f.severity === 'critical').length,
    }
  })
}

/** Newest first, so "latest scan" is a fact about the list and not a label. */
export const INDEXED_SCANS: IndexedScan[] = build().sort((a, b) => b.date.localeCompare(a.date))
