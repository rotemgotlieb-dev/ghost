'use client'

import Image from 'next/image'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'

export type Frame = {
  id: string
  label: string
  /** Image src, or a rendered node panel for live mini previews. */
  thumb: ReactNode | string
  /** Optional right-aligned annotation, e.g. a deviation count. */
  subLabel?: string
}

interface DriftTimelineProps {
  frames: Frame[]
}

export function DriftTimeline({ frames }: DriftTimelineProps) {
  return (
    <div>
      <ol className="m-0 flex list-none gap-4 overflow-x-auto p-0 pb-2">
        {frames.map((frame, i) => (
          <motion.li
            key={frame.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: i * 0.1,
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1] as const,
            }}
            className="w-[clamp(170px,calc(25%-12px),280px)] flex-shrink-0"
          >
            {/* Label header */}
            <div className="mb-2 flex items-center justify-between">
              <span className="text-text-secondary text-[12px] font-medium">{frame.label}</span>
              {frame.subLabel !== undefined && (
                <span className="text-muted-foreground font-mono text-[11px]">
                  {frame.subLabel}
                </span>
              )}
            </div>
            {/* Mini panel thumb */}
            <div
              className={`relative aspect-[16/10] overflow-hidden rounded-[var(--radius-md)] ${
                i === frames.length - 1
                  ? 'border-brand ring-brand/20 border-2 ring-2'
                  : 'border-border border'
              } bg-[#F9FAFB] shadow-[var(--shadow-default)]`}
            >
              {typeof frame.thumb === 'string' ? (
                <Image
                  src={frame.thumb}
                  alt={frame.label}
                  fill
                  sizes="280px"
                  className="object-cover"
                  draggable={false}
                />
              ) : (
                frame.thumb
              )}
            </div>
          </motion.li>
        ))}
      </ol>

      {/* Timeline bar */}
      <div className="mx-[12.5%] mt-4 flex items-center">
        <div className="bg-border relative h-0.5 flex-1">
          <div className="border-l-text-tertiary absolute top-1/2 right-0 -translate-y-1/2 border-y-[3px] border-l-[5px] border-y-transparent" />
        </div>
      </div>
      <div className="text-text-tertiary mt-1.5 text-center text-[11px] font-medium tracking-wider uppercase">
        drift accumulation
      </div>
    </div>
  )
}

export default DriftTimeline
