import { MarketingHero } from '@/components/marketing/MarketingHero'
import { HowItReadsTheGap } from '@/components/marketing/HowItReadsTheGap'
import { CanonicalScansSection } from '@/components/marketing/CanonicalScansSection'
import { TodaySoonColumns } from '@/components/marketing/TodaySoonColumns'

export default function HomePage() {
  return (
    <>
      <MarketingHero />
      <HowItReadsTheGap />
      <CanonicalScansSection />
      <TodaySoonColumns />
    </>
  )
}
