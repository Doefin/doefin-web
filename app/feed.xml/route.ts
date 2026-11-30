import { allV3Editorial, allV3Reports } from '@/content'
import { renderEditorialFeed } from '@/lib/editorial-feed'
// Cached for five minutes, like the Sanity reads it is built from (content/sanity/config.ts).
export const revalidate = 300
export async function GET() {
  return new Response(renderEditorialFeed(await allV3Editorial('blog'), await allV3Reports()), {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  })
}
