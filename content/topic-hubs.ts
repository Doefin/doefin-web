/**
 * Topic hubs, /topics/<slug>: every page on the site about one subject, grouped by kind.
 *
 * Hub slugs are Sanity topic slugs (permanent), so an article's topics place it on a hub
 * with no extra step. The other pages live in code or have no topics field, so their hubs
 * are assigned here, where a reviewer can see them. A topic created later in Sanity still
 * gets a hub, titled from its label, until it is given copy here.
 */
export type TopicHubCopy = { title: string; description: string; intro: string }

export const topicsIndexCopy: TopicHubCopy = {
  title: "Browse by topic",
  description: "Pages on doefin.com grouped by subject: mining difficulty, network hashrate, hashprice and difficulty markets.",
  intro: "Each topic page gathers what we publish on one subject: articles, lessons, calculators, data pages, docs and glossary terms.",
}

/** In reading order. Copy drafted by doefin-voice-writer; the markets hub's settlement and access wording awaits Matteo's review. */
export const topicHubs: Record<string, TopicHubCopy> = {
  difficulty: {
    title: "Bitcoin mining difficulty and adjustments",
    description: "Bitcoin mining difficulty adjusts every 2,016 blocks, about two weeks. Every adjustment since 2009 as open data, the next-adjustment estimate and its method.",
    intro: "Bitcoin mining difficulty adjusts every 2,016 blocks; at the same hashrate, a rise means less expected BTC production, all else equal. This page lists a lesson on how it adjusts, every adjustment since 2009 as open data, the next-adjustment estimate, the exposure calculator and the terms.",
  },
  hashrate: {
    title: "Bitcoin network hashrate",
    description: "Bitcoin network hashrate is estimated, not counted: a daily estimate since 2009 as open data, its method, how to read a hashrate chart, and its units.",
    intro: "Bitcoin network hashrate is not counted; it is estimated from difficulty and how fast blocks arrive. Here are a daily estimate since 2009 as open data with its method, an article on reading a hashrate chart honestly, and definitions of hashrate, exahash and terahash.",
  },
  "mining-economics": {
    title: "Hashprice and mining economics",
    description: "Hashprice, hosting costs and fleet payback: a lesson, an article, two calculators and their guides, and the terms for mining revenue and costs.",
    intro: "Hashprice is a miner's revenue per unit of hashrate per day, before costs such as power and hosting. Here are a lesson on hashprice, an article on testing a difficulty-growth assumption, the hosting cost and fleet payback calculators with guides, and the terms.",
  },
  methodology: {
    title: "Difficulty forecasts and methodology",
    description: "How a Bitcoin difficulty forecast is made and how to judge its error: the method, a guide to comparing accuracy and a worked calculation.",
    intro: "A difficulty forecast estimates the next adjustment from how fast blocks are arriving, so it carries an error. Here are the method, a lesson on error bars, a guide to comparing accuracy, a worked calculation on illustrative forecasts, and the terms.",
  },
  "difficulty-markets": {
    title: "Difficulty markets and hedging",
    description: "Doefin markets on Bitcoin mining difficulty: settlement, prices, risks, the open markets and the hedge planner. For professional investors only.",
    intro: "Doefin markets, for professional investors only, ask whether mining difficulty will be above a threshold at a specified block: Yes wins above it, No wins at or below. Here are settlement, prices, risks, the open markets, the hedge planner and a page for each reader.",
  },
}

/** A hub's copy, or a plain fallback for a Sanity topic that has none yet. */
export const hubCopy = (slug: string, label?: string): TopicHubCopy => topicHubs[slug] ?? {
  title: label ? label[0].toUpperCase() + label.slice(1) : slug,
  description: `Everything on Doefin about ${label ?? slug}: articles, data, calculators, docs and glossary terms.`,
  intro: `Everything on Doefin about ${label ?? slug}.`,
}

/**
 * Hubs for pages that carry no Sanity topics, by path. The first is the page's own hub,
 * the one its "More on" link goes to. Glossary terms are assigned by their browse topic.
 */
export const pageTopics: Record<string, string[]> = {
  // Docs: the ones that explain something; how-to-use-the-app pages stay in the docs.
  '/docs/bitcoin-mining-difficulty': ['difficulty'],
  '/docs/overview': ['difficulty-markets'],
  '/docs/how-settlement-works': ['difficulty-markets'],
  '/docs/prices-and-probability': ['difficulty-markets'],
  '/docs/risks-and-limitations': ['difficulty-markets'],
  '/docs/what-doefin-settles-on': ['difficulty-markets'],
  '/docs/collateral-tokens': ['difficulty-markets'],
  '/docs/smart-contracts': ['difficulty-markets'],
  '/docs/key-terms': ['difficulty-markets'],
  '/docs/your-first-trade': ['difficulty-markets'],
  '/docs/methodology-and-evidence': ['methodology'],
  // Guides and calculators
  '/academy/guides/difficulty-exposure': ['difficulty', 'mining-economics'],
  '/academy/guides/fleet-payback': ['mining-economics'],
  '/academy/guides/hosting-effective-rate': ['mining-economics'],
  '/tools/difficulty-exposure': ['difficulty', 'mining-economics'],
  '/tools/fleet-payback': ['mining-economics'],
  '/tools/hosting-effective-rate': ['mining-economics'],
  '/tools/hedge-planner': ['difficulty-markets', 'difficulty'],
  '/learn/difficulty-exposure': ['difficulty'],
  // Research and data
  '/research/difficulty-forecast-accuracy-2026': ['methodology'],
  '/research/observed-difficulty-adjustments': ['difficulty', 'methodology'],
  '/research/evaluating-a-forecast': ['methodology'],
  '/methodology/difficulty-index': ['methodology', 'difficulty'],
  '/data': ['difficulty', 'hashrate'],
  '/data/difficulty': ['difficulty'],
  '/data/hashrate': ['hashrate'],
  '/data/api': ['difficulty', 'hashrate'],
  '/methodology': ['difficulty', 'hashrate'],
  '/methodology/difficulty-adjustments': ['difficulty', 'methodology'],
  '/methodology/hashrate-estimates': ['hashrate', 'methodology'],
  '/methodology/next-adjustment-estimate': ['difficulty'],
  // Product and the people it is for
  '/product': ['difficulty-markets'],
  '/product/settlement': ['difficulty-markets'],
  '/markets': ['difficulty-markets'],
  '/for/mining-companies': ['difficulty-markets', 'mining-economics'],
  '/for/miners': ['difficulty-markets', 'mining-economics'],
  '/for/pools-and-hosting': ['difficulty-markets', 'mining-economics'],
  '/for/funds': ['difficulty-markets'],
  '/for/lenders': ['difficulty-markets'],
  '/for/investors': ['difficulty-markets'],
  '/for/media': ['difficulty'],
}

/** Glossary terms follow their browse topic; network terms split between difficulty and hashrate. */
const hashrateTerms = new Set(['hashrate', 'exahash', 'terahash'])
export function glossaryTopics(slug: string, browseTopic?: string): string[] {
  if (browseTopic === 'network') return [hashrateTerms.has(slug) ? 'hashrate' : 'difficulty']
  if (browseTopic === 'operations' || browseTopic === 'revenue') return ['mining-economics']
  if (browseTopic === 'uncertainty') return ['methodology']
  return []
}

/** Worked examples share their calculator's hubs. */
export const exampleTopics = (toolSlug: string) => pageTopics[`/tools/${toolSlug}`] ?? []
