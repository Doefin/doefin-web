import { EpochPage, epochMetadata } from '@/components/v3/data/EpochPage'
import { getAdjustments } from '@/lib/server/datasets'

export const generateMetadata = epochMetadata
export default EpochPage
// Every period has a page. Older ones render on their first visit and are then cached.
export const dynamicParams = true

// Only the latest year of periods is built ahead. Prerendering all of them (about 70 MB for
// 486 pages) pushed the build past Amplify's 230 MB output limit on 3 Dec 2026.
const PRERENDERED_PERIODS = 26

export async function generateStaticParams() {
  const data = await getAdjustments()
  return (data?.rows ?? []).slice(-PRERENDERED_PERIODS).map(row => ({ epoch: String(row.epoch) }))
}
