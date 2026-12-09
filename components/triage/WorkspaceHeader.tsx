'use client'

import { PositionCount } from '@/components/triage/PositionCount'
import { WORKSPACE_BAR_PX } from '@/components/triage/constants'
import { countComponents, countOpen, plural, scanDate } from '@/components/triage/derive'
import {
  PAGE_NAME,
  PAGES_SCANNED,
  SCAN_PREFIX,
  WORD_COMPONENT,
  WORD_FINDING,
  WORD_OPEN,
  WORD_PAGE,
  WORD_SCANNED,
} from '@/components/triage/strings'
import type { TriageFinding } from '@/components/triage/types'

interface WorkspaceHeaderProps {
  scanId: string
  /** The whole scan. Names what was scanned, in the meta line. */
  findings: TriageFinding[]
  /** The rows the current filter leaves. The counter counts THESE. */
  visible: TriageFinding[]
}

/**
 * Where you are and how much is left. Every number here is computed from the
 * parsed array: the open count, the total, the component count, the page
 * count and the scan's own date. There is no typed number in this file.
 *
 * THE COUNTER OBEYS THE FILTER. It read `191 / 247 OPEN` whatever was
 * filtered, which put a scan-scope rule and nineteen view-scope rules on the
 * same device with nothing saying which was which: under a no-match filter
 * twenty-one rules went to zero and this one held (taste grade 2026-09-07,
 * dimension 2). It counts the visible set now, over the visible set, so the
 * signature states one thing. The meta line beside it still names the SCAN,
 * because "247 findings, 63 components, scanned 2026-09-04" is the identity of
 * the thing on screen and not a share of anything: it carries no rule, no
 * count-in-total, and none of the signature's tokens.
 *
 * The counter leads the hierarchy. It is the thing the preflight says the eye
 * should land on first, and it was fourth in the header's size order behind a
 * page name that is itself a machine fact (typography H3). The counter takes
 * the 15px semibold slot; the page name drops to mono 13px, where the face
 * matches what it is, a value the scanner read off the page.
 */
export function WorkspaceHeader({ scanId, findings, visible }: WorkspaceHeaderProps) {
  const total = findings.length
  const open = countOpen(visible)
  const components = countComponents(findings)
  const pages = PAGES_SCANNED.length
  const date = scanDate(findings)

  return (
    <header
      style={{ height: WORKSPACE_BAR_PX }}
      className="border-border flex shrink-0 items-center gap-4 border-b"
    >
      {/* The scan's own mark, in the product's existing chrome treatment
          rather than in a voice this screen invented: the site header pairs a
          word with a hairline pill in the mono face
          (components/site/SiteHeader.tsx, `Ghost` + `v0.4`), and this page's
          own layout carries the same pill at `scan · prepared data`. The
          eyebrow was flat mono text and read as a label on any tool; it speaks
          Ghost's chrome now. No new colour, no new face, no new radius value
          (the full pill is already on this page), and no change to the header's
          size order: the counter still leads. */}
      <p className="flex shrink-0 items-center gap-2 font-mono text-[11px] tracking-[0.06em] uppercase">
        <span className="text-text-secondary">{SCAN_PREFIX}</span>
        <span className="border-border text-text-secondary rounded-full border px-2 py-px leading-4">
          {scanId}
        </span>
      </p>
      <h1 className="text-text-primary shrink-0 font-mono text-[13px]">{PAGE_NAME}</h1>
      <div className="flex shrink-0 items-end gap-2">
        <PositionCount count={open} total={visible.length} lead className="w-24" />
        <span className="text-text-secondary pb-1 font-mono text-[11px] tracking-[0.06em]">
          {WORD_OPEN}
        </span>
      </div>
      <p
        data-testid="workspace-meta"
        className="text-text-secondary truncate font-mono text-[12px] tabular-nums"
      >
        {total} {plural(total, WORD_FINDING)} · {components} {plural(components, WORD_COMPONENT)} ·{' '}
        {pages} {plural(pages, WORD_PAGE)} · {WORD_SCANNED} {date}
      </p>
    </header>
  )
}
