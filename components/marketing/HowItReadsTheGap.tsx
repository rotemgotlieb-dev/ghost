import Link from 'next/link'

const STEPS = [
  {
    n: '01',
    title: 'Reads the Figma library',
    body: 'Pulls variables and component definitions through the Figma REST API. Builds the canonical token map.',
    href: '/process#read-figma',
    linkLabel: 'Figma library',
  },
  {
    n: '02',
    title: 'Reads the live DOM',
    body: 'Walks the production page via headless browser. Captures computed styles per element.',
    href: '/process#read-dom',
    linkLabel: 'live DOM',
  },
  {
    n: '03',
    title: 'Emits the deviation set',
    body: 'Joins both sides at the token level. Lists every property where the live value parted from the spec.',
    href: '/process#diff',
    linkLabel: 'deviation set',
  },
]

export function HowItReadsTheGap() {
  return (
    <section className="border-border/40 bg-background border-b">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <header className="mb-12 flex flex-col gap-3">
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            03 steps · one diff
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            How it reads the gap
          </h2>
        </header>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.n}
              className="border-border/40 bg-card flex flex-col gap-3 rounded-lg border p-6"
            >
              <span className="text-muted-foreground font-mono text-xs">{step.n}</span>
              <h3 className="text-lg font-medium tracking-tight">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
              <Link
                href={step.href}
                className="text-foreground mt-auto font-mono text-xs underline decoration-dotted underline-offset-4"
              >
                {step.linkLabel} →
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
