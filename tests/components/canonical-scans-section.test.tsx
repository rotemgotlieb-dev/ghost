import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CanonicalScansSection } from '@/components/marketing/CanonicalScansSection'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

describe('CanonicalScansSection', () => {
  it('renders exactly one canonical scan card in step 1', () => {
    render(<CanonicalScansSection />)
    const cards = screen.getAllByRole('link', { name: /Meridian/i })
    expect(cards).toHaveLength(1)
  })

  it('links the Meridian card to /scan/meridian-001', () => {
    render(<CanonicalScansSection />)
    expect(screen.getByRole('link', { name: /Meridian/i })).toHaveAttribute(
      'href',
      '/scan/meridian-001',
    )
  })

  it('shows the deviation count on the card', () => {
    render(<CanonicalScansSection />)
    expect(screen.getByText(/7 deviations/i)).toBeInTheDocument()
  })
})
