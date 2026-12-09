import { z } from 'zod'

import { isCoherent, type TriageFinding } from '@/components/triage/types'

/**
 * Zod mirror of TriageFinding (components/triage/types.ts). Parses the
 * prepared atlas set at module load, per BRIEF-AMENDMENTS-2026-09-06.md
 * section F item 9: a malformed or incoherent row fails the build, not
 * the demo.
 */

const DeviationTypeSchema = z.enum(['breaking', 'drift', 'undocumented'])
const DeviationSeveritySchema = z.enum(['low', 'medium', 'high', 'critical'])
const TriageCategorySchema = z.enum(['color', 'radius', 'sizing', 'spacing', 'typography'])
const VerdictSchema = z.enum(['undecided', 'deviation', 'intentional', 'false-positive'])
const StatusSchema = z.enum(['open', 'fix-queued', 'fixed', 'reopened', 'closed-by-verdict'])
const ReasonSchema = z.enum([
  'spec-stale',
  'local-override',
  'third-party',
  'accepted-risk',
  'duplicate',
  'other',
  'scanner-error',
])

const LocationSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
})

const HistoryEntrySchema = z.object({
  at: z.number(),
  actor: z.enum(['scanner', 'rotem']),
  action: z.string(),
  reason: ReasonSchema.optional(),
  note: z.string().optional(),
})

export const TriageFindingSchema = z.object({
  id: z.string(),
  componentId: z.string(),
  type: DeviationTypeSchema,
  severity: DeviationSeveritySchema,
  message: z.string(),
  figmaToken: z.string().optional(),
  implValue: z.string(),
  expectedValue: z.string(),
  aiRecommendation: z.string().optional(),
  markedIntentional: z.boolean().optional(),
  category: TriageCategorySchema,
  property: z.string(),
  location: LocationSchema,
  locationPart: z.string().optional(),
  verdict: VerdictSchema,
  status: StatusSchema,
  reason: ReasonSchema.optional(),
  note: z.string().optional(),
  instanceCount: z.number().int(),
  firstSeenScan: z.enum(['atlas-041', 'atlas-042']),
  history: z.array(HistoryEntrySchema),
})

/**
 * Parses the prepared set and asserts the verdict/status coherence rule
 * (amendments section C.3) on every row, throwing with the offending id
 * rather than silently accepting an unconstructible pair.
 */
export function parseFindings(input: unknown): TriageFinding[] {
  const rows = TriageFindingSchema.array().parse(input) as TriageFinding[]
  for (const row of rows) {
    if (!isCoherent(row)) {
      throw new Error(
        `parseFindings: incoherent verdict/status on finding "${row.id}" (verdict=${row.verdict}, status=${row.status})`,
      )
    }
  }
  return rows
}
