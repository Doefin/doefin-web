import { isSafeDocsHref } from '../docs-contract'
import type { EditorialAuthor } from '../editorial-types'
import { hasTeamPage, teamPath } from '../team-contract'

const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const slug = (v: unknown): v is string => text(v) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)
const publicId = (v: unknown) => text(v) && !/^(drafts|versions)\./.test(v)

/**
 * A dereferenced author or reviewer, or undefined when it is missing, unpublished or
 * malformed: a byline is never worth failing the page over. A person's name links only to
 * their team page, and only once that page exists; an organisation keeps its own site path.
 */
export function parseAuthorRef(value: unknown): EditorialAuthor | undefined {
  if (!value || typeof value !== 'object') return
  const row = value as Record<string, unknown>
  if (!publicId(row._id) || row._type !== 'authorProfile' || !slug(row.slug) || !text(row.name) || (row.kind !== 'person' && row.kind !== 'organization')) return
  const page = hasTeamPage(row)
  return {
    slug: row.slug, kind: row.kind, name: row.name,
    ...(page ? { url: teamPath(row.slug) } : row.kind === 'organization' && isSafeDocsHref(row.url) ? { url: row.url as string } : {}),
    ...(page && text(row.jobTitle) ? { jobTitle: row.jobTitle } : {}),
  }
}
