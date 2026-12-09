import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DeviationPanel } from '@/components/deviation-panel'

const sample = {
  id: 'd1',
  componentId: 'Button',
  type: 'drift' as const,
  severity: 'medium' as const,
  message: 'Padding mismatch',
  figmaToken: 'spacing/sm',
  implValue: '12px',
  expectedValue: '8px',
}

describe('DeviationPanel fix flow', () => {
  it('starts idle and exposes a Fix button', () => {
    render(<DeviationPanel deviation={sample} />)
    expect(screen.getByRole('button', { name: /fix/i })).toBeInTheDocument()
  })

  it('transitions idle → diagnosing → patched on click', async () => {
    render(<DeviationPanel deviation={sample} diagnosingMs={50} />)
    fireEvent.click(screen.getByRole('button', { name: /fix/i }))
    expect(await screen.findByText(/diagnosing/i)).toBeInTheDocument()
    expect(await screen.findByText(/patched/i, {}, { timeout: 3000 })).toBeInTheDocument()
  })
})
