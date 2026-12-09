'use client'
import Link from 'next/link'
import { useCallback, useRef } from 'react'
import { ComparisonSlider } from '@/components/comparison-slider'
import { DesignSpecPanel, ProductionPanel } from '@/components/mock-visual-blocks'
import { useSliderAutoplay } from '@/lib/hooks/use-slider-autoplay'

// Autoplay control will be wired later when ComparisonSlider exposes a controlled position API.
const AUTOPLAY_STOPS = [22, 48, 72, 50]

export function MarketingHero() {
  const sliderRef = useRef<HTMLDivElement>(null)
  const stepRef = useRef(0)

  const tick = useCallback(() => {
    stepRef.current = (stepRef.current + 1) % AUTOPLAY_STOPS.length
  }, [])

  useSliderAutoplay(sliderRef, { onTick: tick, intervalMs: 2400 })

  return (
    <section className="border-border/40 bg-background border-b">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pt-20 pb-24 md:grid-cols-[1.05fr_1fr] md:items-center">
        <div className="flex flex-col gap-6">
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            Design-system reality scanner · v0.4
          </p>
          <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-balance md:text-5xl">
            Ghost watches your design system in production. You pick the canon. Ghost measures the
            drift. You decide what matters.
          </h1>
          <p className="text-muted-foreground max-w-xl text-base leading-relaxed">
            Scanning your Figma file against your shipped product.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/scan/meridian-001"
              className="group bg-foreground text-background rounded-md px-6 py-3.5 font-mono text-base hover:opacity-90 motion-safe:transition-opacity"
            >
              See the demo
              <span
                aria-hidden
                className="ml-2 inline-block motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
            <Link
              href="/connect"
              className="border-border text-foreground hover:border-foreground rounded-md border px-6 py-3.5 font-mono text-base motion-safe:transition-colors"
            >
              Connect your Figma
            </Link>
          </div>
          <p className="text-muted-foreground -mt-1 font-mono text-xs">
            7 deviations detected · 18 tokens read · 312 nodes walked
          </p>
        </div>
        <div
          ref={sliderRef}
          className="group ring-border/60 hover:ring-foreground/40 relative rounded-lg ring-1 motion-safe:transition"
        >
          <ComparisonSlider figmaPanel={<DesignSpecPanel />} implPanel={<ProductionPanel />} />
          {/* Overlay link keeps the whole preview clickable without nesting the
              slider's interactive content inside an anchor (invalid HTML). */}
          <Link
            href="/scan/meridian-001"
            aria-label="Open in demo"
            className="absolute inset-0 z-10 cursor-pointer rounded-lg"
          />
          <span
            aria-hidden
            className="bg-background/90 text-muted-foreground pointer-events-none absolute top-3 right-3 z-10 rounded-md px-2 py-1 font-mono text-xs opacity-0 group-hover:opacity-100 motion-safe:transition-opacity"
          >
            Open in demo →
          </span>
        </div>
      </div>
    </section>
  )
}
