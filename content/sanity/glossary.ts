import 'server-only'
import { cache } from 'react'
import { draftMode } from 'next/headers'
import { glossaryQuery, sanityApiVersion, sanityDataset, sanityFetchCache, sanityProjectId } from './config'
import { parseGlossary } from './parse'
import { isLive } from '@/lib/launch-scope'

/** One coherent snapshot per server render, with no local fallback. Public reads use the
 * origin API and the explicit published perspective, cached under the 'sanity' tag:
 * publishing, unpublishing or adding a term shows after Sanity's webhook expires the tag.
 */
export const allGlossary = cache(async () => {
  // No request at build time (generateStaticParams): that is a published read.
  let preview = false
  try { preview = (await draftMode()).isEnabled } catch { preview = false }
  const token = preview ? process.env.SANITY_API_READ_TOKEN : undefined
  if (preview && !token) throw new Error('Sanity draft preview is not configured')
  const url = new URL(`https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}`)
  url.searchParams.set('query', glossaryQuery)
  url.searchParams.set('perspective', preview ? 'drafts' : 'published')
  const response = await fetch(url, {
    // Draft preview reads live drafts; published reads share the tagged cache.
    ...(preview ? { cache: 'no-store' as const } : sanityFetchCache), signal: AbortSignal.timeout(10000),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) throw new Error(`Sanity glossary unavailable (${response.status})`)
  const data = await response.json()
  // Terms switched off for launch (lib/launch-scope.ts) are not linked or listed anywhere.
  return parseGlossary(data.result, preview).filter(term => isLive(`/glossary/${term.slug}`))
})

export const getGlossary = async (slug: string) => (await allGlossary()).find(t => t.slug === slug)
