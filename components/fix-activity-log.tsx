'use client'

import { useId, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, ChevronDown } from 'lucide-react'

export type AuditEntry = {
  id: string
  at: number
  text: string
  /**
   * What the person did. Both decisions resolve a finding and both land here,
   * so the log says which one happened rather than assuming a fix: accepting a
   * deviation as intentional is a decision with the same weight as patching it,
   * and a workspace that records only one of them is not a record.
   */
  verb: 'Applied' | 'Accepted'
}

interface FixActivityLogProps {
  entries: AuditEntry[]
}

export function FixActivityLog({ entries }: FixActivityLogProps) {
  const [isOpen, setIsOpen] = useState(true)
  const regionId = useId()

  if (entries.length === 0) return null

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}
      className="border-success/15 overflow-hidden rounded-[var(--radius-lg)] border"
      style={{
        background: 'rgba(16, 185, 129, 0.04)',
        borderLeft: '3px solid var(--success)',
      }}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen ? 'true' : 'false'}
        aria-controls={regionId}
        className="hover:bg-success/[0.03] flex w-full items-center gap-2 px-4 py-3 text-left motion-safe:transition-colors motion-safe:duration-[var(--duration-micro)]"
      >
        <Check size={15} className="text-success flex-shrink-0" />
        <span className="text-success flex-1 text-[13px] font-semibold">Decision log</span>
        <span className="text-success/70 bg-success/10 rounded-[var(--radius-docked)] px-2 py-0.5 font-mono text-[12px] font-medium">
          {entries.length} resolved
        </span>
        <ChevronDown
          size={14}
          className="text-success/50 motion-safe:transition-transform motion-safe:duration-[var(--duration-micro)]"
          style={{ transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)' }}
        />
      </button>

      {/* Entries */}
      <div id={regionId} role="region" aria-label="Fix activity entries">
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2.5 px-4 pb-3">
                {entries.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{
                      delay: i * 0.04,
                      duration: 0.2,
                      ease: [0.16, 1, 0.3, 1] as const,
                    }}
                    className="flex items-start gap-2.5"
                  >
                    <span className="mt-0.5 flex-shrink-0">
                      <Check size={13} className="text-success" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-text-primary text-[13px] font-medium">{entry.text}</div>
                      <div className="text-text-tertiary mt-0.5 text-[11px]">
                        {formatRelativeTime(entry.at, entry.verb)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function formatRelativeTime(timestamp: number, verb: AuditEntry['verb']): string {
  const diffMs = Date.now() - timestamp
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 5) return `${verb} just now`
  if (diffSec < 60) return `${verb} ${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${verb} ${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${verb} ${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  return `${verb} ${diffDay}d ago`
}

export default FixActivityLog
