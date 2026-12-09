import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MeasurementAnnotations } from '@/components/measurement-annotations'

describe('MeasurementAnnotations', () => {
  it('positions an annotation at the given x/y', () => {
    render(
      <MeasurementAnnotations
        width={400}
        height={300}
        annotations={[{ id: 'px', x: 100, y: 50, label: '12px' }]}
      />,
    )
    const node = screen.getByText('12px').closest('[data-annotation]')
    expect(node).toHaveStyle({ left: '100px', top: '50px' })
  })
})
