import { allV3Docs } from '@/content'
export { generateMetadata } from '@/components/v3/V3DocPage'
export { default } from '@/components/v3/V3DocPage'
export const dynamicParams = true

// Built ahead from Sanity; a page published later renders on its first visit and is then
// cached like the rest. A Sanity outage during the build only skips the prebuild.
export async function generateStaticParams() {
  try {
    return (await allV3Docs()).map(doc => ({ slug: doc.slug }))
  } catch {
    return []
  }
}
