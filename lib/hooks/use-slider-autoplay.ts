'use client'
import { useEffect, useRef, type RefObject } from 'react'

type Options = {
  onTick: () => void
  intervalMs?: number
}

export function useSliderAutoplay<T extends Element>(
  ref: RefObject<T | null>,
  { onTick, intervalMs = 2400 }: Options,
): void {
  const stoppedRef = useRef(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    let timer: ReturnType<typeof setInterval> | null = null

    const stop = () => {
      stoppedRef.current = true
      if (timer) {
        clearInterval(timer)
        timer = null
      }
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }

    const start = () => {
      if (stoppedRef.current || timer) return
      timer = setInterval(onTick, intervalMs)
      window.addEventListener('pointerdown', stop, { once: true })
      window.addEventListener('touchstart', stop, { once: true })
      window.addEventListener('keydown', stop, { once: true })
    }

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) start()
      }
    })
    io.observe(node)

    return () => {
      io.disconnect()
      if (timer) clearInterval(timer)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [ref, onTick, intervalMs])
}
