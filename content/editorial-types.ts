/** Published editorial view model. Source seeds remain in v3-editorial.ts. */
import type { Author } from './authors'

export type EditorialTopic = { slug: string; label: string }
/** An author or reviewer as a byline shows it: `url` is a team page for a person who has one. */
export type EditorialAuthor = Pick<Author, 'slug' | 'kind' | 'name'> & Partial<Pick<Author, 'url'>> & { jobTitle?: string }
export type V3EditorialArticle = {
  kind: 'blog' | 'academy'
  slug: string
  title: string
  author?: EditorialAuthor
  reviewedBy?: EditorialAuthor
  summary: string
  topics: EditorialTopic[]
  /** Derived labels retained for library search; never used to construct URLs. */
  tags: string[]
  sections: { id: string; heading: string; paragraphs: string[] }[]
  sortOrder: number
  reviewedAt?: string
  publishedAt?: string
  updatedAt?: string
  reviewDateSource?: string
}
