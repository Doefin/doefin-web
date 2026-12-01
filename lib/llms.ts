import type { ToolGuide } from '@/content/tool-guide-types'
import type { V3Doc } from '@/content/docs-types'
import type { V3EditorialArticle } from '@/content/editorial-types'
import type { GlossaryTerm } from '@/content/types'
import { site } from './site'

export function renderLlms(terms: GlossaryTerm[], articles: V3EditorialArticle[] = [], docs: V3Doc[] = [], guides: ToolGuide[] = []) {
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

- [How difficulty markets work](${u('/product')}): the contract, the observation block and settlement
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

## Live data

- [Next Bitcoin difficulty adjustment](${u('/data/difficulty')}): the current estimate with its block, and the last 25 adjustments
- [Network hashrate](${u('/data/hashrate')}): estimates over 120, 144 and 2,016 blocks
- [Mining data](${u('/data')}): current readings and the last eight adjustments

## Calculators

- [Difficulty exposure](${u('/tools/difficulty-exposure')}): BTC production under your own difficulty scenarios
- [Fleet payback](${u('/tools/fleet-payback')}): payback as difficulty changes
- [Hosting cost](${u('/tools/hosting-effective-rate')}): effective cost per productive kWh
- [Hedge planner](${u('/tools/hedge-planner')}): expected production with and without a position in an open market

## Reference

- [Documentation](${u('/docs')}): contract mechanics, funding, trading and risks
- [Academy](${u('/academy')}): how difficulty adjustment works and what hashprice means
- [Glossary](${u('/glossary')}): mining difficulty and hashrate terms, defined once
- [Research](${u('/research')}): reports and datasets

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
