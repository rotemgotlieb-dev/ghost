'use client'

/**
 * THE POSITION RULE, the screen's signature.
 *
 * Every count on this screen is stated as a position in a total, set in
 * tabular mono, with a rule beneath it whose filled length is that count's
 * share of the total. The rule is not decoration: its width IS the number
 * above it, so it moves when the data moves.
 *
 * Four surfaces run through this one component (workspace header, facet rows,
 * group headers, detail pane counter) and one token set drives all four:
 * `--sig-count-face`, `--sig-rule-w`, `--sig-rule-ink`, `--sig-track-ink`.
 */

interface PositionCountProps {
  count: number
  total: number
  /** Pad the count to the width of the total so a stepping counter never reflows. */
  pad?: boolean
  /** Full ink on the count, for the one counter the page leads with. */
  lead?: boolean
  className?: string
}

function padded(count: number, total: number): string {
  return String(count).padStart(String(total).length, '0')
}

/**
 * A nonzero count never draws as nothing. `3 / 247` on a 56px track is 0.68px
 * of ink, which is indistinguishable from an empty rule and from an
 * antialiasing artifact, so the four facets a triager cares most about were
 * the ones whose rules read as zero (typography M3, layout M3).
 *
 * The floor is ONE rule-width, and it applies only to a count that is really
 * above zero: an empty track still means zero, and a tick means small. Because
 * the floor can only ever raise a sub-pixel fill up to 1px, the rule's stated
 * contract, `filledWidth / trackWidth == count / total` within 1px, still
 * holds on every surface.
 */
function fillWidth(count: number, share: number): string {
  if (count <= 0) return '0%'
  return `max(1px, ${share * 100}%)`
}

export function PositionCount({ count, total, pad, lead, className }: PositionCountProps) {
  const share = total === 0 ? 0 : count / total

  return (
    <span className={`flex flex-col gap-1 ${className ?? ''}`}>
      <span
        data-testid="sig-count"
        className={`leading-none whitespace-nowrap tabular-nums ${
          lead ? 'text-text-primary text-[15px] font-semibold' : 'text-text-secondary text-[12px]'
        }`}
        style={{ fontFamily: 'var(--sig-count-face)' }}
      >
        {pad ? padded(count, total) : count} / {total}
      </span>
      <span
        data-testid="sig-track"
        data-count={count}
        data-total={total}
        className="block w-full bg-[var(--sig-track-ink)]"
        style={{ height: 'var(--sig-rule-w)' }}
      >
        <span
          data-testid="sig-fill"
          className="block h-full"
          style={{
            width: fillWidth(count, share),
            // Drawn as a border rather than a fill so the rule survives
            // `forced-colors: active`, where backgrounds are dropped and
            // borders are not. Same token drives the thickness either way.
            borderTop: 'var(--sig-rule-w) solid var(--sig-rule-ink)',
          }}
        />
      </span>
    </span>
  )
}
