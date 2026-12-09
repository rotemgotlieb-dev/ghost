'use client'

import Link from 'next/link'

import type { Scan } from '@/lib/types'

function scoreColorClass(score: number) {
  if (score >= 90) return 'text-success'
  if (score >= 75) return 'text-drift'
  return 'text-breaking'
}

function hoverBorderClass(score: number) {
  if (score >= 90) return 'hover:border-l-success'
  if (score >= 75) return 'hover:border-l-drift'
  return 'hover:border-l-breaking'
}

function thumbTint(score: number) {
  if (score >= 90) return 'rgba(16,185,129,0.10)'
  if (score >= 75) return 'rgba(245,158,11,0.10)'
  return 'rgba(239,68,68,0.10)'
}

export function ScanCard({ scan, href }: { scan: Scan; href: string }) {
  return (
    <Link
      href={href}
      className={`group bg-bg-card focus-visible:outline-brand flex items-center gap-4 rounded-[var(--radius-md)] border-l-2 border-l-transparent px-4 py-3.5 shadow-[var(--shadow-default)] hover:shadow-[var(--shadow-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-all motion-safe:duration-[var(--duration-micro)] ${hoverBorderClass(scan.fidelityScore)}`}
    >
      {/* The page name is the row's identity. At 140px it truncated the scan
          the whole page is about to "Meridian . paymen...", so the column takes
          the width the name needs and the row still fits at 1280. */}
      <span className="text-foreground w-[240px] shrink-0 truncate text-[14px] font-semibold">
        {scan.page}
      </span>
      <div
        aria-hidden
        className="border-border relative h-[44px] w-[72px] shrink-0 overflow-hidden rounded-[var(--radius-sm)] border"
        style={{ background: thumbTint(scan.fidelityScore) }}
      >
        <div className="mx-1 mt-1 h-[6px] rounded-[1px] border-b border-white/10 bg-white/20" />
        <div className="mx-1 mt-0.5 flex gap-0.5">
          {scan.breakingCount > 0 && (
            <div
              className="bg-breaking/60 flex-1 rounded-[1px]"
              style={{ height: Math.min(6 + scan.breakingCount * 2, 14) }}
            />
          )}
          {scan.driftCount > 0 && (
            <div
              className="bg-drift/60 flex-1 rounded-[1px]"
              style={{ height: Math.min(6 + scan.driftCount * 2, 14) }}
            />
          )}
          {scan.undocumentedCount > 0 && (
            <div
              className="bg-undocumented/60 flex-1 rounded-[1px]"
              style={{ height: Math.min(6 + scan.undocumentedCount * 2, 14) }}
            />
          )}
        </div>
        <div
          className="mx-1 mt-0.5 rounded-[1px] bg-white/10"
          style={{ height: Math.min(8 + scan.totalDeviations, 16) }}
        />
      </div>
      <span className="text-text-tertiary w-[100px] font-mono text-[12px]">{scan.date}</span>
      <span className="text-text-secondary hidden flex-1 text-[12px] sm:block">
        {scan.totalDeviations} deviations · {scan.breakingCount} breaking
      </span>
      <span
        className={`w-[64px] text-right font-mono text-[16px] font-bold ${scoreColorClass(scan.fidelityScore)}`}
      >
        {scan.fidelityScore}%
      </span>
    </Link>
  )
}
