import Link from 'next/link'

import { ATLAS_SCAN_ID, MERIDIAN_SCAN_ID } from '@/components/triage/constants'
import {
  EMPTY_SCAN_BODY,
  EMPTY_SCAN_GLOSS_ATLAS,
  EMPTY_SCAN_GLOSS_MERIDIAN,
  EMPTY_SCAN_HEADING,
} from '@/components/triage/strings'

/**
 * An id that names no scan. Before this build the route fabricated a scan for
 * any id and rendered Meridian's numbers under it, which is the one thing a
 * screen about honest counts cannot do. It carries no count of its own, so it
 * stays true if a third scan is ever added.
 */
export function UnknownScan() {
  return (
    <div data-testid="unknown-scan" className="flex flex-col gap-2">
      <p className="text-text-primary text-[15px] font-semibold">{EMPTY_SCAN_HEADING}</p>
      <p className="text-text-secondary text-[13px]">{EMPTY_SCAN_BODY}</p>
      <ul className="flex flex-col gap-1">
        <li className="flex items-baseline gap-2">
          <Link
            href={`/scan/${ATLAS_SCAN_ID}`}
            className="text-text-primary focus-visible:outline-ring font-mono text-[13px] underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {ATLAS_SCAN_ID}
          </Link>
          <span className="text-text-secondary text-[13px]">{EMPTY_SCAN_GLOSS_ATLAS}</span>
        </li>
        <li className="flex items-baseline gap-2">
          <Link
            href={`/scan/${MERIDIAN_SCAN_ID}`}
            className="text-text-primary focus-visible:outline-ring font-mono text-[13px] underline decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {MERIDIAN_SCAN_ID}
          </Link>
          <span className="text-text-secondary text-[13px]">{EMPTY_SCAN_GLOSS_MERIDIAN}</span>
        </li>
      </ul>
    </div>
  )
}
