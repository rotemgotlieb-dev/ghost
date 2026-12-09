'use client'

import { motion, useReducedMotion } from 'motion/react'

interface HealthRingProps {
  score: number
  size?: number
  strokeWidth?: number
  showLabel?: boolean
}

function scoreColor(score: number): string {
  if (score >= 90) return 'var(--color-success)'
  if (score >= 75) return 'var(--color-drift)'
  return 'var(--color-breaking)'
}

export function HealthRing({
  score,
  size = 120,
  strokeWidth = 8,
  showLabel = true,
}: HealthRingProps) {
  const reduced = useReducedMotion()
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={scoreColor(score)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduced ? offset : circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center font-mono">
          <span className="text-foreground font-bold" style={{ fontSize: size * 0.22 }}>
            {score}%
          </span>
        </div>
      )}
    </div>
  )
}
