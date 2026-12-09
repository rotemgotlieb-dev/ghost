'use client'

import type { DeviationSeverity } from '@/components/deviation-panel'
import { SEVERITY_LETTER, SEVERITY_STEPS } from '@/components/triage/derive'

/**
 * The one bespoke component on this screen.
 *
 * A rank a person acts on cannot be carried by colour alone: a colour chip
 * says nothing in `forced-colors: active`, in print with backgrounds off, or
 * to a red-deficient reader, which is a failure the stock badge and icon set
 * do structurally. So severity is drawn as a four step meter, filled to its
 * rank, with the tier letter beside it. The hue is the only hue on the screen
 * and it is redundant with both the fill count and the letter.
 */

const STEP_WIDTH = 2
const STEP_GAP = 1
const STEP_COUNT = 4
const METER_HEIGHT = 10
const SHORTEST_STEP = 4
const STEP_RISE = 2
const METER_WIDTH = STEP_COUNT * STEP_WIDTH + (STEP_COUNT - 1) * STEP_GAP

const RAMP: Record<DeviationSeverity, string> = {
  critical: 'var(--color-sev-critical)',
  high: 'var(--color-sev-high)',
  medium: 'var(--color-sev-medium)',
  low: 'var(--color-sev-low)',
}

export function SeverityMeter({ severity }: { severity: DeviationSeverity }) {
  const filled = SEVERITY_STEPS[severity]
  const steps = Array.from({ length: STEP_COUNT }, (_, index) => index)

  return (
    <span
      role="img"
      aria-label={severity}
      className="flex items-center gap-1"
      data-testid="severity-meter"
      data-severity={severity}
    >
      <svg
        width={METER_WIDTH}
        height={METER_HEIGHT}
        viewBox={`0 0 ${METER_WIDTH} ${METER_HEIGHT}`}
        aria-hidden
        focusable="false"
        style={{ color: RAMP[severity] }}
      >
        {steps.map((index) => {
          const height = SHORTEST_STEP + index * STEP_RISE
          const on = index < filled
          return (
            <rect
              key={index}
              x={index * (STEP_WIDTH + STEP_GAP)}
              y={METER_HEIGHT - height}
              width={STEP_WIDTH}
              height={height}
              fill={on ? 'currentColor' : 'none'}
              stroke={on ? 'none' : 'currentColor'}
              strokeWidth={0.5}
              opacity={on ? 1 : 0.45}
            />
          )
        })}
      </svg>
      <span aria-hidden className="text-text-secondary font-mono text-[11px] leading-none">
        {SEVERITY_LETTER[severity]}
      </span>
    </span>
  )
}
