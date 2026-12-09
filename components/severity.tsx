import type { DeviationSeverity } from '@/components/deviation-panel'

/**
 * ONE RULE, and it is the sentence a reader can apply to a screen they have
 * not seen: hue names the TYPE of a finding (breaking red, drift amber,
 * undocumented blue), and ink weight names its SEVERITY.
 *
 * Before this file, both axes rode the same palette: red meant breaking AND
 * critical, amber meant drift AND medium, and on the comparison the four drift
 * markers were pixel-identical while spanning MEDIUM, MEDIUM, LOW, LOW. So
 * severity gives up hue here and takes two carriers of its own: a neutral
 * four-step chip in the list, and a pip count inside the marker on the hero.
 */

/** Highest first. This is the list's default order and the rail's row order. */
export const SEVERITY_ORDER: readonly DeviationSeverity[] = [
  'critical',
  'high',
  'medium',
  'low',
] as const

/** 0 for critical through 3 for low, for sorting. */
export function severityRank(severity: DeviationSeverity): number {
  const index = SEVERITY_ORDER.indexOf(severity)
  return index === -1 ? SEVERITY_ORDER.length : index
}

/**
 * The severity ladder, measured over --card #111114 and re-measured over the
 * row hover ground. Ratios in the commit that introduced it: critical 17.31:1,
 * high 10.41:1, medium 10.60:1, low 7.35:1, against a 4.5:1 floor. Radius is
 * --radius-docked, not the pill the type chips wear, so shape separates the two
 * axes before ink does.
 */
export const severityChipClass: Record<DeviationSeverity, string> = {
  critical: 'bg-[#F5F5F7] text-[#111114]',
  high: 'bg-[rgba(245,245,247,0.18)] text-[#F5F5F7]',
  medium: 'bg-[rgba(245,245,247,0.08)] text-[#D4D4D8]',
  low: 'bg-transparent text-[#A1A1AA]',
}

/** The marker's rank, out of the four the ramp has. */
export const severityRankOfFour: Record<DeviationSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
}

/** Border weight steps with rank, a redundant cue for the same fact. */
export const severityBorderPx: Record<DeviationSeverity, number> = {
  critical: 3,
  high: 2.5,
  medium: 2,
  low: 1.5,
}

/**
 * The second mark on a comparison marker: a rank rule along the marker's own
 * bottom edge, filled to its rank out of four. Same device as the rail, which
 * is the same device the triage workspace already owns.
 *
 * IT HANGS BELOW THE MARKER, AT A FIXED WIDTH, ANCHORED RIGHT, and each of
 * those three words is a defect this build paid for and remeasured:
 *
 * - A corner chip of four pips painted over the very value the marker points
 *   at, on the two smallest markers ($8,200 and View All, 22px tall at 1280).
 *   A mark that occludes its own evidence is worse than no mark.
 * - A rule inside the bottom edge still clipped the descenders of View All.
 * - A rule spanning the marker's own width, filled left to right, was invisible
 *   on the two widest markers: at the slider's default 50 percent the
 *   production layer is clipped from the left, and a left-anchored fill on a
 *   marker starting at 3 or 35 percent falls inside the clip. Fixed width and
 *   right anchored, it reads the same on a 22px marker and a full-width one.
 */
const RULE_TRACK_PX = 32

export function SeverityRule({ severity }: { severity: DeviationSeverity }) {
  const share = (severityRankOfFour[severity] / SEVERITY_ORDER.length) * 100
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute right-0 -bottom-[6px] z-20 block h-[4px] rounded-[1px]"
      style={{
        width: RULE_TRACK_PX,
        background: 'rgba(255, 255, 255, 0.9)',
        boxShadow: '0 0 0 1px rgba(17, 17, 20, 0.2)',
      }}
    >
      <span className="block h-full" style={{ width: `${share}%`, background: '#111114' }} />
    </span>
  )
}

/**
 * THE MARKER'S ACCESSIBLE NAME.
 *
 * It read `breaking deviation: Breaking: Button background color`, because the
 * label already carried the type as a prefix and the caller prefixed it again.
 * A screen-reader user heard the word twice and the severity not at all. This
 * strips the prefix the label carries and states the two axes once each, in
 * the order the screen ranks them.
 */
export function markerAccessibleName(marker: {
  label: string
  type: string
  severity?: DeviationSeverity
}): string {
  const parts = marker.label.split(':')
  const detail = (parts.length > 1 ? parts.slice(1).join(':') : marker.label).trim()
  const rank = marker.severity ? `, ${marker.severity} severity` : ''
  return `${marker.type} deviation${rank}: ${detail}`
}
