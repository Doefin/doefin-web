import { PrototypeReview } from '@/components/v3/PrototypeReview'
import { notFound } from 'next/navigation'
import { seo } from '@/lib/seo'
import { indexingEnabled } from '@/lib/indexing'
import { isLive } from '@/lib/launch-scope'

export const metadata = { ...seo({ title: 'Prototype journey review', description: 'Review the six-stage website prototype and inspect optional local interaction labels.', path: '/prototype-review' }) }

// Internal QA page: it exists on staging and previews, never in production.
export default function Page() {
  if (indexingEnabled || !isLive('/prototype-review')) notFound()
  return <PrototypeReview />
}
