import Link from 'next/link'

import { ATLAS_SCAN_ID } from '@/components/triage/constants'
import { DemoBanner } from '@/components/product/DemoBanner'

export default async function ScanLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ id: string }> }>) {
  const { id } = await params
  /**
   * The triage workspace runs full bleed: a dense three column instrument
   * panel inside a 1152px column would spend a fifth of the row width on
   * nothing. Every other scan keeps the site's measure, so `/scan/meridian-001`
   * renders exactly as it did before this branch.
   */
  const measure = id === ATLAS_SCAN_ID ? '' : 'max-w-6xl'

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border/40 bg-background/80 border-b backdrop-blur">
        <div className={`mx-auto flex h-14 items-center justify-between px-6 ${measure}`}>
          <Link href="/" className="group flex items-center gap-3">
            <span className="text-foreground text-[15px] font-semibold tracking-tight">Ghost</span>
            <span className="text-muted-foreground group-hover:text-foreground font-mono text-[13px] underline decoration-dotted underline-offset-4 motion-safe:transition-colors">
              ← Back to site
            </span>
          </Link>
          <span className="border-border/60 text-muted-foreground rounded-full border px-2.5 py-1 font-mono text-xs">
            scan · prepared data
          </span>
        </div>
      </header>
      <DemoBanner measure={measure} />
      <main id="main" className="px-6 py-10">
        {children}
      </main>
    </div>
  )
}
