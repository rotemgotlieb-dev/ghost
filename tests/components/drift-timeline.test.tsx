import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DriftTimeline } from '@/components/drift-timeline'

const frames = [
  { id: 'a', label: 'Mon', thumb: '/a.png' },
  { id: 'b', label: 'Tue', thumb: '/b.png' },
  { id: 'c', label: 'Wed', thumb: '/c.png' },
  { id: 'd', label: 'Thu', thumb: '/d.png' },
]

describe('DriftTimeline', () => {
  it('renders one panel per frame', () => {
    render(<DriftTimeline frames={frames} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('renders node thumbs directly and shows sub-labels', () => {
    const nodeFrames = [
      {
        id: 'a',
        label: 'Mon',
        subLabel: '0 deviations',
        thumb: <div data-testid="mini-panel">mini</div>,
      },
      { id: 'b', label: 'Tue', thumb: '/b.png' },
    ]
    const { container } = render(<DriftTimeline frames={nodeFrames} />)
    expect(screen.getByTestId('mini-panel')).toBeInTheDocument()
    expect(screen.getByText('0 deviations')).toBeInTheDocument()
    // String thumbs still render as images
    expect(container.querySelectorAll('img')).toHaveLength(1)
  })
})
