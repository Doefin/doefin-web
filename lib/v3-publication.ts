/** Presentation policy only. Indexing is switched in lib/indexing.ts. */

export type NavigationItem = { label: string; href: string }
type NavigationSection = { label: string; items: readonly NavigationItem[] }
type NavigationFeature = { kicker: string; title: string; description: string; item: NavigationItem }
export type NavigationGroup = {
  id: string
  label: string
  description: string
  sections: readonly NavigationSection[]
  feature: NavigationFeature
}

const marketOverview = { label: 'Difficulty markets overview', href: '/product' }
const difficultyCalculator = { label: 'Difficulty exposure calculator', href: '/tools/difficulty-exposure' }
const research = { label: 'Research', href: '/research' }
const workedExample = { label: 'Worked production example', href: '/learn/difficulty-exposure' }
const miningCompanies = { label: 'Mining companies', href: '/for/mining-companies' }

export const navigationGroups: readonly NavigationGroup[] = [
  {
    id: 'product',
    label: 'Product',
    description: 'Markets, settlement and documentation',
    sections: [
      { label: 'How it works', items: [
        marketOverview,
        { label: 'How settlement works', href: '/product/settlement' },
        { label: 'Open markets', href: '/markets' },
        { label: 'Risks and limitations', href: '/docs/risks-and-limitations' },
      ] },
      { label: 'Reference and company', items: [
        { label: 'Documentation', href: '/docs' },
        { label: 'Diligence', href: '/diligence' },
        { label: 'About Doefin', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ] },
    ],
    feature: { kicker: 'Start here', title: 'How difficulty markets work', description: 'Read the contract basics and what a position can cover.', item: marketOverview },
  },
  {
    id: 'who',
    label: 'Who it is for',
    description: 'Mining, capital and ecosystem',
    sections: [
      { label: 'Mining', items: [
        miningCompanies,
        { label: 'Independent miners', href: '/for/miners' },
        { label: 'Pools and hosting', href: '/for/pools-and-hosting' },
      ] },
      { label: 'Capital', items: [
        { label: 'Funds and desks', href: '/for/funds' },
        { label: 'Lenders and banks', href: '/for/lenders' },
      ] },
      { label: 'Ecosystem', items: [
        { label: 'Media and data', href: '/for/media' },
        { label: 'Investors', href: '/for/investors' },
      ] },
    ],
    feature: { kicker: 'For mining operators', title: 'What difficulty takes from your fleet', description: 'See the BTC a difficulty rise takes, and what a position could offset.', item: miningCompanies },
  },
  {
    id: 'tools',
    label: 'Tools',
    description: 'Difficulty, hosting and fleet calculators',
    sections: [
      { label: 'Calculators', items: [
        difficultyCalculator,
        { label: 'Hosting costs calculator', href: '/tools/hosting-effective-rate' },
        { label: 'Fleet payback calculator', href: '/tools/fleet-payback' },
        { label: 'Hedge planner', href: '/tools/hedge-planner' },
        { label: 'All calculators', href: '/tools' },
      ] },
    ],
    feature: { kicker: 'Start with your fleet', title: 'Estimate BTC production', description: 'Compare expected production at different difficulty levels.', item: difficultyCalculator },
  },
  {
    id: 'data',
    label: 'Data & research',
    description: 'Open datasets, research and methods',
    sections: [
      { label: 'Data and methods', items: [
        { label: 'Open data', href: '/data' },
        { label: 'Difficulty history', href: '/data/difficulty' },
        { label: 'Hashrate history', href: '/data/hashrate' },
        { label: 'Data API', href: '/data/api' },
        { label: 'Methodology', href: '/methodology' },
      ] },
      { label: 'Research', items: [research] },
    ],
    feature: { kicker: 'Explore the evidence', title: 'Bitcoin mining research', description: 'Read the findings and the methods behind them.', item: research },
  },
  {
    id: 'learn',
    label: 'Learn',
    description: 'Guides, articles and glossary',
    sections: [
      { label: 'Guides and examples', items: [
        { label: 'Learning overview', href: '/learn' },
        workedExample,
        { label: 'Academy', href: '/academy' },
        { label: 'Calculator guides', href: '/academy#guides' },
      ] },
      { label: 'Reference', items: [
        { label: 'Articles', href: '/blog' },
        { label: 'Topics', href: '/topics' },
        { label: 'Mining glossary', href: '/glossary' },
        { label: 'All resources', href: '/resources' },
      ] },
    ],
    feature: { kicker: 'Start with an example', title: 'Expected BTC production', description: 'See what happens to expected production when difficulty changes.', item: workedExample },
  },
]

/** One menu on every page: learning, data and research pages included. */
export function navigationShortcuts(): readonly NavigationItem[] {
  return [{ ...marketOverview, label: 'Difficulty markets' }, { ...difficultyCalculator, label: 'Difficulty calculator' }]
}

/** Generates reviewable canonical destinations without changing current routes. */
export function plannedCanonicalPath(href: string): string | null {
  if (!/^\/v[1234](?:\/|[?#]|$)/.test(href)) return null
  const unversioned = href.replace(/^\/v[1234](?=\/|[?#]|$)/, '')
  if (unversioned === '' || unversioned.startsWith('?') || unversioned.startsWith('#')) return '/' + unversioned
  return unversioned
}
