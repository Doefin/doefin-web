/**
 * Team pages double as author pages: one URL per person, /team/<slug>.
 *
 * A person's page, and every link to it, exists only when all of these hold (the rule in
 * content/authors.ts): they chose to be listed (`showOnTeam`), the photo is a real one on
 * this site, the bio and job title are filled in, and at least one public profile URL is
 * set. Until then their name still shows on what they wrote, without a link.
 */
export const teamPath = (slug: string) => `/team/${slug}`

/** Portraits are served from this site: the CSP's img-src 'self' blocks cdn.sanity.io. */
export const isTeamPortrait = (value: unknown): value is string =>
  typeof value === 'string' && /^\/images\/v3\/team\/[a-z0-9-]+\.(?:webp|jpg|jpeg|png)$/.test(value)

export const shortBioLimit = 300

export type TeamGateInput = {
  kind?: unknown
  showOnTeam?: unknown
  portrait?: unknown
  jobTitle?: unknown
  shortBio?: unknown
  sameAs?: unknown
}

const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0

/** Whether this profile has a public team page. */
export function hasTeamPage(profile: TeamGateInput): boolean {
  return profile.kind === 'person'
    && profile.showOnTeam === true
    && isTeamPortrait(profile.portrait)
    && text(profile.jobTitle)
    && text(profile.shortBio) && profile.shortBio.length <= shortBioLimit
    && Array.isArray(profile.sameAs) && profile.sameAs.some(url => typeof url === 'string' && url.startsWith('https://'))
}
