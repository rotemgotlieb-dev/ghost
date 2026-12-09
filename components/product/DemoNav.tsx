'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { href: '/demo/overview', label: 'Overview' },
  { href: '/demo', label: 'Scan report' },
]

export function DemoNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Demo sections" className="border-border/40 border-b">
      <div className="mx-auto flex max-w-6xl gap-1 px-6">
        {tabs.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={`-mb-px border-b-2 px-3 py-2.5 font-mono text-[13px] motion-safe:transition-colors ${
                active
                  ? 'border-brand text-foreground'
                  : 'text-muted-foreground hover:text-foreground border-transparent'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
