/**
 * What is switched off for launch.
 *
 * Each entry is a page, or with `prefix` a whole section, that is not public for now. Nothing is
 * deleted: the Sanity documents and the code stay as they are. A page listed here returns 404,
 * and every list that links to pages leaves it out: the menu, topic hubs, related links, indexes,
 * the docs sidebar, the sitemap, the feed and llms.txt. To bring a page back, remove its line.
 *
 * Decided by the owner on 3 and 4 December 2026: Doefin publishes no forecast of its own, and
 * content we cannot stand behind waits until there is real material to replace it.
 * `npm run check:launch-scope` fails when a live page or source still links to one of these.
 */
export type OutOfScope = { path: string; prefix?: boolean; why: string }

export const OUT_OF_SCOPE: readonly OutOfScope[] = [
  { path: '/research', prefix: true, why: 'No research of our own to publish yet; the reports and the worked forecast example used sample data.' },
  { path: '/api/v3/research', prefix: true, why: 'The research API serves the same sample reports and an empty forecast archive.' },
  { path: '/methodology/difficulty-index', why: 'Describes a forecast product Doefin does not publish.' },
  { path: '/academy/why-forecasts-need-error-bars', why: 'Teaches forecast evaluation against an archive Doefin does not keep.' },
  { path: '/docs/methodology-and-evidence', why: 'Describes forecast evidence Doefin does not publish.' },
  { path: '/topics/methodology', why: 'A hub for forecast pages; most of its pages are switched off.' },
  { path: '/glossary/calibration', why: 'Forecast-evaluation vocabulary with no page on the site left to use it.' },
  { path: '/glossary/confidence-interval', why: 'Forecast-evaluation vocabulary with no page on the site left to use it.' },
  { path: '/prototype-review', why: 'Internal review page, not content for visitors.' },
]

/** The path of an internal link: no origin, query, fragment or trailing slash. */
export function pathOf(href: string): string {
  const path = href.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0]
  return path.length > 1 ? path.replace(/\/+$/, '') : path || '/'
}

/** The entry that switches this link's page off, if any. */
export function outOfScopeEntry(href: string): OutOfScope | undefined {
  const path = pathOf(href)
  return OUT_OF_SCOPE.find(entry => path === entry.path || (entry.prefix === true && path.startsWith(`${entry.path}/`)))
}

/** False for a page switched off above. External links are always live. */
export function isLive(href: string): boolean {
  if (/^https?:\/\//.test(href) && !/^https?:\/\/(?:www\.)?doefin\.com(?:[/?#]|$)/.test(href)) return true
  return !outOfScopeEntry(href)
}

/** The response a switched-off route handler sends: the same 404 as a missing page. */
export function outOfScopeResponse(): Response {
  return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' } })
}
