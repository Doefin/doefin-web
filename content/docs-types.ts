import type { v3DocGroups } from './docs-contract'
import type { EditorialAuthor } from './editorial-types'
export type V3Doc = {
  slug: string
  title: string
  summary: string
  group: typeof v3DocGroups[number]
  sortOrder: number
  reviewedAt?: string
  publishedAt?: string
  updatedAt?: string
  author?: EditorialAuthor
  reviewedBy?: EditorialAuthor
  reviewDateSource?: 'legacy-shared-review-date'
  sections: { id: string; title: string; paragraphs?: string[]; steps?: string[]; definitions?: { term: string; definition: string }[] }[]
  optionalLinks?: { href: string; label: string }[]
  related: string[]
}
