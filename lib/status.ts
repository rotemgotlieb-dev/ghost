export type ServiceStatus = 'ok' | 'degraded' | 'error' | 'unknown'

export type StatusSnapshot = {
  ok: boolean
  version: string
  uptime: number
  app: ServiceStatus
  db: ServiceStatus
  redis: ServiceStatus
  figma: ServiceStatus
  services: {
    app: ServiceStatus
    db: ServiceStatus
    redis: ServiceStatus
    figma: ServiceStatus
  }
  ts: string
}

const VERSION = 'v0.4'

// For Step 1, DB/Redis/Figma probes return "unknown" because they're wired in Step 3.
// We surface the shape now so the frontend can render it; real probes land later.
export function getStatusSnapshot(): StatusSnapshot {
  const services = {
    app: 'ok' as ServiceStatus,
    db: 'unknown' as ServiceStatus,
    redis: 'unknown' as ServiceStatus,
    figma: 'unknown' as ServiceStatus,
  }
  const ok = services.app === 'ok'
  return {
    ok,
    version: VERSION,
    uptime: process.uptime(),
    app: services.app,
    db: services.db,
    redis: services.redis,
    figma: services.figma,
    services,
    ts: new Date().toISOString(),
  }
}
