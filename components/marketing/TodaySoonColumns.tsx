const TODAY = [
  {
    title: 'intra-Figma drift detection',
    body: 'Variables, styles, and component definitions audited against each other.',
  },
  {
    title: 'token-level deviations',
    body: 'Diffs land on the token, not the pixel. Spacing, color, radius, weight.',
  },
  {
    title: 'AI fix suggestions',
    body: 'Each deviation arrives with a one-line patch ready to paste into the design or the styles.',
  },
]

const SOON = [
  {
    title: 'production-side capture',
    body: 'Headless browser walks the live product, joins back into the same deviation set.',
  },
  {
    title: 'PR-grade exports',
    body: 'Hand a deviation list to engineering as a checkable list, not a screenshot.',
  },
  {
    title: 'scheduled scans',
    body: 'Cron-driven runs on the surfaces that drift the fastest.',
  },
]

export function TodaySoonColumns() {
  return (
    <section className="border-border/40 bg-background border-b">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <header className="mb-12 flex flex-col gap-3">
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            what ships · what is queued
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Today and soon</h2>
        </header>
        <div className="grid gap-10 md:grid-cols-2">
          <section aria-label="Today" className="flex flex-col gap-4">
            <p className="text-foreground font-mono text-xs tracking-widest uppercase">today</p>
            <ul className="flex flex-col gap-4">
              {TODAY.map((item) => (
                <li key={item.title} className="border-border/40 bg-card rounded-md border p-5">
                  <p className="text-foreground font-mono text-sm">{item.title}</p>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Soon" className="flex flex-col gap-4">
            <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
              soon
            </p>
            <ul className="flex flex-col gap-4">
              {SOON.map((item) => (
                <li
                  key={item.title}
                  className="border-border/50 bg-background rounded-md border border-dashed p-5"
                >
                  <p className="text-muted-foreground font-mono text-sm">{item.title}</p>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  )
}
