import { describe, it, expect, vi, afterEach } from 'vitest'

describe('env', () => {
  afterEach(() => {
    vi.resetModules()
  })

  it('throws when required vars are missing', async () => {
    const orig = { ...process.env }
    delete process.env.AUTH_SECRET
    delete process.env.DATABASE_URL

    vi.resetModules()

    await expect(import('@/lib/env')).rejects.toThrow(/Invalid env/)

    process.env = orig
  })
})
