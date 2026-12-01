import type { EditorialAuthor } from './editorial-types'

/** Something a person wrote or reviewed, as their team page lists it. */
export type TeamWork = { title: string; href: string; role: 'author' | 'reviewer'; date?: string }

export type TeamMember = {
  slug: string
  name: string
  /** Whether /team/<slug> exists (content/team-contract.ts). */
  hasPage: boolean
  jobTitle?: string
  portrait?: string
  shortBio?: string
  bio: string[]
  knowsAbout: string[]
  sameAs: string[]
  order: number
  works: TeamWork[]
}

export type { EditorialAuthor }
