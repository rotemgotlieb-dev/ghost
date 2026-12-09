import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ViewModeSwitcher } from '@/components/view-mode-switcher'

describe('ViewModeSwitcher', () => {
  it('calls onChange with the clicked mode and marks it active', () => {
    const onChange = vi.fn()
    render(<ViewModeSwitcher value="overlay" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /side by side/i }))
    expect(onChange).toHaveBeenCalledWith('side-by-side')
  })

  it('marks the active button with aria-pressed=true and inactive buttons with aria-pressed=false', () => {
    const onChange = vi.fn()
    render(<ViewModeSwitcher value="overlay" onChange={onChange} />)
    expect(screen.getByRole('button', { name: /overlay/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /side by side/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: /slider/i })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /timeline/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
