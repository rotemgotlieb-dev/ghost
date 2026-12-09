import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SiteFooter } from '@/components/site/SiteFooter'

describe('SiteFooter', () => {
  it('renders the hire signal verbatim', () => {
    render(<SiteFooter />)
    // The hire signal text spans inline elements (mailto wrapping the email).
    // Match the full sentence by searching for both halves.
    expect(screen.getByText(/Built solo\. Hire signal:/)).toBeInTheDocument()
    expect(screen.getByText('rotem.gotlieb@gmail.com')).toBeInTheDocument()
  })

  it('exposes a mailto link for the hire signal email', () => {
    render(<SiteFooter />)
    const link = screen.getByRole('link', { name: /rotem\.gotlieb@gmail\.com/i })
    expect(link).toHaveAttribute('href', 'mailto:rotem.gotlieb@gmail.com')
  })

  it('links to /process and /changelog', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('link', { name: /^process$/i })).toHaveAttribute('href', '/process')
    expect(screen.getByRole('link', { name: /^changelog$/i })).toHaveAttribute('href', '/changelog')
  })

  it('renders as a contentinfo landmark', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })
})
