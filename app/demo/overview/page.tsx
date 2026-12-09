'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { AlertCircle, AlertTriangle, ArrowRight, Layers } from 'lucide-react'

import { HealthRing } from '@/components/product/HealthRing'
import { ScanCard } from '@/components/product/ScanCard'
import { TrendChart } from '@/components/product/TrendChart'
import trendData from '@/data/fidelity-trend.json'
import wcagData from '@/data/wcag-issues.json'
import { INDEXED_SCANS } from '@/lib/scan-index'
import type { FidelityTrendPoint } from '@/lib/types'

const scans = INDEXED_SCANS
const trend = trendData as FidelityTrendPoint[]

/** Newest first, so this is the latest scan by date and not by label. */
const heroScan = scans[0]!
const scannedPages = new Set(scans.map((s) => s.wcagPage))

/** Every tile counts the scans this page actually lists. */
const totalDeviations = scans.reduce((sum, s) => sum + s.totalDeviations, 0)
const criticalCount = scans.reduce((sum, s) => sum + s.criticalCount, 0)
const wcagFailures = wcagData.filter((issue) => scannedPages.has(issue.page)).length
const latestScore = heroScan.fidelityScore
const trendSpan = `${trend[0]?.date ?? ''} to ${trend.at(-1)?.date ?? ''}`

function scoreColorClass(score: number) {
  if (score >= 90) return 'text-success'
  if (score >= 75) return 'text-drift'
  return 'text-breaking'
}

const statCards = [
  {
    value: totalDeviations,
    label: `across ${scans.length} ${scans.length === 1 ? 'scan' : 'scans'}`,
    title: 'Total deviations',
    icon: Layers,
    color: 'text-foreground',
  },
  {
    value: criticalCount,
    label: 'need attention',
    title: 'Critical issues',
    icon: AlertTriangle,
    color: 'text-breaking',
  },
  {
    value: wcagFailures,
    label: 'accessibility issues',
    title: 'WCAG failures',
    icon: AlertCircle,
    color: 'text-drift',
  },
]

export default function OverviewPage() {
  return (
    <motion.div
      className="mx-auto max-w-6xl"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            meridian ui · system overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Latest scan: {heroScan.page}
          </h1>
          <p className="text-text-tertiary mt-0.5 text-[13px]">Scanned {heroScan.date}</p>
        </div>
        <Link
          href={heroScan.href}
          className="bg-brand hover:bg-brand/90 inline-flex items-center gap-2 rounded-[var(--radius-md)] px-5 py-2.5 text-[13px] font-semibold text-white motion-safe:transition-colors"
        >
          Investigate this scan
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>

      {heroScan.aiSummary && (
        <div className="bg-bg-card mb-6 flex items-start gap-3 rounded-[var(--radius-lg)] p-4 shadow-[var(--shadow-default)]">
          <div>
            <p className="text-text-tertiary text-[11px] font-semibold tracking-wider uppercase">
              AI analysis
            </p>
            <p className="text-text-secondary mt-1.5 text-[13px] leading-relaxed">
              {heroScan.aiSummary}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="bg-bg-card flex flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] p-6 shadow-[var(--shadow-default)]">
          <HealthRing score={latestScore} size={140} strokeWidth={10} />
          <span className="text-text-secondary text-[12px] font-medium tracking-wide uppercase">
            Overall fidelity
          </span>
        </div>
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-bg-card rounded-[var(--radius-lg)] p-5 shadow-[var(--shadow-default)]"
          >
            <div className="mb-3 flex items-center gap-2">
              <stat.icon size={16} className="text-text-tertiary" aria-hidden />
              <span className="text-text-tertiary text-[12px] font-medium tracking-wider uppercase">
                {stat.title}
              </span>
            </div>
            <div className={`mb-1 font-mono text-[32px] font-bold ${stat.color}`}>{stat.value}</div>
            <span className="text-text-secondary text-[12px]">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-bg-card mb-6 rounded-[var(--radius-lg)] p-5 shadow-[var(--shadow-default)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[14px] font-semibold">Fidelity trend</h2>
          <span className="text-text-tertiary font-mono text-[11px] font-medium">{trendSpan}</span>
        </div>
        <TrendChart data={trend} />
      </div>

      <section aria-label="Scans in this workspace">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[14px] font-semibold">Scans in this workspace</h2>
          <span className={`font-mono text-[12px] ${scoreColorClass(latestScore)}`}>
            {latestScore}% current
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {scans.map((scan, i) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <ScanCard scan={scan} href={scan.href} />
            </motion.div>
          ))}
        </div>
        <p className="text-text-tertiary mt-3 text-[12px]">
          Prepared data. Every count on this page is read from the scan it names.
        </p>
      </section>
    </motion.div>
  )
}
