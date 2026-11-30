import { allV3Editorial } from '@/content'
import { V3Lesson } from '@/components/v3/V3Editorial'
export const generateMetadata = V3Lesson.generateMetadata
export default V3Lesson.default
export const dynamicParams = true

// Built ahead from Sanity; a page published later renders on its first visit and is then
// cached like the rest. A Sanity outage during the build only skips the prebuild.
export async function generateStaticParams() {
  try {
    return (await allV3Editorial('academy')).map(article => ({ slug: article.slug }))
  } catch {
    return []
  }
}
