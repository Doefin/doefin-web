import { allV3Topics } from '@/content'
import { V3Tag } from '@/components/v3/V3Editorial'
export const generateMetadata = V3Tag.generateMetadata
export default V3Tag.default
export const dynamicParams = true

// Built ahead from Sanity, as the article routes are; without this list Next renders
// every tag page on each request.
export async function generateStaticParams() {
  try {
    return (await allV3Topics()).map(topic => ({ tag: topic.slug }))
  } catch {
    return []
  }
}
