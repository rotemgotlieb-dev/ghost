import { ScanReportView } from '@/components/scan-report/ScanReportView'

export default function DemoPage() {
  // The scan chip, the page name, the open counter and the scan's own numbers
  // are the report's own header now (components/scan-report/ScanReportHeader),
  // in the triage route's language, so the two routes read as one product.
  return (
    <div className="mx-auto max-w-6xl px-6">
      <ScanReportView scanId="meridian-001" />
    </div>
  )
}
