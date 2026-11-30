import { allV3Editorial } from '@/content'
import { V3Post } from '@/components/v3/V3Editorial'
export const generateMetadata = V3Post.generateMetadata
export default V3Post.default
export const dynamicParams = true

// Built ahead from Sanity; a page published later renders on its first visit and is then
// cached like the rest. A Sanity outage during the build only skips the prebuild.
export async function generateStaticParams() {
  try {
    return (await allV3Editorial('blog')).map(article => ({ slug: article.slug }))
  } catch {
    return []
  }
}
