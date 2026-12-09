'use client'

import Link from 'next/link'

import { ATLAS_SCAN_ID } from '@/components/triage/constants'
import { PositionCount } from '@/components/triage/PositionCount'
import { PAGE_NAME, SCAN_PREFIX, WORD_OPEN } from '@/components/triage/strings'

/**
 * ONE HEADER ACROSS BOTH SCAN ROUTES.
 *
 * `/scan/atlas-042` opened with a 44px product bar (scan chip, page name, open
 * counter, scan meta) and `/scan/meridian-001` opened with a 95px marketing
 * title block: a 40px display name over a sentence, above a second heading
 * that named the comparison again. Walked back to back the two routes read as
 * two products, and on the report the title block spent a ninth of a 900px
 * viewport before the first finding.
 *
 * This is the triage route's header language at the triage route's sizes: the
 * name is mono 13px because it is a value the scanner read off the page, the
 * counter leads at 15px semibold because it is the number a person acts on,
 * and the scan's own mark is the chrome pill the site header already wears.
 * The page name is imported rather than retyped, so the two routes cannot
 * disagree about what was scanned.
 */

/**
 * What the scan walked, past the deviation count. Both numbers are fixture
 * facts that no array on this route carries, so they are stated here once; the
 * count is composed from the data, never typed. The sentence is a locked
 * string (CLAUDE.md), so it renders byte for byte as it did in the title block.
 */
const TOKENS_READ = 18
const NODES_WALKED = 312

export interface ScanReportHeaderProps {
  scanId: string
  /** Findings still open after this session's decisions. */
  openCount: number
  /** Everything the scan detected. Never moves. */
  total: number
}

export function ScanReportHeader({ scanId, openCount, total }: ScanReportHeaderProps) {
  return (
    <header className="border-border/60 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2 border-b pb-2.5">
      <p className="border-border/60 text-muted-foreground shrink-0 rounded-full border px-2.5 py-px font-mono text-[11px] leading-5 tracking-[0.06em] uppercase">
        {SCAN_PREFIX} · {scanId}
      </p>
      <h1 className="text-foreground shrink-0 font-mono text-[13px] font-normal">{PAGE_NAME}</h1>
      {/* Detected is a fact of the scan and never moves. Open is a fact of this
          session's triage, and both a fix and an acceptance take one off it. */}
      <span data-testid="open-count" className="flex shrink-0 items-end gap-2">
        <PositionCount count={openCount} total={total} lead className="w-12" />
        <span className="text-muted-foreground pb-1 font-mono text-[11px] tracking-[0.06em]">
          {WORD_OPEN}
        </span>
      </span>
      <p className="text-muted-foreground min-w-0 truncate font-mono text-[12px] tabular-nums">
        {total} deviations detected. {TOKENS_READ} tokens read. {NODES_WALKED} nodes walked.
      </p>
      {/* The next step of the flow, inside the product: from one scan report to
          the full scan at volume. A report is where a person reads one finding;
          the triage workspace is where they work all of them. It is a link, not
          a tab the presenter has to find. */}
      {scanId !== ATLAS_SCAN_ID ? (
        <Link
          href={`/scan/${ATLAS_SCAN_ID}`}
          data-testid="next-scan-link"
          className="text-foreground hover:text-foreground/80 ml-auto shrink-0 font-mono text-[12px] underline decoration-dotted underline-offset-4 motion-safe:transition-colors"
        >
          Full scan, 247 findings →
        </Link>
      ) : null}
    </header>
  )
}

export default ScanReportHeader
