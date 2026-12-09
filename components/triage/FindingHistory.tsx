'use client'

import { isoDate } from '@/components/triage/derive'
import { ACTOR_ROTEM, PANE_HISTORY } from '@/components/triage/strings'
import { REASON_LABELS, type HistoryEntry } from '@/components/triage/types'

/**
 * The record, per finding, inside the pane. The face is the whole tell about
 * who acted: the scanner's lines are mono, a person's lines are Inter, and the
 * reason rides on the decision line rather than hiding behind a hover, because
 * the claim of the screen is that the justification is part of the record.
 *
 * Dates carry no clock time. A scanner's unit of time is a scan, and printing
 * invented minutes would be fabricating precision the data does not have.
 */
export function FindingHistory({ history }: { history: HistoryEntry[] }) {
  return (
    <section className="flex flex-col gap-2" data-testid="finding-history">
      <div className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
        {PANE_HISTORY}
      </div>
      <ol className="flex flex-col gap-1">
        {history.map((line, index) => (
          <li
            key={`${line.at}-${index}`}
            className={
              line.actor === 'scanner'
                ? 'text-text-secondary font-mono text-[12px] tabular-nums'
                : 'text-text-secondary text-[13px] leading-5'
            }
          >
            {line.actor === 'scanner' ? (
              <>
                <span className="text-text-tertiary">{isoDate(line.at)}</span> · {line.action}
              </>
            ) : (
              <>
                {ACTOR_ROTEM} ·{' '}
                <span className="text-text-tertiary font-mono text-[12px] tabular-nums">
                  {isoDate(line.at)}
                </span>{' '}
                · {line.action}
                {line.reason ? `, ${REASON_LABELS[line.reason]}` : ''}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
