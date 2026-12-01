import type { MetadataRoute } from 'next'
import { allGlossary, allGuides, allV3Docs, allV3Editorial, allV3Reports, getV3Methodology, EXAMPLES, teamWithPages } from '@/content'
import { sitemapLastModified } from '@/lib/content-dates'
import { allHubs } from '@/content/graph'
import { getLandingHistory } from '@/lib/server/landing-history'
import { indexingEnabled, isIndexablePath } from '@/lib/indexing'
import { homeAlternates, languages } from '@/lib/languages'
import { site } from '@/lib/site'
import { v3Routes } from '@/lib/v3-routes'

// Rebuilt hourly, so pages published in Sanity appear without a deploy.
export const revalidate = 3600

const url = (path: string) => `${site.url}${path === '/' ? '' : path}`
const date = (value?: string) => (value && !Number.isNaN(Date.parse(value)) ? new Date(value) : undefined)

/** Empty unless the indexing switch is on (lib/indexing.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled) return []

  const homeLanguages = Object.fromEntries(Object.entries(homeAlternates).map(([tag, path]) => [tag, url(path)]))
  const homes = ['/', ...Object.values(languages).map(language => language.path).filter(path => path !== '/')]

  const [glossary, docs, blog, academy, guides] = await Promise.all([
    allGlossary(), allV3Docs(), allV3Editorial('blog'), allV3Editorial('academy'), allGuides(),
  ])
  // Newer reads: a failure costs their lastmod, never the whole sitemap.
  const [reports, methodology, history, team, hubs] = await Promise.all([
    allV3Reports().catch(() => []), getV3Methodology('difficulty-index').catch(() => null), getLandingHistory().catch(() => null), teamWithPages().catch(() => []), allHubs().catch(() => []),
  ])
  // A data series changes only at a difficulty adjustment, so that is its lastmod (and the Dataset's dateModified).
  const latestAdjustment = history?.points.at(-1)?.date
  const adjusted = latestAdjustment ? new Date(latestAdjustment) : undefined

  // Dated entries come first: the de-duplication below keeps the first entry for a path.
  const entries: { path: string; lastModified?: Date; languages?: Record<string, string> }[] = [
    ...docs.map(doc => ({ path: `/docs/${doc.slug}`, lastModified: sitemapLastModified(doc) })),
    // The glossary's `updatedAt` is its review date; it moves into the date model with its own migration.
    ...glossary.map(term => ({ path: `/glossary/${term.slug}`, lastModified: date(term.updatedAt) })),
    ...[...blog, ...academy].map(article => ({ path: `/${article.kind}/${article.slug}`, lastModified: sitemapLastModified(article) })),
    ...guides.map(({ slug, guide }) => ({ path: `/academy/guides/${slug}`, lastModified: sitemapLastModified(guide.article) })),
    ...reports.map(report => ({ path: `/research/${report.slug}`, lastModified: sitemapLastModified(report) })),
    ...(methodology ? [{ path: '/methodology/difficulty-index', lastModified: sitemapLastModified(methodology) }] : []),
    ...EXAMPLES.map(example => ({ path: `/tools/${example.toolSlug}/example/${example.slug}`, lastModified: sitemapLastModified(example) })),
    ...['/data', '/data/difficulty', '/data/hashrate'].map(path => ({ path, lastModified: adjusted })),
    ...(team.length ? ['/team', ...team.map(member => `/team/${member.slug}`)].map(path => ({ path })) : []),
    ...['/topics', ...hubs.map(hub => `/topics/${hub.slug}`)].map(path => ({ path })),
    ...homes.map(path => ({ path, languages: homeLanguages })),
    ...v3Routes.map(route => ({ path: `/${route.path}` })),
    ...['/docs', '/glossary', '/blog', '/academy'].map(path => ({ path })),
  ]

  const seen = new Set<string>()
  return entries
    .filter(entry => isIndexablePath(entry.path) && !seen.has(entry.path) && seen.add(entry.path))
    .map(({ path, lastModified, languages: alternates }) => ({
      url: url(path),
      ...(lastModified ? { lastModified } : {}),
      ...(alternates ? { alternates: { languages: alternates } } : {}),
    }))
}
