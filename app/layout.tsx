import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { LenisProvider } from '@/lib/scroll/LenisProvider'
import { PostHogProvider } from '@/app/providers/PostHogProvider'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Ghost', template: '%s · Ghost' },
  description:
    'Ghost watches your design system in production. You pick the canon. Ghost measures the drift. You decide what matters.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  openGraph: {
    title: 'Ghost · design-system reality scanner',
    description: 'You pick the canon. Ghost measures the drift. You decide what matters.',
    type: 'website',
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} dark h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <PostHogProvider>
          {/* The marketing footer is rendered by the layouts and pages that
              want it, not here. It carries a hire signal, and a hire signal on
              a product screen a client is driving is the wrong voice: a
              reviewer named it as the thing that made /demo read as a template.
              Every marketing and supporting route below keeps it verbatim. */}
          <LenisProvider>{children}</LenisProvider>
        </PostHogProvider>
      </body>
    </html>
  )
}
