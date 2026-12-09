'use client'
import { create } from 'zustand'

export type AuditEntry = {
  id: string
  action: string
  payload: Record<string, string | number | boolean>
  at: number
}

type State = {
  entries: AuditEntry[]
  addEntry: (action: string, payload: Record<string, string | number | boolean>) => void
  clear: () => void
}

let counter = 0
const nextId = (): string => `audit-${++counter}`
// Note: time injection allows deterministic tests; default uses performance.now()
// to avoid Date.now() in module scope (we don't reset module state in tests).
const nextAt = (): number => (typeof performance !== 'undefined' ? performance.now() : 0)

export const useAuditLog = create<State>((set) => ({
  entries: [],
  addEntry: (action, payload) =>
    set((state) => ({
      entries: [...state.entries, { id: nextId(), action, payload, at: nextAt() }],
    })),
  clear: () => set({ entries: [] }),
}))
