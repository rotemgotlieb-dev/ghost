export type TabTitleState = 'idle' | 'scanning' | 'complete' | 'failed'
export type TabTitleContext = { deviations?: number }

const BASE = 'Ghost'

export function setTabTitleState(state: TabTitleState, context: TabTitleContext = {}): void {
  if (typeof document === 'undefined') return
  switch (state) {
    case 'scanning':
      document.title = `Scanning… · ${BASE}`
      return
    case 'complete': {
      const n = context.deviations ?? 0
      const word = n === 1 ? 'deviation' : 'deviations'
      document.title = `Scan complete · ${n} ${word} · ${BASE}`
      return
    }
    case 'failed':
      document.title = `Scan did not complete · ${BASE}`
      return
    case 'idle':
    default:
      document.title = BASE
  }
}

export function resetTabTitle(): void {
  setTabTitleState('idle')
}
