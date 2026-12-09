'use client'
import { useAuditLog } from '@/lib/audit/use-audit-log'

export function AuditLog() {
  const entries = useAuditLog((state) => state.entries)

  if (entries.length === 0) {
    return (
      <ul
        data-testid="audit-log"
        className="border-border/40 bg-card text-muted-foreground rounded-md border border-dashed p-4 font-mono text-xs"
      >
        <li>No audit entries yet. Apply a fix or take a snapshot to record one.</li>
      </ul>
    )
  }

  const latestIdx = entries.length - 1

  return (
    <ul
      data-testid="audit-log"
      className="border-border/40 bg-card flex flex-col gap-2 rounded-md border p-4 font-mono text-xs"
    >
      {entries.map((entry, i) => (
        <li
          key={entry.id}
          data-testid={i === latestIdx ? 'audit-row-latest' : `audit-row-${i}`}
          className="border-border/20 flex flex-col gap-1 border-b pb-2 last:border-b-0 last:pb-0"
        >
          <span className="text-foreground">{entry.action}</span>
          {Object.entries(entry.payload).length > 0 && (
            <span className="text-muted-foreground">
              {Object.entries(entry.payload)
                .map(([k, v]) => `${k}: ${String(v)}`)
                .join(', ')}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
