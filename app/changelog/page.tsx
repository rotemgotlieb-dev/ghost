import type { Metadata } from 'next'
import { SiteFooter } from '@/components/site/SiteFooter'

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'Dated entries · one line each · designer-built signal.',
}

type Entry = { date: string; text: string; details?: string[] }

const ENTRIES: Entry[] = [
  // Newest at top.
  {
    date: '2026-06-10',
    text: 'v0.4 launch · Marketing home + demo live at ghost.rotemgotlieb.com',
    details: [
      'CI gate green · lint, typecheck, unit, build, e2e',
      'Lighthouse 3-run median >= 0.95, all 4 categories, all 7 routes',
      '8-gate pre-deploy script · full run in 33s',
      'production smoke · 19 E2E tests green against the live site',
    ],
  },
  {
    date: '2026-06-09',
    text: 'step 0 + step 1 ops baseline ready · ghost.rotemgotlieb.com is reachable',
  },
]

export default function ChangelogPage() {
  return (
    <>
      <main id="main" className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          /changelog · dated entries
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          What shipped, when.
        </h1>
        <ul className="mt-10 flex flex-col gap-3 font-mono text-sm">
          {ENTRIES.map((entry) => (
            <li
              key={entry.date}
              className="border-border/30 flex gap-4 border-b pb-3 last:border-b-0"
            >
              <time dateTime={entry.date} className="text-muted-foreground shrink-0">
                {entry.date}
              </time>
              <div className="text-foreground">
                {entry.text}
                {entry.details ? (
                  <ul className="text-muted-foreground mt-2 flex flex-col gap-1 text-xs">
                    {entry.details.map((detail) => (
                      <li key={detail}>· {detail}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
