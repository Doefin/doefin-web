import 'server-only'
import { cache } from 'react'
import { sanityApiVersion, sanityDataset, sanityProjectId, sanityFetchCache, sanityOptionalContentTimeoutMs } from './config'
import { parseTeam } from './team-parse'

const workTypes = ['editorialArticle', 'docPage', 'toolGuide', 'researchReport', 'researchMethodology']
export const teamQuery = `*[_type == "authorProfile" && kind == "person"]{_id,_type,slug,kind,name,jobTitle,portrait,shortBio,bio,knowsAbout,order,showOnTeam,sameAs,
  "works":*[_type in ${JSON.stringify(workTypes)} && (author._ref == ^._id || reviewedBy._ref == ^._id)]{_type,kind,"slug":slug.current,title,"guideTitle":article.title,"authorRef":author._ref,"reviewerRef":reviewedBy._ref,publishedAt,updatedAt,reviewedAt,"guidePublishedAt":article.publishedAt,"guideUpdatedAt":article.updatedAt}}`

async function read(timeoutMs: number) {
  const url = new URL(`https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}`)
  url.searchParams.set('query', teamQuery); url.searchParams.set('perspective', 'published')
  const response = await fetch(url, { ...sanityFetchCache, signal: AbortSignal.timeout(timeoutMs) })
  if (!response.ok) throw new Error(`Sanity team content unavailable (${response.status})`)
  return parseTeam((await response.json()).result)
}

/** Everyone in the author profiles, listed or not. The team pages read this. */
export const allTeam = cache(async () => read(10_000))
/** Only the people who have a page. */
export const teamWithPages = async () => (await allTeam()).filter(member => member.hasPage)
export const getTeamMember = async (slug: string) => (await teamWithPages()).find(member => member.slug === slug)
/** For pages that only link to team pages (home, About): an outage costs the links, never the page. */
export const teamPageSlugs = cache(async (): Promise<string[]> => {
  try { return (await read(sanityOptionalContentTimeoutMs)).filter(member => member.hasPage).map(member => member.slug) } catch { return [] }
})
