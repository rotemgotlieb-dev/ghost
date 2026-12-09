import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useRef } from 'react'
import { useSliderAutoplay } from '@/lib/hooks/use-slider-autoplay'

let ioCallback: ((entries: Array<{ isIntersecting: boolean }>) => void) | null = null

beforeEach(() => {
  ioCallback = null
  vi.useFakeTimers()
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(function MockIO(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
      ioCallback = cb
      return {
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      }
    }),
  )
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    media: '',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia
})

function setup() {
  const onTick = vi.fn()
  const { result } = renderHook(() => {
    const ref = useRef<HTMLDivElement>(null)
    // Attach a real div so ref.current is not null
    if (!ref.current) {
      ;(ref as { current: HTMLDivElement | null }).current = document.createElement('div')
    }
    useSliderAutoplay(ref, { onTick, intervalMs: 1000 })
    return { ref }
  })
  return { onTick, result }
}

describe('useSliderAutoplay', () => {
  it('does not tick before entering the viewport', () => {
    const { onTick } = setup()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onTick).not.toHaveBeenCalled()
  })

  it('ticks on interval after intersection', () => {
    const { onTick } = setup()
    act(() => {
      ioCallback?.([{ isIntersecting: true }])
    })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onTick).toHaveBeenCalledTimes(1)
  })

  it('stops on first pointerdown', () => {
    const { onTick } = setup()
    act(() => {
      ioCallback?.([{ isIntersecting: true }])
    })
    act(() => {
      window.dispatchEvent(new Event('pointerdown'))
      vi.advanceTimersByTime(3000)
    })
    expect(onTick).not.toHaveBeenCalled()
  })

  it('skips autoplay entirely when prefers-reduced-motion is set', () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      media: '',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }) as unknown as typeof window.matchMedia
    const { onTick } = setup()
    act(() => {
      ioCallback?.([{ isIntersecting: true }])
      vi.advanceTimersByTime(5000)
    })
    expect(onTick).not.toHaveBeenCalled()
  })
})
