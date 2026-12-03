import 'server-only'
import { cache } from 'react'
import { sanityApiVersion, sanityDataset, sanityProjectId, sanityFetchCache } from './config'
import { parseEditorial } from './editorial-parse'
import type { V3EditorialArticle } from '../editorial-types'
import { authorProjection } from './authors'
import { isLive } from '@/lib/launch-scope'

export const editorialQuery = `{
  "topics": *[_type == "topic"]{_id,_type,"slug":slug.current,label},
  "articles": *[_type == "editorialArticle"]{_id,_type,kind,"slug":slug.current,title,summary,sortOrder,reviewedAt,publishedAt,updatedAt,reviewDateSource,
    "author":author->${authorProjection},"reviewedBy":reviewedBy->${authorProjection},sections[]{id,heading,paragraphs},topics[]->{_id,_type,"slug":slug.current,label}}
}`
/** Published-only, origin API, per-render memoization, no fallback/cache. Optional
 * website preview remains glossary-only; editorial drafts are never requested. */
export const editorialSnapshot = cache(async () => {
  const url = new URL(`https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}`)
  url.searchParams.set('query', editorialQuery); url.searchParams.set('perspective', 'published')
  const response = await fetch(url, { ...sanityFetchCache, signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`Sanity editorial content unavailable (${response.status})`)
  return parseEditorial((await response.json()).result)
})
// Pages switched off for launch (lib/launch-scope.ts) leave every list at the source.
export const allV3Editorial = async (kind: V3EditorialArticle['kind']) => (await editorialSnapshot()).articles
  .filter(article => article.kind === kind && isLive(`/${kind}/${article.slug}`))
  .map(article => ({ ...article, topics: article.topics.filter(topic => isLive(`/topics/${topic.slug}`)) }))
export const getV3Editorial = async (kind: V3EditorialArticle['kind'], slug: string) => (await allV3Editorial(kind)).find(article => article.slug === slug)
export const allV3Topics = async () => (await editorialSnapshot()).topics.filter(topic => isLive(`/topics/${topic.slug}`))
export const getV3Topic = async (slug: string) => (await allV3Topics()).find(topic => topic.slug === slug)
export const allV3EditorialTopics = async () => {
  const articles = await allV3Editorial('blog')
  return [...new Map(articles.flatMap(article => article.topics).map(topic => [topic.slug, topic])).values()]
}
export const allV3EditorialTags = async () => (await allV3EditorialTopics()).map(topic => topic.label)
