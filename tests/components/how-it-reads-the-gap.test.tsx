import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HowItReadsTheGap } from '@/components/marketing/HowItReadsTheGap'

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

describe('HowItReadsTheGap', () => {
  it('renders three steps in order', () => {
    render(<HowItReadsTheGap />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent(/Figma library/i)
    expect(items[1]).toHaveTextContent(/live DOM/i)
    expect(items[2]).toHaveTextContent(/deviation set/i)
  })

  it('each step exposes a deep link into /process', () => {
    render(<HowItReadsTheGap />)
    expect(screen.getByRole('link', { name: /Figma library/i })).toHaveAttribute(
      'href',
      '/process#read-figma',
    )
    expect(screen.getByRole('link', { name: /live DOM/i })).toHaveAttribute(
      'href',
      '/process#read-dom',
    )
    expect(screen.getByRole('link', { name: /deviation set/i })).toHaveAttribute(
      'href',
      '/process#diff',
    )
  })

  it("section has a heading 'How it reads the gap'", () => {
    render(<HowItReadsTheGap />)
    expect(screen.getByRole('heading', { name: /How it reads the gap/i })).toBeInTheDocument()
  })
})
