import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useAuditLog } from '@/lib/audit/use-audit-log'
import { writeAuditRow } from '@/lib/audit/write-audit-row'
import { AuditLog } from '@/components/scan/AuditLog'

describe('audit-log', () => {
  beforeEach(() => {
    useAuditLog.getState().clear()
  })

  it('starts with no entries (empty state)', () => {
    render(<AuditLog />)
    expect(screen.getByTestId('audit-log')).toBeInTheDocument()
    expect(screen.queryByTestId('audit-row-latest')).not.toBeInTheDocument()
  })

  it('writes an entry via writeAuditRow + renders audit-row-latest', () => {
    render(<AuditLog />)
    act(() => {
      writeAuditRow({ action: 'copy_snippet', payload: { component: 'Button' } })
    })
    expect(screen.getByTestId('audit-row-latest')).toHaveTextContent(/copy_snippet/)
  })

  it('renders multiple entries and marks only the last as latest', () => {
    render(<AuditLog />)
    act(() => {
      writeAuditRow({ action: 'first' })
      writeAuditRow({ action: 'second' })
      writeAuditRow({ action: 'third' })
    })
    const latest = screen.getByTestId('audit-row-latest')
    expect(latest).toHaveTextContent(/third/)
  })
})
