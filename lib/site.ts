// The trading app (doefin-frontend). Amplify sets NEXT_PUBLIC_TRADING_APP_URL per
// environment: https://app.doefin.com in production, https://app.staging.doefin.com in
// staging. doefin.com itself is this site.
export const tradingAppOrigin = new URL(process.env.NEXT_PUBLIC_TRADING_APP_URL || 'https://app.doefin.com').origin

export const site = {
  name: 'Doefin',
  url: 'https://doefin.com',
  appUrl: `${tradingAppOrigin}/markets`,
  tagline: 'Trade and hedge Bitcoin hashrate exposure',
  // Opens with the entity sentence decided on 1 Dec 2026. Organization, WebSite, llms.txt and the feed read it.
  description:
    'Trade and hedge Bitcoin hashrate exposure through markets on mining difficulty. Documentation, calculators and Bitcoin network data.',
  entity: 'Doefin',
  legalName: 'Doefin Ltd',
  registeredIn: 'Port Louis, Mauritius',
  addressLocality: 'Port Louis',
  addressCountry: 'MU',
  /** Markets on Base mainnet opened in September 2026. */
  liveSince: '2026-09',
  chain: 'Base',
  collateral: 'cbBTC',
  /** The shared inbox. Every contact link on the site uses it. */
  contactEmail: 'matteo@doefin.com',
  xUrl: 'https://x.com/doefinofficial',
  linkedinUrl: 'https://www.linkedin.com/company/doefin/',
  githubUrl: 'https://github.com/Doefin',
  // The Organization sameAs: the company's own public profiles. GitHub holds the open datasets.
  sameAs: ['https://x.com/doefinofficial', 'https://www.linkedin.com/company/doefin/', 'https://github.com/Doefin'],
} as const
