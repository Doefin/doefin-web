/** Public project identifiers, never credentials. Shared by website and migration. */
export const sanityProjectId = 'yzvr33lo'
export const sanityDataset = 'production'
export const sanityApiVersion = '2025-02-19'
/**
 * Published reads are cached and tagged. Sanity's publish webhook calls /api/revalidate,
 * which expires the tag at the origin at once. Five minutes is also the CDN's s-maxage:
 * Amplify's CloudFront cannot be purged from here, so it bounds how long a published
 * edit takes to reach every visitor, and covers a missed webhook. Draft preview never
 * uses this cache.
 */
export const sanityCacheTag = 'sanity'
export const sanityRevalidateSeconds = 300
export const sanityFetchCache: RequestInit = { next: { revalidate: sanityRevalidateSeconds, tags: [sanityCacheTag] } }
// Optional navigation and FAQ reads must not hold up the rest of a page.
export const sanityOptionalContentTimeoutMs = 2_000
export const glossaryQuery = `*[_type == "glossaryTerm"] | order(term asc){
  _id, "slug": slug.current, term, shortDef, aliases, body, browseTopic, domain,
  "seeAlso": seeAlso[]->slug.current, faq[]{q, a}, updatedAt
}`
