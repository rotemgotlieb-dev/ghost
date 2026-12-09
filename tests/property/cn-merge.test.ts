import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { cnMerge } from '@/lib/cn-merge'

describe('cnMerge', () => {
  it('never contains empty segments', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(fc.string(), fc.constant(false), fc.constant(null), fc.constant(undefined)),
        ),
        (parts) => {
          const result = cnMerge(...parts)
          if (result === '') return true
          const segments = result.split(' ')
          return segments.every((s) => s.length > 0)
        },
      ),
    )
    expect(true).toBe(true)
  })
})
