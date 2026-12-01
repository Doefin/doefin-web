import { formatContentDate, visibleDates, type ContentDates } from '@/lib/content-dates'
import type { EditorialAuthor } from '@/content/editorial-types'
import { AuthorName } from './Byline'

/**
 * "Published 19 October 2026", "Last updated 1 December 2026" and "Reviewed …", each a
 * separate span so it sits inside the page's own meta line. The JSON-LD, Open Graph and
 * sitemap read the same dates through lib/content-dates.ts; check:dates finds these spans
 * by `data-date-kind` and compares them.
 */
/** With a `reviewer`, the review reads "Reviewed by <name> on <date>", or "Reviewed by <name>" when no review date shows. */
export function PageDates({ dates, style = 'long', reviewer }: { dates: ContentDates; style?: 'long' | 'short'; reviewer?: EditorialAuthor }) {
  const { published, updated, reviewed } = visibleDates(dates)
  const rows: { kind: string; label: string; iso: string }[] = []
  if (published) rows.push({ kind: 'published', label: 'Published', iso: published })
  if (updated) rows.push({ kind: 'updated', label: 'Last updated', iso: updated })
  if (reviewed) rows.push({ kind: 'reviewed', label: 'Reviewed', iso: reviewed })
  if (!rows.length && !reviewer) return null
  return <>
    {rows.map(({ kind, label, iso }) => <span key={kind} data-date-kind={kind}>{kind === 'reviewed' && reviewer ? <>Reviewed by <AuthorName author={reviewer} /> on</> : label} <time dateTime={iso}>{formatContentDate(iso, style)}</time></span>)}
    {reviewer && !reviewed && <span data-reviewer>Reviewed by <AuthorName author={reviewer} /></span>}
  </>
}
