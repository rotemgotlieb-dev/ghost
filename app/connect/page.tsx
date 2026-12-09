import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/site/SiteFooter'

export const metadata: Metadata = {
  title: 'Connect',
  description: 'Connect Figma will be available in v0.5.',
}

export default function ConnectPage() {
  return (
    <>
      <main id="main" className="mx-auto max-w-2xl px-6 py-20">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          /connect · placeholder
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Connect Figma lands in v0.5.
        </h1>
        <p className="text-muted-foreground mt-6 text-base leading-relaxed">
          The Auth.js v5 Figma provider is wired up in Step 3 of the build. For now, take the live
          demo for a spin.
        </p>
        <div className="mt-8">
          <Link
            href="/demo"
            className="bg-foreground text-background rounded-md px-4 py-2.5 font-mono text-sm hover:opacity-90 motion-safe:transition-opacity"
          >
            Try the demo →
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
