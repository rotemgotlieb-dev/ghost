'use client'
import posthog from 'posthog-js'

let booted = false

export function bootPostHog(): void {
  if (booted || typeof window === 'undefined') return
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST
  if (!key) return // graceful no-op when not provisioned
  posthog.init(key, {
    api_host: host ?? 'https://us.i.posthog.com',
    capture_pageview: false,
    person_profiles: 'identified_only',
    loaded: (ph) => {
      ph.register({ dev: process.env.NODE_ENV === 'development' })
    },
  })
  booted = true
}

export function track(event: string, props?: Record<string, string | number | boolean>): void {
  if (!booted) return
  posthog.capture(event, props)
}
