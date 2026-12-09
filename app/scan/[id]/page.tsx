'use client'
import { use, useEffect } from 'react'
import { ScanReportView } from '@/components/scan-report/ScanReportView'
import { AuditLog } from '@/components/scan/AuditLog'
import { TriageWorkspace } from '@/components/triage/TriageWorkspace'
import { UnknownScan } from '@/components/triage/UnknownScan'
import { ATLAS_SCAN_ID, MERIDIAN_SCAN_ID } from '@/components/triage/constants'
import { DEMO_DEVIATIONS } from '@/data/demo-deviations'
import { DEMO_FINDINGS_ATLAS } from '@/data/atlas-042'
import { setTabTitleState, resetTabTitle } from '@/lib/tab-title'

/**
 * Two scans exist, and an id that names neither renders a designed empty
 * state rather than fabricating Meridian's numbers under it. Both counts are
 * read from the parsed data, so neither can go stale.
 */
function deviationCount(id: string): number | null {
  if (id === ATLAS_SCAN_ID) return DEMO_FINDINGS_ATLAS.length
  if (id === MERIDIAN_SCAN_ID) return DEMO_DEVIATIONS.length
  return null
}

export default function ScanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const deviations = deviationCount(id)

  useEffect(() => {
    if (deviations === null) return
    setTabTitleState('scanning')
    const timer = setTimeout(() => {
      setTabTitleState('complete', { deviations })
    }, 1200)
    return () => {
      clearTimeout(timer)
      resetTabTitle()
    }
  }, [deviations])

  if (id === ATLAS_SCAN_ID) {
    return <TriageWorkspace scanId={id} />
  }

  if (deviations === null) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6">
        <UnknownScan />
      </div>
    )
  }

  // The scan chip, the page name, the open counter and the scan's own numbers
  // are the report's own header now (components/scan-report/ScanReportHeader),
  // in the triage route's language, so the two routes read as one product.
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
      <ScanReportView scanId={id} />

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-medium tracking-tight">Audit log</h2>
        <AuditLog />
      </section>
    </div>
  )
}
