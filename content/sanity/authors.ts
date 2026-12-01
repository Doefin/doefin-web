/**
 * Every author or reviewer reference fetches these fields, so each byline can tell whether
 * the name links to a team page (content/team-contract.ts) without a second read.
 */
export const authorProjection = `{_id,_type,slug,kind,name,url,jobTitle,portrait,shortBio,showOnTeam,sameAs}`
