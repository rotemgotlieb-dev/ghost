'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { bootPostHog, track } from '@/lib/analytics'

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  useEffect(() => {
    bootPostHog()
  }, [])

  useEffect(() => {
    if (pathname) track('$pageview', { path: pathname })
  }, [pathname])

  return <>{children}</>
}
