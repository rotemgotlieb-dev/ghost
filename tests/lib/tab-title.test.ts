import { describe, it, expect, beforeEach } from 'vitest'
import { setTabTitleState, resetTabTitle } from '@/lib/tab-title'

beforeEach(() => {
  document.title = 'Ghost'
})

describe('setTabTitleState', () => {
  it('sets a scanning title', () => {
    setTabTitleState('scanning')
    expect(document.title).toBe('Scanning… · Ghost')
  })

  it('sets a complete title with deviation count', () => {
    setTabTitleState('complete', { deviations: 12 })
    expect(document.title).toBe('Scan complete · 12 deviations · Ghost')
  })

  it('singularizes the deviation count when one', () => {
    setTabTitleState('complete', { deviations: 1 })
    expect(document.title).toBe('Scan complete · 1 deviation · Ghost')
  })

  it("sets a 'did not complete' title for failed state (observational, not 'failed')", () => {
    setTabTitleState('failed')
    expect(document.title).toBe('Scan did not complete · Ghost')
  })

  it('resets to the bare title', () => {
    document.title = 'Scanning… · Ghost'
    resetTabTitle()
    expect(document.title).toBe('Ghost')
  })

  it('idle state produces just the wordmark', () => {
    setTabTitleState('idle')
    expect(document.title).toBe('Ghost')
  })
})
