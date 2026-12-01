/**
 * The cutover stamp: every dated document without a publication date gets the day the site
 * went public, because that is the day it was first published (lib/content-dates.ts).
 * Shared by the public preview (scripts/stamp-publish-dates.mjs) and the authenticated
 * Studio run (studio/scripts/publish-dates.mjs). Keep in step with studio/publishDates.ts.
 */
export const datedTypes = { editorialArticle: '', docPage: '', researchReport: '', researchMethodology: '', toolGuide: 'article.' }

export const isDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value

/** `stamp`: documents (published or draft) to give `date`. `earlier`: ones that already claim an earlier date, to review by hand. */
export function planFor(docs, date) {
  const stamp = [], earlier = []
  for (const doc of docs) {
    const prefix = datedTypes[doc._type]
    if (prefix === undefined) continue
    const current = prefix ? doc.article?.publishedAt : doc.publishedAt
    if (!current) stamp.push({ id: doc._id, rev: doc._rev, type: doc._type, field: `${prefix}publishedAt` })
    else if (current < date) earlier.push({ id: doc._id, type: doc._type, publishedAt: current })
  }
  return { stamp, earlier }
}

/** The --date argument: required, a real calendar date, and not in the future. */
export function cutoverDate(argv) {
  const date = argv.find(arg => arg.startsWith('--date='))?.slice(7)
  if (!isDate(date)) throw new Error('Pass the day the site went public: --date=YYYY-MM-DD')
  if (date > new Date().toISOString().slice(0, 10)) throw new Error(`--date=${date} is in the future; nothing can have been published then.`)
  return date
}
