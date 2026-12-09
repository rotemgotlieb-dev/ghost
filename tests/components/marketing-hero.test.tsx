import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MarketingHero } from '@/components/marketing/MarketingHero'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock('@/components/comparison-slider', () => ({
  ComparisonSlider: () => <div data-testid="comparison-slider-mock" />,
}))

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(function MockIO() {
      return {
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      }
    }),
  )
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    media: '',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia
})

describe('MarketingHero', () => {
  it('renders the locked eyebrow', () => {
    render(<MarketingHero />)
    expect(screen.getByText('Design-system reality scanner · v0.4')).toBeInTheDocument()
  })

  it('renders the locked H1', () => {
    render(<MarketingHero />)
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Ghost watches your design system in production\. You pick the canon\. Ghost measures the drift\. You decide what matters\./,
      }),
    ).toBeInTheDocument()
  })

  it('renders the below-slider line verbatim', () => {
    render(<MarketingHero />)
    expect(
      screen.getByText('Scanning your Figma file against your shipped product.'),
    ).toBeInTheDocument()
  })

  it('exposes primary CTA to /demo and secondary CTA to /connect', () => {
    render(<MarketingHero />)
    expect(screen.getByRole('link', { name: /^See the demo$/ })).toHaveAttribute(
      'href',
      '/scan/meridian-001',
    )
    expect(screen.getByRole('link', { name: /^Connect your Figma$/ })).toHaveAttribute(
      'href',
      '/connect',
    )
  })

  it('renders a clickable slider link to /demo', () => {
    render(<MarketingHero />)
    expect(screen.getByRole('link', { name: /Open in demo/ })).toHaveAttribute(
      'href',
      '/scan/meridian-001',
    )
  })
})
