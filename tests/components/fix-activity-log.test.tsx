import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FixActivityLog } from '@/components/fix-activity-log'

describe('FixActivityLog', () => {
  it('toggles collapsed state when header is clicked', () => {
    render(
      <FixActivityLog entries={[{ id: '1', at: 1, text: 'patched padding', verb: 'Applied' }]} />,
    )
    const header = screen.getByRole('button', { name: /decision log/i })
    const region = screen.getByRole('region')
    expect(region).toBeVisible()
    expect(header).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(header)
    expect(header).toHaveAttribute('aria-expanded', 'false')
  })
})
