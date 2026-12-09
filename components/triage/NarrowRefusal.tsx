'use client'

import { MIN_WORKSPACE_WIDTH_PX } from '@/components/triage/constants'
import {
  REFUSAL_COUNT_TAIL,
  REFUSAL_HEAD,
  REFUSAL_TAIL,
  WORD_FINDING,
} from '@/components/triage/strings'
import { plural } from '@/components/triage/derive'

interface NarrowRefusalProps {
  scanId: string
  total: number
}

/**
 * A designed refusal beats a broken grid. The width it asks for is the same
 * constant the layout branches on, and the count is computed, so neither can
 * go stale.
 */
export function NarrowRefusal({ scanId, total }: NarrowRefusalProps) {
  return (
    <div data-testid="narrow-refusal" className="flex flex-col gap-2 lg:hidden">
      <p className="text-text-primary text-[15px] leading-6">
        {REFUSAL_HEAD}
        {MIN_WORKSPACE_WIDTH_PX}
        {REFUSAL_TAIL}
      </p>
      <p className="text-text-secondary font-mono text-[13px] tabular-nums">
        {total} {plural(total, WORD_FINDING)} {REFUSAL_COUNT_TAIL} {scanId}.
      </p>
    </div>
  )
}
