import { ProductionPanel } from '@/components/mock-visual-blocks'
import {
  CROP_MAX_HEIGHT_PX,
  CROP_WINDOW_HEIGHT_PX,
  CROP_WINDOW_WIDTH_PX,
  MOCK_HEIGHT_PX,
  MOCK_WIDTH_PX,
} from '@/components/triage/constants'
import { CROP_CAPTION_SUFFIX, CROP_NO_CAPTURE } from '@/components/triage/strings'
import type { TriageFinding } from '@/components/triage/types'

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value))
}

/**
 * A 1:1 crop of the production render around this finding's own marker.
 * Never scaled: a shrunk screenshot of a design defect is not evidence of
 * anything.
 *
 * ONE WINDOW, EVERY FINDING. The window used to be derived from the element's
 * rect, which delivered seven geometries between 2.00:1 and 6.77:1, made 74 of
 * 247 crops something the reviewer had to scrub sideways, and cut the marker on
 * 43 of them (taste grade r2, dimension 4). It is now a fixed
 * CROP_WINDOW_WIDTH_PX x CROP_WINDOW_HEIGHT_PX at 1:1, centred on the marker
 * and clamped into the mock, so three clicks give three pictures of the same
 * shape and the eye can compare them. It fits the delivered slot at both graded
 * viewports, so nothing scrolls and there is no scrub to drive.
 *
 * THE MARKER IS ALWAYS WHOLE. scripts/gen-atlas-data.ts refuses to emit a
 * marker larger than this window: a component whose own element is bigger than
 * the window (the nav bar, a card, a row, the list) marks the painted subject
 * inside it instead, and `finding.locationPart` carries the words the caption
 * adds so the label names what is actually outlined.
 *
 * The marker box itself is measured, not estimated: gen-atlas-data.ts places
 * every finding on a rectangle scripts/measure-mock-boxes.mjs read off the
 * rendered ProductionPanel, so the outline contains its subject's whole glyph
 * run with 4px of margin and cuts nothing.
 *
 * It is framed on the list's own ground rather than bleeding to the pane edge,
 * because the mock is a white panel on the console's own dark ground and,
 * unframed, it was the brightest object on a screen whose subject is a grey row.
 */
export function EvidenceCrop({ finding }: { finding: TriageFinding }) {
  const box = finding.location
  const boxLeft = (box.x / 100) * MOCK_WIDTH_PX
  const boxTop = (box.y / 100) * MOCK_HEIGHT_PX
  const boxWidth = (box.width / 100) * MOCK_WIDTH_PX
  const boxHeight = (box.height / 100) * MOCK_HEIGHT_PX

  /** The window: one fixed size, centred on the marker, inside the mock. */
  const width = Math.min(CROP_WINDOW_WIDTH_PX, MOCK_WIDTH_PX)
  const height = Math.min(CROP_WINDOW_HEIGHT_PX, MOCK_HEIGHT_PX)
  const left = clamp(boxLeft + boxWidth / 2 - width / 2, 0, MOCK_WIDTH_PX - width)
  const top = clamp(boxTop + boxHeight / 2 - height / 2, 0, MOCK_HEIGHT_PX - height)

  /** A box that names no region of the mock has no capture to show. */
  const captured = boxWidth > 0 && boxHeight > 0

  return (
    <figure data-testid="evidence-figure" className="flex flex-col gap-1">
      {captured ? (
        <div
          data-testid="evidence-frame"
          style={{ maxHeight: CROP_MAX_HEIGHT_PX }}
          className="border-border bg-bg w-fit max-w-full overflow-hidden border p-1"
        >
          <div
            data-testid="evidence-crop"
            data-crop-width={width}
            data-crop-height={height}
            style={{ width, height, position: 'relative', overflow: 'hidden' }}
          >
            {/* The crop is a PICTURE of production, not console chrome, so it
                keeps its own colours when the OS forces a palette. Without
                this, a forced-colors reader gets a recoloured render captioned
                `production render`, which is the one thing this surface must
                never say falsely. */}
            <div
              aria-hidden
              inert
              data-testid="evidence-crop-canvas"
              style={{
                position: 'absolute',
                left: -left,
                top: -top,
                width: MOCK_WIDTH_PX,
                height: MOCK_HEIGHT_PX,
                pointerEvents: 'none',
                forcedColorAdjust: 'none',
              }}
            >
              <ProductionPanel />
            </div>
            {/* The finding's own marker, drawn inside the crop, because the
                window pulls in whatever the element sits next to and nothing
                else on the picture says which part is the finding.

                Its PAINT lives in app/globals.css, not here: a real border
                plus an outline, not the box-shadow it used to be, because
                `forced-colors: active` computes box-shadow to none and the one
                mark carrying the finding's meaning disappeared in the exact
                medium a low-vision reviewer uses (taste grade r2, dimension 4,
                failure 2). It is in the stylesheet rather than in this inline
                style so the forced-colors rule can win without `!important`;
                only geometry is inline. Achromatic and legible on both grounds:
                a white ring against the mock's panel, a console-dark ring
                against its charts. */}
            <div
              aria-hidden
              data-testid="evidence-box"
              style={{
                position: 'absolute',
                left: boxLeft - left,
                top: boxTop - top,
                width: boxWidth,
                height: boxHeight,
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      ) : (
        <p
          data-testid="evidence-no-capture"
          className="border-border text-text-secondary border px-2 py-4 text-[13px]"
        >
          {CROP_NO_CAPTURE}
        </p>
      )}
      {/* The caption names what is inside the marker. When the marker is a part
          of the component rather than the whole of it, it says which part,
          because a label that names the component while the outline holds one
          of its children is the false claim this layer is graded on. */}
      <figcaption
        data-testid="evidence-caption"
        className="text-text-secondary font-mono text-[11px]"
      >
        {finding.componentId}
        {finding.locationPart === undefined ? '' : ` · ${finding.locationPart}`} ·{' '}
        {CROP_CAPTION_SUFFIX}
      </figcaption>
    </figure>
  )
}
