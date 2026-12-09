import Link from 'next/link'

export function CanonicalScansSection() {
  return (
    <section className="border-border/40 bg-background border-b">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <header className="mb-10 flex flex-col gap-3">
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            canonical scan · 01
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            One scan, all the way through
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
            Step 1 ships a single canonical run. The second scan and the connect-your-own card land
            in Step 4 when the Figma extraction layer is wired.
          </p>
        </header>
        <div className="mx-auto max-w-xl">
          <Link
            href="/scan/meridian-001"
            className="group border-border/60 bg-card hover:border-foreground/40 block rounded-lg border p-8 motion-safe:transition"
          >
            <div className="flex items-baseline justify-between">
              <p className="text-muted-foreground font-mono text-xs">meridian-001</p>
              <p className="text-muted-foreground font-mono text-xs">2026-06-09</p>
            </div>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight">
              Meridian · payments dashboard
            </h3>
            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
              Read 18 tokens, walked 312 nodes, joined at the token level.
            </p>
            <div className="mt-6 flex items-center justify-between font-mono text-xs">
              <span className="text-foreground">7 deviations</span>
              <span className="text-muted-foreground group-hover:text-foreground motion-safe:transition-colors">
                open scan →
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
