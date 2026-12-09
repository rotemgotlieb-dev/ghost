import { describe, it, expect } from 'vitest'
import { SEVERITY_ORDER, severityChipClass } from '@/components/severity'

/**
 * The defect this locks down: on 2026-09-07 a reviewer measured the two most
 * important labels on /demo as the two least legible on it. CRITICAL read
 * 4.32:1 and HIGH 3.95:1 against a 4.5:1 floor, because each chip painted its
 * own hue over a 10 to 15 percent wash of that same hue.
 *
 * The ratios are computed here from the class strings the component ships, so a
 * later edit to the ladder cannot quietly drop back under the floor.
 */

const CARD = '#111114' // --card, the findings list container
const ROW_HOVER = '#252527' // bg-muted/40 composited over --card

function channels(color: string): [number, number, number, number] {
  const rgba = color.match(/rgba?\(([^)]+)\)/)
  if (rgba?.[1]) {
    const parts = rgba[1].split(',').map((p) => Number(p.trim()))
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
  }
  const hex = color.replace('#', '')
  const at = (i: number) => parseInt(hex.slice(i, i + 2), 16)
  return [at(0), at(2), at(4), 1]
}

function composite(color: string, ground: string): string {
  const [r, g, b, a] = channels(color)
  const [gr, gg, gb] = channels(ground)
  const mix = (f: number, back: number) => Math.round(a * f + (1 - a) * back)
  return `#${[mix(r, gr), mix(g, gg), mix(b, gb)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex)
  const lin = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05)
}

/** Pulls the ink and the fill back out of the Tailwind arbitrary-value classes. */
function readChip(classes: string): { ink: string; fill: string | null } {
  const ink = classes.match(/text-\[([^\]]+)\]/)?.[1]
  const fill = classes.match(/bg-\[([^\]]+)\]/)?.[1] ?? null
  if (!ink) throw new Error(`no ink in "${classes}"`)
  return { ink, fill }
}

describe('severity chip contrast', () => {
  for (const ground of [CARD, ROW_HOVER]) {
    for (const severity of SEVERITY_ORDER) {
      it(`${severity} clears 4.5:1 on ${ground}`, () => {
        const { ink, fill } = readChip(severityChipClass[severity])
        const behind = fill ? composite(fill, ground) : ground
        expect(ratio(composite(ink, behind), behind)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})
