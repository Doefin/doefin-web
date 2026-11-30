import type { Metadata } from 'next'

/**
 * One switch for search indexing, read at build time.
 *
 * NEXT_PUBLIC_SITE_INDEXING=on is set on the production deployment only, at cutover.
 * Every other build (staging, previews, local) keeps the whole site out of search:
 * noindex meta tags, an X-Robots-Tag header on every response (next.config.mjs),
 * robots.txt Disallow: / and an empty sitemap. NEXT_PUBLIC_ means the value is fixed
 * into the build, so the header, robots.txt, the sitemap and the meta tags always agree.
 */
export const indexingEnabled = process.env.NEXT_PUBLIC_SITE_INDEXING === 'on'

/** Pages that stay out of search even in production. */
export const unindexedPaths = [
  '/invite',           // personal invite links
  '/newsletter',       // until a real newsletter exists
  '/prototype-review', // internal QA page, 404 in production
  '/resources',        // noindex before this switch existed; kept as it was
  '/data/scoreboard',  // until it scores real estimator records
] as const

export const isIndexablePath = (path: string) =>
  indexingEnabled && !unindexedPaths.some(page => path === page || path.startsWith(page + '/'))

/** The robots meta for a page. seo() applies it, so pages rarely call this directly. */
export function robotsFor(path: string): Metadata['robots'] {
  if (isIndexablePath(path)) return { index: true, follow: true }
  return { index: false, follow: indexingEnabled }
}
