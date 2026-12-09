/**
 * The honest line about what this data is, in the product's own chrome.
 *
 * It used to be a 45px centred band in the marketing face, the widest and
 * loudest thing on a screen whose subject is a comparison and a list of
 * findings: it out-ranked the scan's own header while saying nothing about
 * this scan. The sentence is unchanged and still first in the reading order
 * (it is the disclosure, and it is a locked string). What changed is the
 * weight: one mono line at the page's own measure, sharing the left edge with
 * the scan header underneath it, so it reads as a status the product prints
 * rather than as a banner bolted above the product.
 */
export interface DemoBannerProps {
  /** Measure class of the route underneath, so the line shares its left edge. */
  measure?: string
}

export const DEMO_BANNER_TEXT =
  'This is a live demo on prepared data. Connect Figma to scan your own.'

export function DemoBanner({ measure = 'max-w-6xl' }: DemoBannerProps) {
  return (
    <div role="status" className="border-border/40 border-b">
      <p
        className={`text-muted-foreground mx-auto px-6 py-1.5 font-mono text-[12px] leading-5 ${measure}`}
      >
        {DEMO_BANNER_TEXT}
      </p>
    </div>
  )
}

export default DemoBanner
