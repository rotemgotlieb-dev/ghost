'use client'
import { useEffect } from 'react'
import Lenis from 'lenis'
import { useIsMarketingRoute } from './use-marketing-route'

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const isMarketing = useIsMarketingRoute()

  useEffect(() => {
    if (!isMarketing) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    // 0.7 keeps the glide subtle · 1.1 read as floaty lag on a page under two viewports tall.
    const lenis = new Lenis({ duration: 0.7, smoothWheel: true })
    let raf = 0
    const loop = (t: number) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [isMarketing])

  return <>{children}</>
}
