import { allGlossary } from '@/content'
export { default, generateMetadata } from '@/components/v3/pages/GlossaryTermPage'
export const dynamicParams = true

// Built ahead from Sanity; a page published later renders on its first visit and is then
// cached like the rest. A Sanity outage during the build only skips the prebuild.
export async function generateStaticParams() {
  try {
    return (await allGlossary()).map(term => ({ slug: term.slug }))
  } catch {
    return []
  }
}
