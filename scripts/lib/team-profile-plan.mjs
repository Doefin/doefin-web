import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * The team-page fields for each person's author profile, from the approved homepage copy
 * (dictionaries/en/landing.json) and scripts/fixtures/team-profiles.json. Fills missing
 * fields only, so an edit made in Studio is never overwritten. Shared by the public preview
 * (scripts/seed-team-profiles.mjs) and the authenticated run (studio/scripts/team-profiles.mjs).
 */
export function desiredProfiles(root) {
  const copy = JSON.parse(readFileSync(resolve(root, 'dictionaries/en/landing.json'), 'utf8'))
  const seed = JSON.parse(readFileSync(resolve(root, 'scripts/fixtures/team-profiles.json'), 'utf8'))
  return Object.entries(seed).filter(([slug]) => !slug.startsWith('_')).map(([slug, row]) => {
    const jobTitle = copy[row.role], shortBio = copy[row.bio]
    if (typeof jobTitle !== 'string' || typeof shortBio !== 'string') throw new Error(`Missing homepage copy for ${slug}: ${row.role}, ${row.bio}`)
    const urls = (row.sameAs ?? []).filter(url => typeof url === 'string' && url.startsWith('https://'))
    return { slug, fields: { jobTitle, shortBio, portrait: row.portrait, order: row.order, showOnTeam: true, ...(urls.length ? { sameAs: urls } : {}) } }
  })
}

/** One patch per profile document (published or draft) that is missing any desired field. */
export function planFor(docs, desired) {
  const bySlug = new Map(desired.map(item => [item.slug, item.fields]))
  return docs.flatMap(doc => {
    const fields = bySlug.get(doc.slug)
    if (!fields || doc.kind !== 'person') return []
    const missing = Object.fromEntries(Object.entries(fields).filter(([key]) => doc[key] === undefined || doc[key] === null || (Array.isArray(doc[key]) && !doc[key].length)))
    return Object.keys(missing).length ? [{ id: doc._id, rev: doc._rev, slug: doc.slug, set: missing }] : []
  })
}
