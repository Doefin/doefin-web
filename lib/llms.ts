import type { ToolGuide } from '@/content/tool-guide-types'
import type { V3Doc } from '@/content/docs-types'
import type { V3EditorialArticle } from '@/content/editorial-types'
import type { GlossaryTerm } from '@/content/types'
import { site } from './site'
import { blockNumber, DATA_REPO, DATASET_PAGES, doiUrl, rawUrl, wikidataUrl } from './datasets'
import type { DataPackage, Manifest } from './server/datasets'

export function renderLlms(terms: GlossaryTerm[], articles: V3EditorialArticle[] = [], docs: V3Doc[] = [], guides: ToolGuide[] = [], datasets: { pkg: DataPackage; manifest: Manifest } | null = null) {
  const u = (path: string) => `${site.url}${path}`

  const glossary = terms
    .map((t) => `- [${t.term}](${u(`/glossary/${t.slug}`)}): ${t.shortDef}`)
    .join('\n')

  const markdownText = (value: string) => value.replace(/[\r\n]+/g, ' ').replace(/([\\`*_[\]<>])/g, '\\$1')
  const today = new Date().toISOString().slice(0, 10)
  const body = `# ${site.name}

> ${site.description}

## Key facts (as of ${today})

- What it is: markets on Bitcoin mining difficulty. Each market asks whether difficulty will be above a threshold at a set block. Yes wins above the threshold; No wins at or below it.
- Who may use it: professional investors only. Nothing here is investment advice.
- Company: ${site.legalName}, registered in ${site.registeredIn}.
- Chain and collateral: Base mainnet; positions are backed by ${site.collateral} locked in the contract.
- Live since: September 2026.
- Contact: ${site.contactEmail}

## Product

- [How difficulty markets work](${u('/product')}): the contract, the specified block and settlement
- [How settlement works](${u('/product/settlement')}): worked outcomes either side of a threshold
- [For mining companies](${u('/for/mining-companies')}): what a difficulty rise takes from a fleet, and what a position could offset
- [For independent miners](${u('/for/miners')}): a view on difficulty as a position, with its payout and its loss
- [For pools and hosting](${u('/for/pools-and-hosting')}): what difficulty takes from your clients, and a pilot with a few of them
- [For funds and desks](${u('/for/funds')}): a price as a probability, liquidity, collateral and costs
- [For lenders and banks](${u('/for/lenders')}): how difficulty changes a borrower's production against its repayments
- [For media and data](${u('/for/media')}): the latest adjustment and the current estimate, ready to cite
- [For investors](${u('/for/investors')}): what Doefin is building and how it measures progress
- [Open markets](${u('/markets')}): open difficulty markets with threshold, block and indicative Yes and No prices
- [Diligence](${u('/diligence')}): company, contracts, oracle, collateral, audit status and risks in one place
- [About Doefin](${u('/about')}): who runs Doefin and how to reach the team

## Open datasets

Free datasets for research, published by Doefin Research under CC BY 4.0. They are rebuilt every day from block headers downloaded from the Bitcoin peer-to-peer network, never from Doefin's own systems.${datasets ? ` Current files: block ${blockNumber(datasets.manifest.as_of_block.height)}, ${datasets.manifest.as_of_block.time}.` : ''}

${datasets ? datasets.pkg.resources.map(resource => `- [${resource.title}](${u(DATASET_PAGES[resource.name])}): ${resource.description} CSV: ${rawUrl(`data/${resource.name}.csv`)} JSON: ${rawUrl(`data/${resource.name}.json`)}`).join('\n') : `- [Bitcoin difficulty history](${u('/data/difficulty')}): every difficulty adjustment since January 2009\n- [Bitcoin hashrate history](${u('/data/hashrate')}): a daily network hashrate estimate since January 2009`}
- [Every difficulty period](${u('/data/difficulty')}): one dated page per period at ${u('/data/difficulty/epoch/<n>')}, from period 0 (January 2009)
- [Data API](${u('/data/api')}): stable file URLs with no key, examples in curl, Python and JavaScript
- [Methodology](${u('/methodology')}): how each column is computed, with versions and the code
- Repository: ${DATA_REPO.url}
${datasets ? `- Zenodo record and DOI: ${doiUrl(datasets.pkg.conceptDoi)}` : ''}
${datasets?.pkg.wikidata ? `- Wikidata: ${wikidataUrl(datasets.pkg.wikidata)}` : ''}
${datasets ? `- Cite as: Doefin Research (${datasets.pkg.created.slice(0, 4)}). ${datasets.pkg.title} [Data set]. Zenodo. ${doiUrl(datasets.pkg.conceptDoi)}` : ''}

## Live estimates

- [The next difficulty adjustment](${u('/data/difficulty#next-adjustment')}): a live projection from the pace of blocks so far, with its block. [Formula and limits](${u('/methodology/next-adjustment-estimate')}): current difficulty × 600 ÷ average block time this period, with no range and no cap
- [Network hashrate](${u('/data/hashrate#live')}): live estimates over 120, 144 and 2,016 blocks

## Calculators

- [Difficulty exposure](${u('/tools/difficulty-exposure')}): BTC production under your own difficulty scenarios
- [Fleet payback](${u('/tools/fleet-payback')}): payback as difficulty changes
- [Hosting cost](${u('/tools/hosting-effective-rate')}): effective cost per productive kWh
- [Hedge planner](${u('/tools/hedge-planner')}): expected production with and without a position in an open market

## Reference

- [Documentation](${u('/docs')}): contract mechanics, funding, trading and risks
- [Academy](${u('/academy')}): how difficulty adjustment works and what hashprice means
- [Glossary](${u('/glossary')}): mining difficulty and hashrate terms, defined once

## Languages

The homepage is also published in [Spanish](${u('/es')}), [Brazilian Portuguese](${u('/pt-br')}) and [Simplified Chinese](${u('/zh-hans')}). Other pages are in English.

## Educational articles

${articles.map(article => `- [${article.title}](${u(`/${article.kind}/${article.slug}`)}): ${article.summary}`).join('\n')}

## Documentation pages

${docs.map(doc => `- [${markdownText(doc.title)}](${u(`/docs/${doc.slug}`)}): ${markdownText(doc.summary)}`).join('\n')}

## Calculator guides

${guides.map(({slug,guide}) => `- [${markdownText(guide.article.title)}](${u(`/academy/guides/${slug}`)}): ${markdownText(guide.article.summary)}`).join('\n')}

## Definitions

Each definition is the short form published on the glossary page.

${glossary}
`

  return body
}
