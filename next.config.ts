import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'
import type { SentryBuildOptions } from '@sentry/nextjs'

const cspDirectives = [
  "default-src 'self'",
  // 'unsafe-inline' on script-src: required for Next.js inline runtime scripts. Documented exception.
  // 'unsafe-eval' deliberately NOT included.
  "script-src 'self' 'unsafe-inline' https://*.posthog.com https://*.ingest.sentry.io https://browser.sentry-cdn.com",
  // 'unsafe-inline' on style-src: required for Recharts SVG inline <style> tags during chart layout.
  // This is the documented Recharts exception, not a general allowance.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.figma.com https://*.fbcdn.net https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.posthog.com https://*.ingest.sentry.io https://*.vercel.app https://api.anthropic.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
]

const cspValue = cspDirectives.join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: cspValue },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
}

// Sentry identity (org/project/authToken) is read at build time.
// When SENTRY_AUTH_TOKEN is absent (local dev, CI without secret), the Sentry
// plugin no-ops with a warning · source-map upload is skipped, build still succeeds.
// Optional identity fields are spread conditionally to satisfy exactOptionalPropertyTypes.
const sentryOptions: SentryBuildOptions = {
  ...(process.env.SENTRY_ORG ? { org: process.env.SENTRY_ORG } : {}),
  ...(process.env.SENTRY_PROJECT ? { project: process.env.SENTRY_PROJECT } : {}),
  ...(process.env.SENTRY_AUTH_TOKEN ? { authToken: process.env.SENTRY_AUTH_TOKEN } : {}),
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
  disableLogger: true,
}

const exportedConfig: NextConfig = withSentryConfig(nextConfig, sentryOptions)

export default exportedConfig
