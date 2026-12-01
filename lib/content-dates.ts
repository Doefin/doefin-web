/**
 * One date model for every dated page.
 *
 * - `publishedAt`: the day the piece first became public on doefin.com. Nothing is public
 *   before cutover, so existing content has none until scripts/stamp-publish-dates.mjs runs
 *   on cutover day; after that, Studio stamps it on a document's first publish.
 * - `updatedAt`: the day of the last substantive change, stamped by Studio's "Publish as
 *   update". A typo fix or a re-read is not one.
 * - `reviewedAt`: the day someone last checked the piece. Readers see it, but it is never
 *   treated as a change: it does not feed `dateModified`, Open Graph or the sitemap.
 *
 * The visible dates, the JSON-LD, Open Graph and the sitemap all read these through the
 * functions below, so the four cannot disagree. `npm run check:dates` holds them to it.
 */
export type ContentDates = { publishedAt?: string; updatedAt?: string; reviewedAt?: string }

const isDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value

/** The last substantive change: the later of `publishedAt` and `updatedAt`. Never `reviewedAt`. */
export function lastChangedAt(dates: ContentDates): string | undefined {
  const changes = [dates.publishedAt, dates.updatedAt].filter(isDate).sort()
  return changes.at(-1)
}

/**
 * What a reader sees. "Last updated" only when it is after the publication date, and
 * "Reviewed" only when the review came after the last change, so no line repeats another.
 */
export function visibleDates(dates: ContentDates) {
  const published = isDate(dates.publishedAt) ? dates.publishedAt : undefined
  const updated = isDate(dates.updatedAt) && (!published || dates.updatedAt > published) ? dates.updatedAt : undefined
  const changed = lastChangedAt(dates)
  const reviewed = isDate(dates.reviewedAt) && (!changed || dates.reviewedAt > changed) ? dates.reviewedAt : undefined
  return { published, updated, reviewed }
}

/** `datePublished` and `dateModified` for Article, TechArticle and Dataset nodes. */
export function datesJsonLd(dates: ContentDates): { datePublished?: string; dateModified?: string } {
  const { published } = visibleDates(dates)
  const changed = lastChangedAt(dates)
  return { ...(published ? { datePublished: published } : {}), ...(changed ? { dateModified: changed } : {}) }
}

/** Open Graph `article:published_time` and `article:modified_time`, through `seo()`. */
export function datesOpenGraph(dates: ContentDates): { publishedTime?: string; modifiedTime?: string } {
  const { datePublished, dateModified } = datesJsonLd(dates)
  return { ...(datePublished ? { publishedTime: datePublished } : {}), ...(dateModified ? { modifiedTime: dateModified } : {}) }
}

/** The sitemap `lastmod`: the last substantive change, or nothing. A review never moves it. */
export function sitemapLastModified(dates: ContentDates): Date | undefined {
  const changed = lastChangedAt(dates)
  return changed ? new Date(`${changed}T00:00:00Z`) : undefined
}

/** "19 October 2026", or "19 Oct 2026" when short, read in UTC so the server's zone never shifts a day. */
export function formatContentDate(iso: string, style: 'long' | 'short' = 'long') {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: style, year: 'numeric', timeZone: 'UTC' })
}

/** The one date a card shows: the latest of updated, published or reviewed, with its label. */
export function cardDate(dates: ContentDates): { label: 'Updated' | 'Published' | 'Reviewed'; iso: string } | undefined {
  const { published, updated, reviewed } = visibleDates(dates)
  if (reviewed) return { label: 'Reviewed', iso: reviewed }
  if (updated) return { label: 'Updated', iso: updated }
  if (published) return { label: 'Published', iso: published }
  return undefined
}
