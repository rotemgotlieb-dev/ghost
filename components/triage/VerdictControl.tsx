'use client'

import {
  CAP_DEVIATION,
  CAP_FALSE_POSITIVE,
  CAP_INTENTIONAL,
  CAP_QUEUE_FIX,
  PANE_VERDICT,
  QUEUE_FIX,
  VERDICT_LABELS,
} from '@/components/triage/strings'
import { VERDICT_ORDER } from '@/components/triage/derive'
import type { Verdict } from '@/components/triage/types'

interface VerdictControlProps {
  verdict: Verdict
  canQueueFix: boolean
  queued: boolean
  onSetVerdict: (verdict: Verdict) => void
  onQueueFix: () => void
}

/** The key a segment answers to, printed on the segment itself. */
const CAPS: Partial<Record<Verdict, string>> = {
  deviation: CAP_DEVIATION,
  intentional: CAP_INTENTIONAL,
  'false-positive': CAP_FALSE_POSITIVE,
}

function Cap({ children }: { children: string }) {
  return (
    <kbd className="border-border text-text-secondary rounded-docked border px-1 font-mono text-[11px] leading-4">
      {children}
    </kbd>
  )
}

/**
 * Four verdict segments in a two by two grid, because four in one row needs
 * 346px inside a 336px pane. `UNDECIDED` carries no cap: no key sets it, and
 * a printed binding that does nothing is worse than no cap at all.
 *
 * Verdict is Inter, because a person decided it. Queue fix sits in its own
 * control on the status axis, and it is inert unless the verdict is
 * `deviation`, because status only advances under a real deviation.
 */
export function VerdictControl({
  verdict,
  canQueueFix,
  queued,
  onSetVerdict,
  onQueueFix,
}: VerdictControlProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
        {PANE_VERDICT}
      </div>
      <div className="grid grid-cols-2 gap-1" role="group" aria-label={PANE_VERDICT}>
        {VERDICT_ORDER.map((value) => {
          const active = value === verdict
          const cap = CAPS[value]
          return (
            <button
              key={value}
              type="button"
              onClick={() => onSetVerdict(value)}
              aria-pressed={active}
              data-testid={`verdict-${value}`}
              className={`border-border focus-visible:outline-ring rounded-docked flex h-8 items-center justify-between gap-1 border px-2 text-[11px] tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                active ? 'bg-bg-hover text-text-primary' : 'text-text-secondary hover:bg-bg-hover'
              }`}
            >
              <span className="truncate">{VERDICT_LABELS[value]}</span>
              {cap && <Cap>{cap}</Cap>}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={onQueueFix}
        disabled={!canQueueFix}
        data-testid="queue-fix"
        className={`border-border focus-visible:outline-ring rounded-docked flex h-8 items-center justify-between gap-1 border px-2 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 ${
          canQueueFix
            ? 'text-text-primary hover:bg-bg-hover'
            : 'text-text-tertiary cursor-not-allowed'
        } ${queued ? 'bg-bg-hover' : ''}`}
      >
        <span>{QUEUE_FIX}</span>
        <Cap>{CAP_QUEUE_FIX}</Cap>
      </button>
    </div>
  )
}
