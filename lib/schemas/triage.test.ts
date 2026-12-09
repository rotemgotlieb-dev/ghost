import { describe, expect, it } from 'vitest'

import { DEMO_FINDINGS_ATLAS } from '@/data/atlas-042'
import { isCoherent } from '@/components/triage/types'

/**
 * Wave 0 gate: the emitted atlas-042 set must parse at import (parseFindings
 * throws on any malformed or incoherent row before this file ever runs) and
 * hold the exact distributions from BRIEF-AMENDMENTS-2026-09-06.md section F
 * item 9, regardless of whether data/atlas-042-hand.ts came from the copy
 * owner's JSON or the generator's own placeholder.
 */
describe('atlas-042 wave 0 data contract', () => {
  it('holds 247 findings', () => {
    expect(DEMO_FINDINGS_ATLAS).toHaveLength(247)
  })

  it('matches the exact verdict distribution', () => {
    const byVerdict = { undecided: 0, deviation: 0, intentional: 0, 'false-positive': 0 }
    for (const finding of DEMO_FINDINGS_ATLAS) byVerdict[finding.verdict] += 1
    expect(byVerdict).toEqual({
      undecided: 183,
      deviation: 41,
      intentional: 17,
      'false-positive': 6,
    })
  })

  it('matches the exact status distribution', () => {
    const byStatus: Record<string, number> = {}
    for (const finding of DEMO_FINDINGS_ATLAS) {
      byStatus[finding.status] = (byStatus[finding.status] ?? 0) + 1
    }
    expect(byStatus).toEqual({
      open: 191,
      'fix-queued': 9,
      fixed: 16,
      reopened: 8,
      'closed-by-verdict': 23,
    })
  })

  it('matches the exact severity distribution', () => {
    const bySeverity: Record<string, number> = {}
    for (const finding of DEMO_FINDINGS_ATLAS) {
      bySeverity[finding.severity] = (bySeverity[finding.severity] ?? 0) + 1
    }
    expect(bySeverity).toEqual({ critical: 12, high: 43, medium: 98, low: 94 })
  })

  it('matches the exact type distribution', () => {
    const byType: Record<string, number> = {}
    for (const finding of DEMO_FINDINGS_ATLAS)
      byType[finding.type] = (byType[finding.type] ?? 0) + 1
    expect(byType).toEqual({ breaking: 47, drift: 148, undocumented: 52 })
  })

  it('holds exactly 63 distinct component ids', () => {
    expect(new Set(DEMO_FINDINGS_ATLAS.map((finding) => finding.componentId)).size).toBe(63)
  })

  it('holds exactly 3 intentional findings with no reason, each with the legacy history entry', () => {
    const noReason = DEMO_FINDINGS_ATLAS.filter(
      (finding) => finding.verdict === 'intentional' && finding.reason === undefined,
    )
    expect(noReason).toHaveLength(3)
    for (const finding of noReason) {
      expect(
        finding.history.some((entry) => entry.action === 'accepted, legacy, no reason recorded'),
      ).toBe(true)
    }
  })

  it('splits firstSeenScan 41/206 between atlas-041 and atlas-042', () => {
    const byScan = { 'atlas-041': 0, 'atlas-042': 0 }
    for (const finding of DEMO_FINDINGS_ATLAS) byScan[finding.firstSeenScan] += 1
    expect(byScan).toEqual({ 'atlas-041': 41, 'atlas-042': 206 })
  })

  it('is coherent on every row', () => {
    for (const finding of DEMO_FINDINGS_ATLAS) {
      expect(
        isCoherent(finding),
        `finding ${finding.id} verdict=${finding.verdict} status=${finding.status}`,
      ).toBe(true)
    }
  })

  it('instanceCount ranges 1 to 47', () => {
    const values = DEMO_FINDINGS_ATLAS.map((finding) => finding.instanceCount)
    expect(Math.min(...values)).toBe(1)
    expect(Math.max(...values)).toBe(47)
  })

  it('the first 30 rows in the default sort come from the hand file', () => {
    const rank = { critical: 4, high: 3, medium: 2, low: 1 } as const
    const sorted = [...DEMO_FINDINGS_ATLAS].sort((a, b) => {
      const bySeverity = rank[b.severity] - rank[a.severity]
      if (bySeverity !== 0) return bySeverity
      return b.instanceCount - a.instanceCount
    })
    const top30Ids = new Set(sorted.slice(0, 30).map((finding) => finding.id))
    const handIds = DEMO_FINDINGS_ATLAS.slice(0, 30).map((finding) => finding.id)
    expect(handIds).toHaveLength(30)
    for (const id of handIds) expect(top30Ids.has(id)).toBe(true)
  })
})
