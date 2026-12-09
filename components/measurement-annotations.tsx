'use client'

import { motion } from 'motion/react'

export type Annotation = {
  id: string
  x: number
  y: number
  label: string
}

interface MeasurementAnnotationsProps {
  width: number
  height: number
  annotations: Annotation[]
}

export function MeasurementAnnotations({
  width,
  height,
  annotations,
}: MeasurementAnnotationsProps) {
  return (
    <div className="relative" style={{ width: `${width}px`, height: `${height}px` }}>
      {annotations.map((a, i) => (
        <motion.div
          key={a.id}
          data-annotation
          className="pointer-events-none absolute z-20"
          style={{ left: `${a.x}px`, top: `${a.y}px`, maxWidth: '190px' }}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.3 + i * 0.05,
            duration: 0.25,
            ease: [0.16, 1, 0.3, 1] as const,
          }}
        >
          {/* Connector dashed line */}
          <div
            style={{
              width: 1,
              height: 10,
              marginLeft: 10,
              borderLeft: '1px dashed #6B7280',
              opacity: 0.6,
            }}
          />
          {/* Callout label */}
          <div
            style={{
              background: 'var(--bg-card)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              borderRadius: '0 4px 4px 0',
              borderLeft: '3px solid #6B7280',
              padding: '5px 8px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              lineHeight: 1.5,
            }}
          >
            {a.label}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default MeasurementAnnotations
