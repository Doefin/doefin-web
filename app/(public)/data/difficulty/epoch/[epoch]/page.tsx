import { EpochPage, epochMetadata } from '@/components/v3/data/EpochPage'
import { getAdjustments } from '@/lib/server/datasets'

export const generateMetadata = epochMetadata
export default EpochPage
// A new period gets its page on its first visit, before the next build lists it.
export const dynamicParams = true

// Every period is built ahead. If the dataset cannot be read at build time, pages render on demand.
export async function generateStaticParams() {
  const data = await getAdjustments()
  return (data?.rows ?? []).map(row => ({ epoch: String(row.epoch) }))
}
