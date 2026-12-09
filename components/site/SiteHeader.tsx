import Link from 'next/link'

export function SiteHeader() {
  return (
    <header
      role="banner"
      className="border-border/40 bg-background/80 sticky top-0 z-40 border-b backdrop-blur"
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2.5">
            <Link
              href="/"
              className="text-foreground text-[15px] font-semibold tracking-tight hover:opacity-75 motion-safe:transition-opacity"
            >
              Ghost
            </Link>
            <span className="border-border/60 text-muted-foreground rounded-full border px-1.5 py-px font-mono text-[11px] leading-4">
              v0.4
            </span>
          </span>
          <nav aria-label="Primary" className="hidden items-center gap-5 sm:flex">
            <Link
              href="/process"
              className="text-muted-foreground hover:text-foreground font-mono text-[13px] motion-safe:transition-colors"
            >
              Process
            </Link>
            <Link
              href="/changelog"
              className="text-muted-foreground hover:text-foreground font-mono text-[13px] motion-safe:transition-colors"
            >
              Changelog
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle theme"
            className="text-muted-foreground hover:text-foreground rounded-md p-2 motion-safe:transition-colors"
          >
            <span aria-hidden className="block h-4 w-4 rounded-full border border-current" />
          </button>
          <Link
            href="/scan/meridian-001"
            className="bg-foreground text-background rounded-md px-4 py-2 font-mono text-sm hover:opacity-90 motion-safe:transition-opacity"
          >
            Live demo
          </Link>
        </div>
      </div>
    </header>
  )
}
