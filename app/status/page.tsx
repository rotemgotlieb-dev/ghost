import type { Metadata } from 'next'

import { getStatusSnapshot } from '@/lib/status'
import { SiteFooter } from '@/components/site/SiteFooter'

export const metadata: Metadata = {
  title: 'Status',
  description: 'Live probes · refreshes every 30 seconds.',
}

export const dynamic = 'force-dynamic'

function StatusDot({ status }: { status: string }) {
  const cls =
    status === 'ok'
      ? 'bg-green-500'
      : status === 'degraded'
        ? 'bg-amber-500'
        : status === 'error'
          ? 'bg-red-500'
          : 'bg-muted-foreground'
  return <span aria-hidden className={`block h-2 w-2 rounded-full ${cls}`} />
}

export default function StatusPage() {
  const data = getStatusSnapshot()
  const services = [
    { name: 'app', status: data.app ?? 'unknown' },
    { name: 'db', status: data.db ?? 'unknown' },
    { name: 'redis', status: data.redis ?? 'unknown' },
    { name: 'figma', status: data.figma ?? 'unknown' },
  ]
  return (
    <>
      <main id="main" className="mx-auto max-w-2xl px-6 py-20">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          /status · live probes
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Ghost is {data.ok ? 'online' : 'degraded'}.
        </h1>
        <ul className="mt-10 flex flex-col gap-3 font-mono text-sm">
          {services.map((s) => (
            <li
              key={s.name}
              className="border-border/30 flex items-center gap-3 border-b pb-3 last:border-b-0"
            >
              <StatusDot status={s.status} />
              <span className="text-foreground w-16">{s.name}</span>
              <span className="text-muted-foreground">{s.status}</span>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground mt-6 font-mono text-xs">last checked {data.ts}</p>
      </main>
      <SiteFooter />
    </>
  )
}
