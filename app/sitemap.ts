import type { MetadataRoute } from 'next'

const ROUTES = ['/', '/demo', '/process', '/changelog', '/status', '/connect']

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  // Note: sitemap.lastModified uses fixed date instead of new Date() because the
  // sitemap is generated at build time and we want deterministic output.
  const lastModified = '2026-06-09'
  return ROUTES.map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: path === '/' ? 1 : 0.7,
  }))
}
