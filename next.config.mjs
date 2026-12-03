// Each deployment reads only its own backend: staging builds set DOFIN_API_BASE_URL
// to the staging API, production to the production API. lib/environment.ts reads
// the same variable for the app code.
const apiOrigin = new URL(process.env.DOFIN_API_BASE_URL || 'https://api.doefin.com').origin
const isDev = process.env.NODE_ENV === 'development'
// The trading app for this environment (lib/site.ts reads the same variable).
const tradingAppOrigin = new URL(process.env.NEXT_PUBLIC_TRADING_APP_URL || 'https://app.doefin.com').origin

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
      // The old trading-app docs (doefin-frontend app/docs) map to their pages here.
      ...Object.entries({
        'understanding-markets/how-markets-work': '/docs/overview',
        'understanding-markets/bitcoin-difficulty': '/docs/bitcoin-mining-difficulty',
        'getting-started/connecting-wallet': '/docs/connecting-a-wallet',
        'getting-started/getting-collateral': '/docs/getting-collateral',
        'getting-started/split-and-merge-basics': '/docs/managing-positions',
        'trading-mechanics/your-first-trade': '/docs/your-first-trade',
        'trading-mechanics/prices-and-probability': '/docs/prices-and-probability',
        'trading-mechanics/split-and-merge': '/docs/managing-positions',
        'trading/market-vs-limit-orders': '/docs/market-vs-limit-orders',
        'trading/order-management': '/docs/order-management',
        'portfolio/managing-positions': '/docs/managing-positions',
        'portfolio/redeeming-positions': '/docs/redeeming-positions',
        'advanced/collateral-tokens': '/docs/collateral-tokens',
        'advanced/cross-collateral-trading': '/docs/collateral-tokens',
        'technical/smart-contracts': '/docs/smart-contracts',
        'technical/conditional-token-framework': '/docs/smart-contracts',
      }).map(([old, destination]) => ({ source: `/docs/${old}`, destination, permanent: true })),
      // The legal pages moved here from the app.
      { source: '/terms-of-use', destination: '/terms', permanent: true },
      // Periods have pages of their own, /data/difficulty/epoch/<n>; their index is the difficulty history.
      { source: '/data/difficulty/epoch', destination: '/data/difficulty#recent', permanent: true },
      // The funds and desks page took a shorter, plainer address with the audience pages' rebuild.
      { source: '/for/institutions', destination: '/for/funds', permanent: true },
      // Blog tag pages became topic hubs, which list every kind of page on the subject. The
      // methodology hub is switched off for launch (lib/launch-scope.ts); its tag goes to the methods.
      { source: '/blog/tag/methodology', destination: '/methodology', permanent: false },
      { source: '/blog/tag/:slug', destination: '/topics/:slug', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      // Language homepages use their language codes (lib/languages.ts).
      { source: '/spn', destination: '/es', permanent: true },
      { source: '/por', destination: '/pt-br', permanent: true },
      { source: '/chin', destination: '/zh-hans', permanent: true },
      // No newsletter yet: its demo page is gone, and the articles are the nearest thing to it.
      { source: '/newsletter', destination: '/blog', permanent: false },
      // The resource library and the learning overview listed the same pages; one remains.
      { source: '/resources', destination: '/learn', permanent: true },
      // The old site's geo-block notice belongs to the trading app, which shows it.
      { source: '/not-available', destination: `${tradingAppOrigin}/not-available`, permanent: true },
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
