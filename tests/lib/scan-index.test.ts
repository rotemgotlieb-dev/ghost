import { describe, it, expect } from 'vitest'
import { INDEXED_SCANS } from '@/lib/scan-index'
import { DEMO_DEVIATIONS } from '@/data/demo-deviations'
import scansMeta from '@/data/scans.json'

/**
 * The regression this file exists for: the Overview listed ten scans with typed
 * counts, its Payments row read 16 deviations and 5 breaking, the report it
 * linked to showed 7 and 2, and nine of the ten ids had no route.
 */
describe('scan index', () => {
  it('lists every row in scans.json and nothing else', () => {
    expect(INDEXED_SCANS).toHaveLength(scansMeta.length)
  })

  it('gives every listed scan a route to open', () => {
    for (const scan of INDEXED_SCANS) {
      expect(scan.href.startsWith('/')).toBe(true)
    }
  })

  it('reads the meridian row straight off the fixture the route renders', () => {
    const scan = INDEXED_SCANS.find((s) => s.id === 'meridian-001')
    expect(scan).toBeDefined()
    expect(scan?.totalDeviations).toBe(DEMO_DEVIATIONS.length)
    expect(scan?.breakingCount).toBe(DEMO_DEVIATIONS.filter((d) => d.type === 'breaking').length)
    expect(scan?.driftCount).toBe(DEMO_DEVIATIONS.filter((d) => d.type === 'drift').length)
    expect(scan?.undocumentedCount).toBe(
      DEMO_DEVIATIONS.filter((d) => d.type === 'undocumented').length,
    )
    expect(scan?.criticalCount).toBe(
      DEMO_DEVIATIONS.filter((d) => d.severity === 'critical').length,
    )
  })

  it('orders newest first, so the hero row is the latest scan by date', () => {
    const dates = INDEXED_SCANS.map((s) => s.date)
    expect([...dates].sort((a, b) => b.localeCompare(a))).toEqual(dates)
  })
})
