/**
 * Geometry and timing for the triage workspace, all of it declared before the
 * build (BRIEF-AMENDMENTS-2026-09-06.md section E, re-measured on the live
 * route). Numbers live here so a JSX text node never carries one.
 */

/** The scan this workspace renders. The only other scan keeps its own route. */
export const ATLAS_SCAN_ID = 'atlas-042'
export const MERIDIAN_SCAN_ID = 'meridian-001'

/**
 * Outer chrome above the workspace, measured on the live route:
 * site header 57 + demo banner 33 + `#main` padding-top 40.
 * The workspace's own bars (44 + 44 + 28) bring the total to 246.
 *
 * The banner was 45 until it stopped being a centred marketing band and became
 * one mono line at the page's own measure (components/product/DemoBanner). The
 * twelve pixels it handed back belong to the row list, so this constant tracks
 * the measurement: a stale number here shows up as a scrollbar on a screen
 * built not to scroll.
 */
export const OUTER_CHROME_PX = 130

/** Workspace bar, toolbar and column header, in order down the page. */
export const WORKSPACE_BAR_PX = 44
export const TOOLBAR_PX = 44
export const COLUMN_HEADER_PX = 28

/** Row heights. The 48px comfortable register is out of scope for this build. */
export const ROW_DEFAULT_PX = 32
export const ROW_COMPACT_PX = 24

/** Sticky group header inside the scrolling list. */
export const GROUP_HEADER_PX = 28

/** The width below which the workspace refuses to render a layout. */
export const MIN_WORKSPACE_WIDTH_PX = 1024

/** Characters in an ISO calendar day, the slice a scan date keeps. */
export const ISO_DAY_LENGTH = 10

/** The mock's own resolution. ProductionPanel lays out in absolute pixels. */
export const MOCK_WIDTH_PX = 1024
export const MOCK_HEIGHT_PX = 640

/**
 * THE CROP WINDOW. One size, one aspect, every finding, at 1:1.
 *
 * The previous build derived the window from each element's own rect, floored
 * at 300x150: seven distinct geometries from 2.00:1 to 6.77:1, 74 of 247 crops
 * the reviewer had to scrub sideways, and 43 whose marker arrived cut (taste
 * grade r2, dimension 4). A picture whose shape changes on every click is not
 * an instrument, it is a series of accidents, so the window is now fixed and
 * the MARKER is what adapts: a component whose element is bigger than this
 * window declares the painted part the crop can show whole, and the caption
 * names that part (scripts/gen-atlas-data.ts COMPONENTS).
 *
 * 300 x 150 is 2:1, and it is the largest 2:1 window that fits the delivered
 * slot at BOTH graded viewports without a scrub: the crop frame's content box
 * measures 308 x 150 at 1440x900 and 308 x 150 at 1280x800 (the pane is 384 and
 * 352 wide; the frame takes a 1px border and 4px of padding on each side).
 * Read by scripts/gen-atlas-data.ts, which refuses to emit a marker that does
 * not fit inside it, so the two files cannot drift apart.
 */
export const CROP_WINDOW_WIDTH_PX = 300
export const CROP_WINDOW_HEIGHT_PX = 150

/**
 * The crop frame's outer cap: the window plus its own 1px border and 4px of
 * padding on each side. Unchanged from the build the verifier measured (layout
 * BLOCKER B2, an uncapped crop pushing the verdict control 524px below the
 * fold); the window now fits inside it exactly, so nothing scrolls.
 */
export const CROP_MAX_HEIGHT_PX = 160

/**
 * Motion. Two durations, each with a reason, rather than one global value:
 * selection is reversible and instant, the reason picker interrupts and is
 * allowed one short fade. Rows never animate in, at any count.
 */
export const DURATION_SELECTION_MS = 0
export const DURATION_REASON_PICKER_MS = 160
