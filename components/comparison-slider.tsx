'use client'

import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { DeviationSeverity } from '@/components/deviation-panel'
import { SeverityRule, markerAccessibleName, severityBorderPx } from '@/components/severity'

export interface DeviationMarker {
  id: string
  label: string
  type: 'breaking' | 'drift' | 'undocumented'
  /** Optional so the marketing hero, which draws no markers, is untouched. */
  severity?: DeviationSeverity
  location: { x: number; y: number; width: number; height: number }
}

/** Each side takes either an image src or a rendered node panel, never both.
 * NonNullable keeps an explicit `panel={undefined}` from type-checking into a blank slider. */
type FigmaSide =
  | { figmaSrc: string; figmaPanel?: never }
  | { figmaPanel: NonNullable<ReactNode>; figmaSrc?: never }

type ImplSide =
  | { implSrc: string; implPanel?: never }
  | { implPanel: NonNullable<ReactNode>; implSrc?: never }

interface ComparisonSliderBaseProps {
  figmaAlt?: string
  implAlt?: string
  deviationMarkers?: DeviationMarker[]
  onMarkerClick?: (id: string) => void
  activeMarkerId?: string | null
  isHero?: boolean
  fixedIds?: Set<string>
}

export type ComparisonSliderProps = ComparisonSliderBaseProps & FigmaSide & ImplSide

const markerColors = {
  breaking: { fill: 'rgba(239, 68, 68, 0.25)', border: '#EF4444' },
  drift: { fill: 'rgba(245, 158, 11, 0.20)', border: '#F59E0B' },
  undocumented: { fill: 'rgba(59, 130, 246, 0.20)', border: '#3B82F6' },
}

export function ComparisonSlider({
  figmaSrc,
  implSrc,
  figmaPanel,
  implPanel,
  figmaAlt = 'Design system specification',
  implAlt = 'Production reality',
  deviationMarkers = [],
  onMarkerClick,
  activeMarkerId,
  isHero = false,
  fixedIds,
}: ComparisonSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [sliderPosition, setSliderPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [hoveredMarkerId, setHoveredMarkerId] = useState<string | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)

  const updatePosition = useCallback((clientX: number) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const x = clientX - rect.left
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setSliderPosition(percent)
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault()
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      setIsDragging(true)
      setHasInteracted(true)
      updatePosition(e.clientX)
    },
    [updatePosition],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return
      e.preventDefault()
      updatePosition(e.clientX)
    },
    [isDragging, updatePosition],
  )

  const handlePointerUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    setHasInteracted(true)
    const step = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setSliderPosition((p) => Math.max(0, p - step))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setSliderPosition((p) => Math.min(100, p + step))
    }
  }, [])

  const positionRounded = Math.round(sliderPosition)

  return (
    <div
      ref={containerRef}
      data-testid="comparison-slider"
      data-position={positionRounded}
      role="group"
      aria-label={`${figmaAlt} compared with ${implAlt}`}
      className="relative w-full overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] select-none"
      style={{
        aspectRatio: isHero ? '16 / 9' : '16 / 10',
        cursor: isDragging ? 'col-resize' : 'default',
        touchAction: 'none',
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Design System Source (left / full background) */}
      <div className="absolute inset-0">
        {figmaPanel !== undefined ? (
          // Decorative preview: inert + aria-hidden keep the mock's buttons out of
          // the tab order and the accessibility tree; the group label above describes it.
          <div className="absolute inset-0 overflow-hidden" aria-hidden inert>
            {figmaPanel}
          </div>
        ) : figmaSrc !== undefined ? (
          <Image
            src={figmaSrc}
            alt={figmaAlt}
            fill
            priority={isHero}
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
            draggable={false}
          />
        ) : null}
      </div>

      {/* Production Reality (right, clipped) */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: `inset(0 0 0 ${sliderPosition}%)`,
          willChange: 'clip-path',
        }}
      >
        {implPanel !== undefined ? (
          <div className="absolute inset-0 overflow-hidden" aria-hidden inert>
            {implPanel}
          </div>
        ) : implSrc !== undefined ? (
          <Image
            src={implSrc}
            alt={implAlt}
            fill
            priority={isHero}
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
            draggable={false}
          />
        ) : null}

        {/* Deviation markers */}
        <AnimatePresence>
          {deviationMarkers.map((marker, i) => {
            const isFixed = fixedIds?.has(marker.id) ?? false
            const colors = isFixed
              ? { fill: 'rgba(16, 185, 129, 0.10)', border: '#10B981' }
              : markerColors[marker.type]
            const isActive = activeMarkerId === marker.id
            const isHovered = hoveredMarkerId === marker.id
            return (
              <motion.button
                key={marker.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  delay: i * 0.05,
                  duration: 0.2,
                  ease: [0.16, 1, 0.3, 1] as const,
                }}
                className="absolute z-10 cursor-pointer rounded-[var(--radius-sm)]"
                style={{
                  left: `${marker.location.x}%`,
                  top: `${marker.location.y}%`,
                  width: `${marker.location.width}%`,
                  height: `${marker.location.height}%`,
                  background: colors.fill,
                  border: `${marker.severity ? severityBorderPx[marker.severity] : 2.5}px solid ${colors.border}`,
                  outline: isActive ? `2px solid ${colors.border}` : 'none',
                  outlineOffset: '2px',
                  boxShadow: `0 0 0 3px ${colors.border}26`,
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  onMarkerClick?.(marker.id)
                }}
                onMouseEnter={() => setHoveredMarkerId(marker.id)}
                onMouseLeave={() => setHoveredMarkerId(null)}
                aria-label={markerAccessibleName(marker)}
              >
                {marker.severity && <SeverityRule severity={marker.severity} />}
                {/* Hover tooltip */}
                <AnimatePresence>
                  {isHovered && !isDragging && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="pointer-events-none absolute -top-8 left-0 z-30 whitespace-nowrap"
                      style={{
                        background: 'var(--bg-card)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '3px 8px',
                        fontSize: 11,
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                        borderLeft: `3px solid ${colors.border}`,
                      }}
                    >
                      {marker.label.split(':')[0]} deviation
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Labels */}
      <div className="bg-bg-card/90 text-text-secondary pointer-events-none absolute top-3 left-3 z-20 rounded-[var(--radius-sm)] px-2 py-1 text-[11px] font-semibold tracking-widest uppercase backdrop-blur-sm">
        Design System
      </div>
      <div className="bg-bg-card/90 text-text-secondary pointer-events-none absolute top-3 right-3 z-20 rounded-[var(--radius-sm)] px-2 py-1 text-[11px] font-semibold tracking-widest uppercase backdrop-blur-sm">
        Production
      </div>

      {/* Slider handle */}
      <div
        className="absolute top-0 bottom-0 z-30"
        style={{
          left: `${sliderPosition}%`,
          transform: 'translateX(-50%)',
          width: '40px',
          cursor: 'col-resize',
        }}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="slider"
        aria-label="Comparison slider"
        aria-valuenow={positionRounded}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* Vertical line */}
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2"
          style={{
            width: '2.5px',
            background: 'white',
            boxShadow: '0 0 8px rgba(0,0,0,0.3)',
          }}
        />

        {/* Grip pill with chevron indicators */}
        <div
          className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5"
          style={{
            width: '24px',
            height: '40px',
            borderRadius: '12px',
            background: 'white',
            boxShadow: isDragging
              ? '0 4px 16px rgba(0,0,0,0.3)'
              : '0 2px 8px rgba(0,0,0,0.2), 0 0 12px rgba(255,255,255,0.3)',
            transition: isDragging ? 'none' : 'box-shadow 200ms cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          <ChevronLeft size={8} color="#9CA3AF" style={{ opacity: 0.5 }} />
          <ChevronRight size={8} color="#9CA3AF" style={{ opacity: 0.5 }} />
        </div>

        {/* Ambient pulse glow, hero only, stops after first interaction */}
        {isHero && !hasInteracted && (
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '36px',
              height: '44px',
              borderRadius: '18px',
              boxShadow: '0 0 0 6px rgba(79, 70, 229, 0.08)',
              animation: 'heroPulse 3s ease-in-out infinite',
            }}
          />
        )}
      </div>

      {/* Keyframes for hero pulse */}
      {isHero && !hasInteracted && (
        <style>{`
          @keyframes heroPulse {
            0%, 100% { box-shadow: 0 0 0 6px rgba(79, 70, 229, 0.08); }
            50% { box-shadow: 0 0 0 10px rgba(79, 70, 229, 0.25); }
          }
        `}</style>
      )}
    </div>
  )
}

export default ComparisonSlider
