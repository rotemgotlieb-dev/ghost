import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { TodaySoonColumns } from '@/components/marketing/TodaySoonColumns'

describe('TodaySoonColumns', () => {
  it('renders a Today column with the three current capabilities', () => {
    render(<TodaySoonColumns />)
    const today = screen.getByRole('region', { name: /today/i })
    const items = within(today).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(within(today).getByText(/intra-Figma drift/i)).toBeInTheDocument()
    expect(within(today).getByText(/token-level deviations/i)).toBeInTheDocument()
    expect(within(today).getByText(/AI fix suggestions/i)).toBeInTheDocument()
  })

  it('renders a Soon column with the production-side capture promise', () => {
    render(<TodaySoonColumns />)
    const soon = screen.getByRole('region', { name: /soon/i })
    expect(within(soon).getByText(/headless browser/i)).toBeInTheDocument()
  })
})
