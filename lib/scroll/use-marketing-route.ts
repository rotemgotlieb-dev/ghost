'use client'
import { usePathname } from 'next/navigation'

const APP_PREFIXES = ['/scan', '/demo', '/dashboard', '/settings', '/api'] as const

export function useIsMarketingRoute(): boolean {
  const path = usePathname()
  if (!path) return false
  return !APP_PREFIXES.some((p) => path.startsWith(p))
}
