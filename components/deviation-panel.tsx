'use client'

import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, ExternalLink, Eye, Loader2, Undo2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { severityChipClass } from '@/components/severity'

export type DeviationType = 'breaking' | 'drift' | 'undocumented'
export type DeviationSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface Deviation {
  id: string
  componentId: string
  type: DeviationType
  severity: DeviationSeverity
  message: string
  figmaToken?: string
  implValue?: string
  expectedValue?: string
  aiRecommendation?: string
  markedIntentional?: boolean
}

interface DeviationPanelProps {
  deviation: Deviation | null
  diagnosingMs?: number
  onClose?: () => void
  onMarkIntentional?: (id: string) => void
  onFixApplied?: (id: string) => void
  onUndoFix?: (id: string) => void
}

type FixStage = 'idle' | 'diagnosing' | 'patched'

interface FixStep {
  label: string
  done: boolean
  active: boolean
}

const typeStyles: Record<DeviationType, { dot: string; label: string }> = {
  breaking: { dot: 'bg-red-500', label: 'Breaking' },
  drift: { dot: 'bg-amber-500', label: 'Drift' },
  undocumented: { dot: 'bg-blue-500', label: 'Undocumented' },
}

const DEFAULT_DIAGNOSING_MS = 1500

export function DeviationPanel({
  deviation,
  diagnosingMs = DEFAULT_DIAGNOSING_MS,
  onClose,
  onMarkIntentional,
  onFixApplied,
  onUndoFix,
}: DeviationPanelProps) {
  const [fixStage, setFixStage] = useState<FixStage>('idle')
  const [fixSteps, setFixSteps] = useState<FixStep[]>([])
  const [progress, setProgress] = useState(0)
  const [lastDeviationId, setLastDeviationId] = useState<string | null>(deviation?.id ?? null)

  // Reset fix state when deviation changes (React 19 derived-state pattern)
  if (deviation?.id !== lastDeviationId) {
    setLastDeviationId(deviation?.id ?? null)
    setFixStage('idle')
    setFixSteps([])
    setProgress(0)
  }

  const startFix = useCallback(() => {
    if (!deviation) return

    setFixStage('diagnosing')
    setProgress(0)

    const target = deviation.componentId
    const oldValue = deviation.implValue ?? 'current'
    const newValue = deviation.expectedValue ?? 'expected'

    const steps: FixStep[] = [
      { label: 'Connecting to Figma API...', done: false, active: true },
      { label: `Locating ${target} component...`, done: false, active: false },
      {
        label: `Updating ${oldValue} → ${newValue}...`,
        done: false,
        active: false,
      },
    ]
    setFixSteps([...steps])

    const stageDuration = Math.max(0, diagnosingMs)
    const step1At = stageDuration * 0.2
    const step2At = stageDuration * 0.5
    const step3At = stageDuration * 0.85

    setTimeout(() => {
      const s0 = steps[0]
      const s1 = steps[1]
      if (!s0 || !s1) return
      steps[0] = { ...s0, done: true, active: false }
      steps[1] = { ...s1, active: true }
      setFixSteps([...steps])
      setProgress(33)
    }, step1At)

    setTimeout(() => {
      const s1 = steps[1]
      const s2 = steps[2]
      if (!s1 || !s2) return
      steps[1] = { ...s1, done: true, active: false }
      steps[2] = { ...s2, active: true }
      setFixSteps([...steps])
      setProgress(66)
    }, step2At)

    setTimeout(() => {
      const s2 = steps[2]
      if (!s2) return
      steps[2] = { ...s2, done: true, active: false }
      setFixSteps([...steps])
      setProgress(100)
    }, step3At)

    setTimeout(() => {
      setFixStage('patched')
      onFixApplied?.(deviation.id)
    }, stageDuration)
  }, [deviation, diagnosingMs, onFixApplied])

  const undoFix = useCallback(() => {
    setFixStage('idle')
    setFixSteps([])
    setProgress(0)
    if (deviation) {
      onUndoFix?.(deviation.id)
    }
  }, [deviation, onUndoFix])

  return (
    <AnimatePresence mode="wait">
      {deviation && (
        <motion.div
          key={deviation.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
          className="border-border bg-card overflow-hidden rounded-lg border shadow-sm"
          data-testid="deviation-panel"
          data-stage={fixStage}
        >
          {/* Header */}
          <div className="border-border flex items-center gap-2 border-b px-4 py-3">
            <span
              className={`h-2 w-2 flex-shrink-0 rounded-full ${typeStyles[deviation.type].dot}`}
            />
            <span className="text-foreground flex-1 truncate text-[13px] font-semibold">
              {typeStyles[deviation.type].label} deviation · {deviation.componentId}
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-ring rounded-sm p-1 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors"
                aria-label="Close panel"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="flex flex-col gap-4 p-4">
            {/* Type + severity badges */}
            <div className="flex items-center gap-2">
              <Badge variant="outline">{typeStyles[deviation.type].label}</Badge>
              {/* One ladder for severity across the screen: the row chip and this
                  chip are the same component's classes, so the rule a reader
                  learns in the list still holds in the panel. */}
              <span
                className={`rounded-[var(--radius-docked)] px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${severityChipClass[deviation.severity]}`}
              >
                {deviation.severity}
              </span>
              {fixStage === 'patched' && <Badge variant="default">Patched</Badge>}
              {deviation.markedIntentional && <Badge variant="default">Accepted</Badge>}
            </div>

            {/* Message */}
            <p className="text-foreground text-[13px] leading-relaxed">{deviation.message}</p>

            {/* Expected vs Found */}
            {(deviation.expectedValue || deviation.implValue) && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <div className="mb-1 text-[11px] font-medium tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                    Expected
                  </div>
                  <div className="text-foreground font-mono text-[13px] font-medium">
                    {deviation.expectedValue ?? '·'}
                  </div>
                </div>
                <div className="rounded-md border border-red-500/20 bg-red-500/5 p-3">
                  <div className="mb-1 text-[11px] font-medium tracking-wider text-red-600 uppercase dark:text-red-400">
                    Found
                  </div>
                  <div
                    className="text-foreground font-mono text-[13px] font-medium"
                    style={{
                      textDecoration: fixStage === 'patched' ? 'line-through' : 'none',
                      opacity: fixStage === 'patched' ? 0.5 : 1,
                    }}
                  >
                    {deviation.implValue ?? '·'}
                  </div>
                </div>
              </div>
            )}

            {/* Figma token */}
            {deviation.figmaToken && (
              <div className="bg-muted flex items-center gap-2 rounded-md px-3 py-2">
                <span className="text-muted-foreground text-[12px] font-medium">Token:</span>
                <span className="text-foreground font-mono text-[14px] font-semibold">
                  {deviation.figmaToken}
                </span>
              </div>
            )}

            {/* AI Recommendation */}
            {deviation.aiRecommendation && (
              <div className="bg-muted/60 flex gap-2.5 rounded-[var(--radius-docked)] p-3">
                <div>
                  <div className="text-muted-foreground mb-1 text-[11px] font-semibold tracking-wider uppercase">
                    AI Recommendation
                  </div>
                  <div className="text-foreground text-[13px] leading-relaxed">
                    {deviation.aiRecommendation}
                  </div>
                </div>
              </div>
            )}

            {/* AI Fix Flow */}
            {!deviation.markedIntentional && (
              <AnimatePresence mode="wait">
                {/* Stage 1: Idle, show Fix button */}
                {fixStage === 'idle' && (
                  <motion.div
                    key="fix-idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-muted/60 overflow-hidden rounded-[var(--radius-docked)]"
                  >
                    <div className="flex items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-foreground text-[13px] font-medium">
                          Apply Fix to Figma
                        </div>
                        <div className="text-muted-foreground text-[11px]">
                          Push this fix to the design source file
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={startFix}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-ring rounded-sm px-3 py-1.5 text-[12px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors"
                      >
                        Fix →
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Stage 2: Diagnosing, progress steps */}
                {fixStage === 'diagnosing' && (
                  <motion.div
                    key="fix-diagnosing"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="border-primary/15 bg-muted overflow-hidden rounded-md border"
                  >
                    <div className="px-4 py-3">
                      <div className="text-foreground mb-3 flex items-center gap-2 text-[12px] font-semibold">
                        <Loader2 size={14} className="text-primary animate-spin" />
                        Diagnosing...
                      </div>
                      <div className="flex flex-col gap-2">
                        {fixSteps.map((step, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1, duration: 0.2 }}
                            className="flex items-center gap-2"
                          >
                            <span className="text-muted-foreground w-3 text-[11px]">▸</span>
                            <span
                              className="flex-1 font-mono text-[12px]"
                              style={{
                                color: step.done
                                  ? 'var(--muted-foreground)'
                                  : step.active
                                    ? 'var(--foreground)'
                                    : 'var(--muted-foreground)',
                              }}
                            >
                              {step.label}
                            </span>
                            {step.done && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  type: 'spring',
                                  stiffness: 500,
                                  damping: 20,
                                }}
                              >
                                <Check size={14} className="text-emerald-500" />
                              </motion.span>
                            )}
                            {step.active && !step.done && (
                              <Loader2 size={12} className="text-primary animate-spin" />
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="bg-border h-0.5">
                      <motion.div
                        className="bg-primary h-full"
                        initial={{ width: '0%' }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                      />
                    </div>
                  </motion.div>
                )}

                {/* Stage 3: Patched, confirmation */}
                {fixStage === 'patched' && (
                  <motion.div
                    key="fix-patched"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-md border border-emerald-500/20 bg-emerald-500/5"
                  >
                    <div className="border-l-2 border-l-emerald-500 px-4 py-3">
                      <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check size={15} />
                        Patched
                      </div>
                      <div className="text-foreground mb-1 text-[13px]">
                        {deviation.componentId}
                        {deviation.figmaToken ? ` · ${deviation.figmaToken} updated` : ' updated'}
                      </div>
                      {(deviation.implValue || deviation.expectedValue) && (
                        <div className="text-muted-foreground mb-2 font-mono text-[12px]">
                          {deviation.implValue ?? '·'} → {deviation.expectedValue ?? '·'}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-primary hover:bg-primary/5 focus-visible:outline-ring flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors"
                        >
                          <ExternalLink size={12} />
                          View in Figma
                        </button>
                        <button
                          type="button"
                          onClick={undoFix}
                          className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-ring flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors"
                        >
                          <Undo2 size={12} />
                          Undo
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onMarkIntentional?.(deviation.id)}
                className={`focus-visible:outline-ring flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors ${
                  deviation.markedIntentional
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                <Check size={14} />
                {deviation.markedIntentional ? 'Marked Intentional' : 'Mark as Intentional'}
              </button>
              <button
                type="button"
                className="bg-muted text-muted-foreground hover:bg-muted/70 focus-visible:outline-ring flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors"
              >
                <Eye size={14} />
                View in System
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default DeviationPanel
