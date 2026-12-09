export interface Scan {
  id: string
  page: string
  date: string
  fidelityScore: number
  totalDeviations: number
  breakingCount: number
  driftCount: number
  undocumentedCount: number
  aiSummary?: string
}

export type { Deviation } from '@/lib/schemas/deviation'

export interface Component {
  id: string
  name: string
  healthScore: number
  instanceCount: number
  totalDeviations: number
  commonDeviation: string
  trend: 'improving' | 'declining' | 'stable'
  pages: string[]
}

export interface WcagIssue {
  id: string
  criteriaCode: string
  criteriaName: string
  description: string
  component: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  category: 'Perceivable' | 'Operable' | 'Understandable' | 'Robust'
  expectedValue: string
  foundValue: string
  level: 'AA' | 'AAA'
  page: string
}

export interface FidelityTrendPoint {
  date: string
  score: number
}
