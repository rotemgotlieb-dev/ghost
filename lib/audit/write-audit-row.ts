'use client'
import { useAuditLog } from './use-audit-log'

export function writeAuditRow(input: {
  action: string
  payload?: Record<string, string | number | boolean>
}): void {
  useAuditLog.getState().addEntry(input.action, input.payload ?? {})
}
