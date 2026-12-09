import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ComparisonSlider } from '@/components/comparison-slider'

describe('ComparisonSlider', () => {
  it('renders with role=slider and aria-valuenow', () => {
    render(<ComparisonSlider figmaSrc="/a.png" implSrc="/b.png" />)
    const handle = screen.getByRole('slider')
    expect(handle).toBeInTheDocument()
    expect(handle).toHaveAttribute('aria-valuemin', '0')
    expect(handle).toHaveAttribute('aria-valuemax', '100')
  })

  it('has data-testid and data-position attributes on the root', () => {
    const { container } = render(<ComparisonSlider figmaSrc="/a.png" implSrc="/b.png" />)
    const root = container.querySelector('[data-testid="comparison-slider"]')
    expect(root).toBeInTheDocument()
    expect(root).toHaveAttribute('data-position')
  })

  it('decreases position on ArrowLeft keyboard', () => {
    render(<ComparisonSlider figmaSrc="/a.png" implSrc="/b.png" />)
    const handle = screen.getByRole('slider')
    handle.focus()
    const before = Number(handle.getAttribute('aria-valuenow'))
    fireEvent.keyDown(handle, { key: 'ArrowLeft' })
    const after = Number(handle.getAttribute('aria-valuenow'))
    expect(after).toBeLessThan(before)
  })

  it('decreases by 10 on Shift+ArrowLeft', () => {
    render(<ComparisonSlider figmaSrc="/a.png" implSrc="/b.png" />)
    const handle = screen.getByRole('slider')
    handle.focus()
    const before = Number(handle.getAttribute('aria-valuenow'))
    fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true })
    const after = Number(handle.getAttribute('aria-valuenow'))
    expect(before - after).toBe(10)
  })

  it('renders img elements in src mode', () => {
    const { container } = render(<ComparisonSlider figmaSrc="/a.png" implSrc="/b.png" />)
    expect(container.querySelectorAll('img').length).toBe(2)
  })

  describe('node panel mode', () => {
    it('renders the provided figma and impl panels', () => {
      render(
        <ComparisonSlider
          figmaPanel={<div data-testid="figma-panel">spec content</div>}
          implPanel={<div data-testid="impl-panel">prod content</div>}
        />,
      )
      expect(screen.getByTestId('figma-panel')).toBeInTheDocument()
      expect(screen.getByTestId('impl-panel')).toBeInTheDocument()
    })

    it('renders no img element when both panels are provided', () => {
      const { container } = render(
        <ComparisonSlider figmaPanel={<div>spec</div>} implPanel={<div>prod</div>} />,
      )
      expect(container.querySelector('img')).toBeNull()
    })

    it('keeps slider semantics intact in panel mode', () => {
      const { container } = render(
        <ComparisonSlider figmaPanel={<div>spec</div>} implPanel={<div>prod</div>} />,
      )
      const root = container.querySelector('[data-testid="comparison-slider"]')
      expect(root).toBeInTheDocument()
      expect(root).toHaveAttribute('data-position')
      const handle = screen.getByRole('slider')
      expect(handle).toHaveAttribute('aria-valuemin', '0')
      expect(handle).toHaveAttribute('aria-valuemax', '100')
      const before = Number(handle.getAttribute('aria-valuenow'))
      fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true })
      expect(Number(handle.getAttribute('aria-valuenow'))).toBe(before + 10)
    })

    it('allows mixing a src side with a panel side', () => {
      const { container } = render(
        <ComparisonSlider figmaSrc="/a.png" implPanel={<div data-testid="impl-panel">prod</div>} />,
      )
      expect(screen.getByTestId('impl-panel')).toBeInTheDocument()
      expect(container.querySelectorAll('img').length).toBe(1)
    })
  })
})
