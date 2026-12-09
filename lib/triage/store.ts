'use client'

import { create } from 'zustand'

import { DEMO_FINDINGS_ATLAS } from '@/data/atlas-042'
import type { DeviationSeverity, DeviationType } from '@/components/deviation-panel'
import type {
  HistoryEntry,
  ReasonId,
  Status,
  TriageCategory,
  TriageFinding,
  Verdict,
} from '@/components/triage/types'
import { isCoherent } from '@/components/triage/types'
import {
  EMPTY_FACETS,
  isClosingVerdict,
  type FacetState,
  type GroupAxis,
} from '@/components/triage/derive'

export type Register = 'default' | 'compact'

/** The pending decision while the reason picker is open. */
export interface ReasonDraft {
  findingId: string
  verdict: Verdict
  reason: ReasonId | null
  note: string
}

interface TriageState {
  findings: TriageFinding[]
  selectedId: string | null
  facets: FacetState
  query: string
  savedView: boolean
  axis: GroupAxis
  register: Register
  collapsed: Record<string, boolean>
  draft: ReasonDraft | null

  select: (id: string | null) => void
  toggleFacet: <K extends keyof FacetState>(group: K, value: FacetState[K][number]) => void
  clearFilters: () => void
  setQuery: (query: string) => void
  toggleSavedView: () => void
  toggleAxis: () => void
  setRegister: (register: Register) => void
  toggleCollapsed: (key: string) => void

  setVerdict: (id: string, verdict: Verdict) => void
  openDraft: (id: string, verdict: Verdict) => void
  setDraftReason: (reason: ReasonId) => void
  setDraftNote: (note: string) => void
  cancelDraft: () => void
  commitDraft: () => void
  queueFix: (id: string) => void
}

function entry(action: string, reason?: ReasonId, note?: string): HistoryEntry {
  const written: HistoryEntry = { at: Date.now(), actor: 'rotem', action }
  if (reason !== undefined) written.reason = reason
  if (note !== undefined && note !== '') written.note = note
  return written
}

/**
 * Writes one finding, then asserts the amendments' coherence rule on the
 * result. An incoherent pair is unconstructible through this store, which is
 * the same guarantee the Zod parse gives the prepared data.
 */
function write(
  findings: TriageFinding[],
  id: string,
  change: (finding: TriageFinding) => TriageFinding,
): TriageFinding[] {
  return findings.map((finding) => {
    if (finding.id !== id) return finding
    const next = change(finding)
    if (!isCoherent(next)) {
      throw new Error(
        `triage store: incoherent verdict/status on "${next.id}" (verdict=${next.verdict}, status=${next.status})`,
      )
    }
    return next
  })
}

/** The status a finding lands on when a person calls it a real deviation. */
function statusForDeviation(current: Status): Status {
  return current === 'closed-by-verdict' ? 'open' : current
}

function verdictAction(verdict: Verdict): string {
  if (verdict === 'deviation') return 'marked deviation'
  if (verdict === 'intentional') return 'marked intentional'
  if (verdict === 'false-positive') return 'marked false positive'
  return 'removed the verdict'
}

export const useTriageStore = create<TriageState>()((set, get) => ({
  findings: DEMO_FINDINGS_ATLAS,
  selectedId: DEMO_FINDINGS_ATLAS[0]?.id ?? null,
  facets: EMPTY_FACETS,
  query: '',
  savedView: false,
  axis: 'severity',
  register: 'default',
  collapsed: {},
  draft: null,

  select: (id) => set({ selectedId: id, draft: null }),

  toggleFacet: (group, value) =>
    set((state) => {
      const current = state.facets[group] as string[]
      const next = current.includes(value)
        ? current.filter((entryValue) => entryValue !== value)
        : [...current, value]
      return {
        facets: {
          ...state.facets,
          [group]: next as
            | DeviationSeverity[]
            | DeviationType[]
            | TriageCategory[]
            | Verdict[]
            | Status[],
        },
      }
    }),

  clearFilters: () => set({ facets: EMPTY_FACETS, query: '', savedView: false }),
  setQuery: (query) => set({ query }),
  toggleSavedView: () => set((state) => ({ savedView: !state.savedView })),
  toggleAxis: () =>
    set((state) => ({ axis: state.axis === 'severity' ? 'component' : 'severity' })),
  setRegister: (register) => set({ register }),
  toggleCollapsed: (key) =>
    set((state) => ({ collapsed: { ...state.collapsed, [key]: !state.collapsed[key] } })),

  setVerdict: (id, verdict) => {
    if (isClosingVerdict(verdict)) {
      get().openDraft(id, verdict)
      return
    }
    set((state) => ({
      draft: null,
      findings: write(state.findings, id, (finding) => {
        const next: TriageFinding = {
          ...finding,
          verdict,
          status: verdict === 'undecided' ? 'open' : statusForDeviation(finding.status),
          history: [...finding.history, entry(verdictAction(verdict))],
        }
        // A finding with no closing verdict carries no reason and no note.
        delete next.reason
        delete next.note
        return next
      }),
    }))
  },

  openDraft: (id, verdict) => set({ draft: { findingId: id, verdict, reason: null, note: '' } }),
  setDraftReason: (reason) =>
    set((state) => (state.draft ? { draft: { ...state.draft, reason } } : {})),
  setDraftNote: (note) => set((state) => (state.draft ? { draft: { ...state.draft, note } } : {})),
  cancelDraft: () => set({ draft: null }),

  commitDraft: () => {
    const draft = get().draft
    if (!draft || draft.reason === null) return
    if (draft.reason === 'other' && draft.note.trim() === '') return
    const reason = draft.reason
    const note = draft.note.trim()
    set((state) => ({
      draft: null,
      findings: write(state.findings, draft.findingId, (finding) => {
        const next: TriageFinding = {
          ...finding,
          verdict: draft.verdict,
          status: 'closed-by-verdict',
          reason,
          history: [...finding.history, entry(verdictAction(draft.verdict), reason, note)],
        }
        if (note === '') delete next.note
        else next.note = note
        return next
      }),
    }))
  },

  queueFix: (id) =>
    set((state) => ({
      findings: write(state.findings, id, (finding) =>
        finding.verdict !== 'deviation' || finding.status === 'fix-queued'
          ? finding
          : {
              ...finding,
              status: 'fix-queued',
              history: [...finding.history, entry('queued a fix')],
            },
      ),
    })),
}))
