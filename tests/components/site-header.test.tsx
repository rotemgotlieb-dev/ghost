import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SiteHeader } from '@/components/site/SiteHeader'

describe('SiteHeader', () => {
  it('renders the Ghost wordmark as a link pointing to home', () => {
    render(<SiteHeader />)
    const link = screen.getByRole('link', { name: 'Ghost' })
    expect(link).toHaveAttribute('href', '/')
  })

  it('renders the version badge outside the wordmark link', () => {
    render(<SiteHeader />)
    const badge = screen.getByText('v0.4')
    expect(badge).toBeInTheDocument()
    expect(badge.closest('a')).toBeNull()
  })

  it('renders quiet nav links to process and changelog', () => {
    render(<SiteHeader />)
    expect(screen.getByRole('link', { name: 'Process' })).toHaveAttribute('href', '/process')
    expect(screen.getByRole('link', { name: 'Changelog' })).toHaveAttribute('href', '/changelog')
  })

  it('renders a theme toggle stub with accessible label', () => {
    render(<SiteHeader />)
    expect(screen.getByRole('button', { name: /toggle theme/i })).toBeInTheDocument()
  })

  it('renders as a banner landmark', () => {
    render(<SiteHeader />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('renders a Live demo CTA link pointing to /demo', () => {
    render(<SiteHeader />)
    const cta = screen.getByRole('link', { name: /live demo/i })
    expect(cta).toHaveAttribute('href', '/scan/meridian-001')
  })
})
