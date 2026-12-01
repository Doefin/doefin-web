import { hasTeamPage, isTeamPortrait } from '../team-contract'
import type { TeamMember, TeamWork } from '../team-types'

type Row = Record<string, unknown>
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const strings = (v: unknown) => (Array.isArray(v) ? v.filter(text) : [])
const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined)

/** Where each content type lives on the site. */
function hrefFor(work: Row): string | undefined {
  const slug = work.slug
  if (!text(slug)) return
  switch (work._type) {
    case 'editorialArticle': return work.kind === 'blog' || work.kind === 'academy' ? `/${work.kind}/${slug}` : undefined
    case 'docPage': return `/docs/${slug}`
    case 'toolGuide': return `/academy/guides/${slug}`
    case 'researchReport': return `/research/${slug}`
    case 'researchMethodology': return `/methodology/${slug}`
  }
}

/** People in the author profiles, with what each wrote or reviewed. Malformed optional fields are dropped, not fatal. */
export function parseTeam(value: unknown): TeamMember[] {
  if (!Array.isArray(value)) throw new Error('Sanity team response is not an array')
  return value.flatMap((input: unknown): TeamMember[] => {
    if (!input || typeof input !== 'object') return []
    const row = input as Row
    if (row._type !== 'authorProfile' || row.kind !== 'person' || !text(row.slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) || !text(row.name)) return []
    const works = (Array.isArray(row.works) ? row.works : []).flatMap((item: unknown): TeamWork[] => {
      if (!item || typeof item !== 'object') return []
      const work = item as Row
      const href = hrefFor(work)
      const title = text(work.title) ? work.title : text(work.guideTitle) ? work.guideTitle : work._type === 'researchMethodology' ? 'How to assess a difficulty forecast' : undefined
      if (!href || !title) return []
      const changed = date(work.updatedAt) ?? date(work.guideUpdatedAt) ?? date(work.publishedAt) ?? date(work.guidePublishedAt) ?? date(work.reviewedAt)
      return [{ title, href, role: work.authorRef === row._id ? 'author' : 'reviewer', ...(changed ? { date: changed } : {}) }]
    }).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.title.localeCompare(b.title))
    return [{
      slug: row.slug, name: row.name, hasPage: hasTeamPage(row),
      ...(text(row.jobTitle) ? { jobTitle: row.jobTitle } : {}),
      ...(isTeamPortrait(row.portrait) ? { portrait: row.portrait } : {}),
      ...(text(row.shortBio) ? { shortBio: row.shortBio } : {}),
      bio: strings(row.bio), knowsAbout: strings(row.knowsAbout),
      sameAs: strings(row.sameAs).filter(url => url.startsWith('https://')),
      order: typeof row.order === 'number' ? row.order : 100,
      works,
    }]
  }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}
