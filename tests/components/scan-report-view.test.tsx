import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ScanReportView } from '@/components/scan-report/ScanReportView'
import { useAuditLog } from '@/lib/audit/use-audit-log'

function modeContainer(container: HTMLElement): HTMLElement | null {
  return container.querySelector('[data-mode]')
}

/**
 * Opens a row and waits for the detail to be showing THAT finding.
 *
 * The panel swaps under `AnimatePresence mode="wait"`, so a report that opens
 * on a finding has an outgoing panel to clear before the incoming one mounts.
 * A synchronous click plus a synchronous assertion reads the outgoing panel.
 */
async function openRow(testId: string, componentId: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByTestId(testId))
  await waitFor(() => {
    expect(screen.getByTestId('deviation-panel')).toHaveTextContent(componentId)
  })
  return screen.getByTestId('deviation-panel')
}

describe('ScanReportView', () => {
  beforeEach(() => {
    useAuditLog.getState().clear()
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: false,
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })

  it('starts in slider mode and switches data-mode on mode click', () => {
    const { container } = render(<ScanReportView scanId="meridian-001" />)
    expect(modeContainer(container)).toHaveAttribute('data-mode', 'slider')
    fireEvent.click(screen.getByRole('button', { name: 'Side by Side' }))
    expect(modeContainer(container)).toHaveAttribute('data-mode', 'side-by-side')
    fireEvent.click(screen.getByRole('button', { name: 'Timeline' }))
    expect(modeContainer(container)).toHaveAttribute('data-mode', 'timeline')
  })

  it('side-by-side renders both labeled panels', () => {
    render(<ScanReportView scanId="meridian-001" />)
    fireEvent.click(screen.getByRole('button', { name: 'Side by Side' }))
    expect(screen.getByText('Design system')).toBeInTheDocument()
    expect(screen.getByText('Production')).toBeInTheDocument()
    // One transactions card per panel
    expect(screen.getAllByText('Recent Transactions')).toHaveLength(2)
  })

  it('shows the overlay opacity input only in overlay mode', () => {
    render(<ScanReportView scanId="meridian-001" />)
    expect(screen.queryByLabelText('Production opacity')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Overlay' }))
    expect(screen.getByLabelText('Production opacity')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Slider' }))
    expect(screen.queryByLabelText('Production opacity')).not.toBeInTheDocument()
  })

  it('keeps the comparison-slider testid present in every mode', () => {
    render(<ScanReportView scanId="meridian-001" />)
    for (const name of ['Side by Side', 'Overlay', 'Timeline', 'Slider']) {
      fireEvent.click(screen.getByRole('button', { name }))
      expect(screen.getByTestId('comparison-slider')).toBeInTheDocument()
    }
  })

  it('opens on the highest ranked finding rather than on an empty rail', () => {
    const { container } = render(<ScanReportView scanId="meridian-001" />)
    // The report used to load with nothing selected, so a screen share opened
    // on seven rows and no subject.
    expect(screen.getByTestId('deviation-panel')).toHaveTextContent('Button/Primary')
    expect(screen.queryByTestId('severity-breakdown')).not.toBeInTheDocument()
    // The row the list ranks first is the row that is open.
    const first = container.querySelector('[data-testid^="deviation-row-"]')
    expect(first).toHaveAttribute('data-testid', 'deviation-row-dev-button-color')
    expect(first).toHaveAttribute('data-severity', 'critical')
  })

  it('reaches the severity breakdown by closing the detail, and reopens on a row', () => {
    render(<ScanReportView scanId="meridian-001" />)
    fireEvent.click(screen.getByRole('button', { name: 'Close panel' }))
    // The rail used to hold a dashed box with nothing ranked in it.
    const rail = screen.getByTestId('severity-breakdown')
    for (const label of ['critical', 'high', 'medium', 'low']) {
      expect(rail).toHaveTextContent(label)
    }
    expect(screen.queryByTestId('deviation-panel')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('deviation-row-dev-nav-height'))
    expect(screen.queryByTestId('severity-breakdown')).not.toBeInTheDocument()
    expect(screen.getByTestId('deviation-panel')).toHaveTextContent('NavBar')
  })

  it('marks the row fixed and logs activity after the fix flow completes', async () => {
    render(<ScanReportView scanId="meridian-001" diagnosingMs={40} />)
    fireEvent.click(screen.getByTestId('deviation-row-dev-button-color'))
    fireEvent.click(screen.getByRole('button', { name: /fix/i }))
    expect(
      await screen.findByTestId('row-state-dev-button-color', {}, { timeout: 2000 }),
    ).toHaveTextContent('Patched')
    expect(screen.getByTestId('deviation-row-dev-button-color')).toHaveAttribute(
      'data-fixed',
      'true',
    )
    expect(screen.getByText('Decision log')).toBeInTheDocument()
    expect(
      screen.getByText('Button/Primary · background updated · #7C3AED → #4F46E5'),
    ).toBeInTheDocument()
    const actions = useAuditLog.getState().entries.map((e) => e.action)
    expect(actions).toContain('fix.applied')
  })

  it('names a marker once per axis, with no stutter', () => {
    render(<ScanReportView scanId="meridian-001" />)
    // It read "breaking deviation: Breaking: Button background color".
    expect(
      screen.getByRole('button', {
        name: 'breaking deviation, critical severity: Button background color',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /deviation: Breaking:/ })).not.toBeInTheDocument()
  })

  it('orders the list by severity at load and reorders when Type is picked', () => {
    const { container } = render(<ScanReportView scanId="meridian-001" />)
    const order = () =>
      Array.from(container.querySelectorAll('[data-testid^="deviation-row-"]')).map(
        (el) => el.getAttribute('data-severity') ?? '',
      )
    // Severity is the default, so no rank ever sits below a lower one.
    expect(order()).toEqual(['critical', 'high', 'medium', 'medium', 'medium', 'low', 'low'])
    expect(screen.getByTestId('sort-severity')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('sort-type'))
    // Type order is breaking, drift, undocumented, and severity breaks its ties.
    expect(
      Array.from(container.querySelectorAll('[data-testid^="deviation-row-"]')).map((el) =>
        el.getAttribute('data-type'),
      ),
    ).toEqual(['breaking', 'breaking', 'drift', 'drift', 'drift', 'drift', 'undocumented'])
  })

  it('records Mark as Intentional on the row, in the log and in the open count', async () => {
    render(<ScanReportView scanId="meridian-001" />)
    expect(screen.getByTestId('open-count')).toHaveTextContent('7 / 7')

    await openRow('deviation-row-dev-statcard-tint', 'StatCard')
    fireEvent.click(screen.getByRole('button', { name: /Mark as Intentional/ }))

    expect(screen.getByTestId('row-state-dev-statcard-tint')).toHaveTextContent('Accepted')
    expect(screen.getByTestId('open-count')).toHaveTextContent('6 / 7')
    expect(screen.getByText('Decision log')).toBeInTheDocument()
    expect(screen.getByText(/accepted as intentional/)).toBeInTheDocument()
    expect(useAuditLog.getState().entries.map((e) => e.action)).toContain(
      'deviation.marked-intentional',
    )

    // Toggling it back returns the finding to the open set and clears the line.
    fireEvent.click(screen.getByRole('button', { name: /Marked Intentional/ }))
    expect(screen.getByTestId('open-count')).toHaveTextContent('7 / 7')
    expect(screen.queryByText(/accepted as intentional/)).not.toBeInTheDocument()
  })

  it('filters the list when a type pill is toggled', () => {
    render(<ScanReportView scanId="meridian-001" />)
    fireEvent.click(screen.getByRole('button', { name: /Breaking 2/ }))
    expect(screen.getByTestId('deviation-row-dev-button-color')).toBeInTheDocument()
    expect(screen.queryByTestId('deviation-row-dev-nav-height')).not.toBeInTheDocument()
    // Toggle off restores the full list
    fireEvent.click(screen.getByRole('button', { name: /Breaking 2/ }))
    expect(screen.getByTestId('deviation-row-dev-nav-height')).toBeInTheDocument()
  })
})
