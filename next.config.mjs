// The indexing switch (lib/indexing.ts). While it is off, which is everywhere except
// production after cutover, every response carries noindex, not only HTML pages.
const indexingEnabled = process.env.NEXT_PUBLIC_SITE_INDEXING === 'on'
const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Render unmatched URLs with a standalone 404.
  experimental: { globalNotFound: true },
  // PostHog is proxied through our own origin so ad-blockers — heavy on a crypto
  // audience — do not drop analytics. Mirrors the trading app's configuration.
  skipTrailingSlashRedirect: true,
  async headers() {
    return indexingEnabled
      ? [{ source: '/api/:path*', headers: noindex }, { source: '/studio/:path*', headers: noindex }]
      : [{ source: '/:path*', headers: noindex }]
  },
  async redirects() {
    return [
      // English lives at the root; /en was a copy of the homepage.
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/', destination: '/', permanent: true },
      // One address per page: /path/ goes to /path. skipTrailingSlashRedirect (above)
      // turns off Next's own redirect for PostHog's sake, so /ingest/ is left alone.
      { source: '/:path((?!ingest(?:/|$)).+)/', destination: '/:path', permanent: true },
      // Invite links (/?ref=CODE, built on this site's address by the API) open the
      // invite page, whose Enter app button carries the code into the trading app.
      // Next passes the query string through: /?ref=CODE becomes /invite?ref=CODE.
      { source: '/', has: [{ type: 'query', key: 'ref' }], destination: '/invite', permanent: false },
      { source: '/v3', destination: '/', permanent: true },
      { source: '/v3/:path*', destination: '/:path*', permanent: true },
    ]
  },
  async rewrites() {
    return [
      { source: '/ingest/static/:path*', destination: 'https://eu-assets.i.posthog.com/static/:path*' },
      { source: '/ingest/:path*', destination: 'https://eu.i.posthog.com/:path*' },
    ]
  },
}
export default nextConfig
