// Each deployment reads only its own backend: staging builds set DOFIN_API_BASE_URL
// to the staging API, production to the production API. lib/environment.ts reads
// the same variable for the app code.
const apiOrigin = new URL(process.env.DOFIN_API_BASE_URL || 'https://api.doefin.com').origin
const isDev = process.env.NODE_ENV === 'development'

// Report-only for now: violations show in the browser console and nothing is
// blocked. Enforce it once a release has run without reports. No nonces, because
// nonces force every page to render per request and these pages are meant to be cached.
// Sanity Studio (/studio) is excluded: it loads its own scripts and services.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = [
  // No preload yet: leaving the preload list takes months, so add it only once
  // every doefin.com subdomain is HTTPS-only.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()' },
]

// The indexing switch (lib/indexing.ts). While it is off, which is everywhere except
// production after cutover, every response carries noindex, not only HTML pages.
const indexingEnabled = process.env.NEXT_PUBLIC_SITE_INDEXING === 'on'
const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Render unmatched URLs with a standalone 404.
  experimental: { globalNotFound: true },
  // PostHog is proxied through our own origin so ad-blockers — heavy on a crypto
  // audience — do not drop analytics. Mirrors the trading app's configuration.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/:path((?!studio(?:/|$)).*)', headers: [{ key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy }] },
      ...(indexingEnabled
        ? [{ source: '/api/:path*', headers: noindex }, { source: '/studio/:path*', headers: noindex }]
        : [{ source: '/:path*', headers: noindex }]),
    ]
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
