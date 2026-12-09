import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer role="contentinfo" className="border-border/40 bg-background border-t">
      <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
        <p className="font-mono">
          Built solo. Hire signal:{' '}
          <a
            href="mailto:rotem.gotlieb@gmail.com"
            className="text-foreground underline decoration-dotted underline-offset-4"
          >
            rotem.gotlieb@gmail.com
          </a>
        </p>
        <nav aria-label="Footer">
          <ul className="flex gap-6 font-mono">
            <li>
              <Link href="/process" className="hover:text-foreground motion-safe:transition-colors">
                process
              </Link>
            </li>
            <li>
              <Link
                href="/changelog"
                className="hover:text-foreground motion-safe:transition-colors"
              >
                changelog
              </Link>
            </li>
            <li>
              <Link href="/status" className="hover:text-foreground motion-safe:transition-colors">
                status
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
