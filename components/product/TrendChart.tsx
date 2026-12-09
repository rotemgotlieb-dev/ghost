'use client'

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import type { FidelityTrendPoint } from '@/lib/types'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  const point = payload?.[0]
  if (!active || !point) return null
  return (
    <div className="bg-bg-card border-border rounded-[var(--radius-md)] border px-3 py-2 shadow-[var(--shadow-elevated)]">
      <p className="text-text-tertiary mb-0.5 text-[11px]">{label ? formatDate(label) : ''}</p>
      <p className="text-foreground font-mono text-[14px] font-bold">{point.value}%</p>
    </div>
  )
}

export function TrendChart({ data }: { data: FidelityTrendPoint[] }) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="fidelityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
            axisLine={{ stroke: 'var(--border)' }}
            tickLine={false}
            interval={9}
          />
          <YAxis
            domain={[78, 92]}
            tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="score"
            stroke="var(--color-brand)"
            strokeWidth={2}
            fill="url(#fidelityGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
