import Link from 'next/link'

import { DemoBanner } from '@/components/product/DemoBanner'
import { DemoNav } from '@/components/product/DemoNav'

export default function DemoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-background min-h-screen">
      <header className="border-border/40 bg-background/80 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="group flex items-center gap-3">
            <span className="text-foreground text-[15px] font-semibold tracking-tight">Ghost</span>
            <span className="text-muted-foreground group-hover:text-foreground font-mono text-[13px] underline decoration-dotted underline-offset-4 motion-safe:transition-colors">
              ← Back to site
            </span>
          </Link>
          <span className="border-border/60 text-muted-foreground rounded-full border px-2.5 py-1 font-mono text-xs">
            demo · prepared data
          </span>
        </div>
      </header>
      <DemoBanner />
      <DemoNav />
      <main id="main" className="px-6 py-10">
        {children}
      </main>
    </div>
  )
}
