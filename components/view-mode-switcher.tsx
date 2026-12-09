'use client'

import { motion } from 'motion/react'
import clsx from 'clsx'

export type ViewMode = 'slider' | 'side-by-side' | 'overlay' | 'timeline'

interface ViewModeSwitcherProps {
  value: ViewMode
  onChange: (mode: ViewMode) => void
}

const modes: { value: ViewMode; label: string }[] = [
  { value: 'slider', label: 'Slider' },
  { value: 'side-by-side', label: 'Side by Side' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'timeline', label: 'Timeline' },
]

export function ViewModeSwitcher({ value, onChange }: ViewModeSwitcherProps) {
  return (
    <div className="bg-bg-hover inline-flex gap-0.5 rounded-[var(--radius-md)] p-[3px]">
      {modes.map((m) => {
        const isActive = value === m.value
        return (
          <button
            key={m.value}
            type="button"
            onClick={() => onChange(m.value)}
            aria-pressed={isActive}
            className={clsx(
              'relative z-[1] cursor-pointer rounded-[var(--radius-sm)] border-none bg-transparent px-3.5 py-1.5 text-[13px]',
              'motion-safe:transition-colors motion-safe:duration-[var(--duration-micro)] motion-safe:ease-[var(--ease-out)]',
              'focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2',
              isActive ? 'text-text-primary font-semibold' : 'text-text-secondary font-normal',
            )}
          >
            {isActive && (
              <motion.div
                layoutId="view-mode-bg"
                className="bg-bg-card absolute inset-0 -z-[1] rounded-[var(--radius-sm)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
              />
            )}
            {m.label}
          </button>
        )
      })}
    </div>
  )
}

export default ViewModeSwitcher
