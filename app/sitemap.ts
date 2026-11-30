import type { MetadataRoute } from 'next'
import { allGlossary, allGuides, allV3Docs, allV3Editorial } from '@/content'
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

  const entries: { path: string; lastModified?: Date; languages?: Record<string, string> }[] = [
    ...homes.map(path => ({ path, languages: homeLanguages })),
    ...v3Routes.map(route => ({ path: `/${route.path}` })),
    ...['/docs', '/glossary', '/blog', '/academy'].map(path => ({ path })),
    ...docs.map(doc => ({ path: `/docs/${doc.slug}`, lastModified: date(doc.reviewedAt) })),
    ...glossary.map(term => ({ path: `/glossary/${term.slug}`, lastModified: date(term.updatedAt) })),
    ...[...blog, ...academy].map(article => ({ path: `/${article.kind}/${article.slug}`, lastModified: date(article.reviewedAt ?? article.publishedAt) })),
    ...guides.map(({ slug, guide }) => ({ path: `/academy/guides/${slug}`, lastModified: date(guide.article.publishedAt) })),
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
