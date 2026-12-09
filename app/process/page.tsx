import type { Metadata } from 'next'
import { SiteFooter } from '@/components/site/SiteFooter'

export const metadata: Metadata = {
  title: 'Process',
  description: 'How Ghost is being built · the seams are visible.',
}

export default function ProcessPage() {
  return (
    <>
      <main id="main" className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          /process · live build log
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          I am building Ghost in the open.
        </h1>
        <article className="text-muted-foreground mt-10 flex flex-col gap-6 text-base leading-relaxed">
          <p>
            I write process notes here as I build. First person, present tense, no past-tense
            polish. When something is rough I leave it rough so you see the seam.
          </p>
          <section id="read-figma">
            <h2 className="text-foreground text-xl font-semibold">Reading the Figma library</h2>
            <p className="mt-2">
              Ghost pulls variables and component definitions through the Figma REST API. That is
              the canonical side of the diff.
            </p>
          </section>
          <section id="read-dom">
            <h2 className="text-foreground text-xl font-semibold">Reading the live DOM</h2>
            <p className="mt-2">
              A headless browser walks the production page and captures computed styles per element.
              That is the reality side.
            </p>
          </section>
          <section id="diff">
            <h2 className="text-foreground text-xl font-semibold">Emitting the deviation set</h2>
            <p className="mt-2">
              The two sides join at the token level. Every property where the live value parted from
              the spec becomes one entry in the deviation set.
            </p>
          </section>
          <section id="step-1-close">
            <h2 className="text-foreground text-xl font-semibold">Closing Step 1</h2>
            <p className="mt-2">
              Step 1 closed today, June 10. What shipped: seven routes plus a status API, the
              meridian-001 scan report, 49 unit tests and 19 E2E tests, CI that holds Lighthouse at
              0.95 on every route, and an eight-gate pre-deploy script that runs in 33 seconds. The
              deploy itself was not clean. Every route returned 404 at first, two causes stacked:
              deployment protection was on by default, and Vercel had autodetected the framework
              preset as Other, so a passing build had nothing serving its routes. Then deploys sat
              blocked over a git author email, my old university address, that did not match the
              account. The dashboard offered a paid upgrade · the actual fix was one line of free
              git config.
            </p>
            <p className="mt-2">
              The demo runs on curated data today. The scan you see is the real diff format over a
              fixed snapshot, not a live crawl. Static-first was a choice: it let me prove the
              report, the reading experience, and the deviation model before paying the complexity
              tax of OAuth, rate limits, and headless browser fleets. I would rather show an honest
              fixture than a fragile live wire.
            </p>
            <p className="mt-2">
              Step 2 makes the wire live: scanning real Figma libraries through the REST API, with
              bring-your-own OAuth · tokens scoped read-only, encrypted at rest, revocable from
              Figma at any time. The static demo stays up as the reference case, the output the live
              scanner has to match.
            </p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  )
}
