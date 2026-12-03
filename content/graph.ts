import { cache } from 'react'
import { allAudiences, allGuides, allV3Docs, allV3Editorial, allV3Reports, allV3Topics, dataMethods, EXAMPLES, getV3Methodology, TOOLS } from '.'
import { termsIn } from '@/lib/terms'
import { isLive } from '@/lib/launch-scope'
import { exampleTopics, glossaryTopics, hubCopy, pageTopics, topicHubs } from './topic-hubs'
import type { GlossaryTerm } from './types'

/**
 * The link graph is derived from the same snapshots as the rendered pages. No frozen
 * module-level snapshot or hand-maintained "related" lists.
 *
 * Why this exists: every `<NextLinks>` on the site passed a hardcoded array, and
 * between all 27 call sites they resolved to about ten hub URLs already in the
 * nav. Every glossary page ended with the same three links; both blog posts ended
 * with the same three. No article linked to another article, and no glossary term
 * linked back to a page that used it. The arrow ran one way, prose down into the
 * glossary, and stopped there.
 *
 * Every page that explains something is a node: articles, lessons, research, docs,
 * guides, calculators, worked examples, data pages, methodology, audience and product
 * pages. Each carries the glossary terms it mentions and its topic hubs
 * (content/topic-hubs.ts), and relatedness is computed from those two.
 */

export type RefKind = 'post' | 'academy' | 'research' | 'methodology' | 'doc' | 'guide' | 'tool' | 'example' | 'data' | 'audience' | 'product'

export type Ref = {
  kind: RefKind
  slug: string
  href: string
  title: string
  summary: string
  publishedAt?: string
  /** Topic hub slugs; the first is the page's own hub. */
  topics: string[]
  terms: string[]
}

/** How a link to each kind is labelled, so a reader knows what shape of page it is. */
export const KIND_LABEL: Record<RefKind, string> = {
  post: 'Article', academy: 'Lesson', research: 'Research', methodology: 'Methodology', doc: 'Docs', guide: 'Guide',
  tool: 'Calculator', example: 'Worked example', data: 'Data', audience: 'Who it is for', product: 'Product',
}

/** Pages whose text lives in a component rather than content: title and one line each. */
const STATIC_REFS: Omit<Ref, 'topics' | 'terms'>[] = [
  { kind: 'data', slug: 'difficulty', href: '/data/difficulty', title: 'Bitcoin difficulty history', summary: 'Every Bitcoin difficulty adjustment since January 2009, free to download as CSV or JSON under CC BY 4.0, with key figures and the live estimate.' },
  { kind: 'data', slug: 'hashrate', href: '/data/hashrate', title: 'Bitcoin hashrate history', summary: 'A daily estimate of Bitcoin network hashrate since January 2009, over 144 and 2,016 blocks, free to download under CC BY 4.0.' },
  { kind: 'data', slug: 'api', href: '/data/api', title: 'Free Bitcoin difficulty data, no key', summary: 'Stable URLs for the open datasets as CSV and JSON, with examples in curl, Python and JavaScript.' },
  { kind: 'product', slug: 'product', href: '/product', title: 'A market on Bitcoin difficulty', summary: 'What decides a Doefin market outcome, when difficulty is observed and how collateral and payouts work.' },
  { kind: 'product', slug: 'settlement', href: '/product/settlement', title: 'How a difficulty market settles', summary: 'Move the difficulty at the specified block and see which side wins and when the market settles.' },
  { kind: 'product', slug: 'markets', href: '/markets', title: 'Open difficulty markets', summary: 'The markets open now, with their thresholds, blocks and prices.' },
  { kind: 'tool', slug: 'hedge-planner', href: '/tools/hedge-planner', title: 'Hedge planner', summary: 'Estimate your BTC production and compare it with an open difficulty market before you review a position.' },
  { kind: 'example', slug: 'evaluating-a-forecast', href: '/research/evaluating-a-forecast', title: 'Calculate forecast error', summary: 'Work out absolute error and mean absolute error on five synthetic forecasts, then check the CSV.' },
  { kind: 'guide', slug: 'difficulty-exposure-tutorial', href: '/learn/difficulty-exposure', title: 'Tutorial: estimate difficulty exposure', summary: 'Four steps and an annotated example, with the exposure calculator loaded.' },
]

const textOf = (...parts: (string | undefined | string[])[]) => parts.flat().filter((part): part is string => typeof part === 'string')

/** Every page in the graph, with the glossary terms it mentions and its hubs. Memoised per render. */
export const allRefs = cache(async (terms: GlossaryTerm[]): Promise<Ref[]> => {
  // Each source can fail on its own; a missing source costs its links, never the page.
  const [blog, academy, reports, methodology, docs, guides] = await Promise.all([
    allV3Editorial('blog').catch(() => []), allV3Editorial('academy').catch(() => []), allV3Reports().catch(() => []),
    getV3Methodology('difficulty-index').catch(() => undefined), allV3Docs().catch(() => []), allGuides().catch(() => []),
  ])
  const scan = (blocks: Parameters<typeof termsIn>[0]) => termsIn(blocks, terms)
  const topicsFor = (href: string) => pageTopics[href] ?? []

  const editorial: Ref[] = [...blog, ...academy].map(p => ({
    kind: p.kind === 'blog' ? 'post' : 'academy', slug: p.slug, href: `/${p.kind}/${p.slug}`, title: p.title, summary: p.summary,
    publishedAt: p.publishedAt, topics: p.topics.map(topic => topic.slug),
    terms: scan(p.sections.flatMap(section => [{ heading: section.heading }, ...section.paragraphs])),
  }))
  const research: Ref[] = reports.map(r => ({
    kind: 'research', slug: r.slug, href: `/research/${r.slug}`, title: r.title, summary: r.summary, publishedAt: r.publishedAt,
    topics: topicsFor(`/research/${r.slug}`), terms: scan(r.sections.flatMap(section => [{ heading: section.heading }, ...section.paragraphs])),
  }))
  const method: Ref[] = methodology ? [{
    kind: 'methodology', slug: 'difficulty-index', href: '/methodology/difficulty-index', title: 'How to assess a difficulty forecast',
    summary: 'Why block pace informs an estimate, and how to assess the calculation, range and evidence behind it.',
    topics: topicsFor('/methodology/difficulty-index'), terms: scan(methodology.sections.flatMap(section => [{ heading: section.heading }, ...section.paragraphs])),
  }] : []
  const dataMethodRefs: Ref[] = dataMethods.map(m => ({
    kind: 'methodology', slug: m.slug, href: `/methodology/${m.slug}`, title: m.title, summary: m.summary,
    topics: topicsFor(`/methodology/${m.slug}`), terms: scan(m.sections.flatMap(section => [{ heading: section.heading }, ...section.paragraphs, ...(section.list ?? [])])),
  }))
  const docRefs: Ref[] = docs.map(d => ({
    kind: 'doc', slug: d.slug, href: `/docs/${d.slug}`, title: d.title, summary: d.summary,
    topics: topicsFor(`/docs/${d.slug}`), terms: scan(d.sections.flatMap(section => textOf(section.paragraphs, section.steps))),
  }))
  const guideRefs: Ref[] = guides.map(({ slug, guide }) => ({
    kind: 'guide', slug, href: `/academy/guides/${slug}`, title: guide.article.title, summary: guide.article.summary,
    topics: topicsFor(`/academy/guides/${slug}`), terms: scan(textOf(guide.whatItIs, guide.whoFor, guide.howToUse)),
  }))
  const tools: Ref[] = TOOLS.map(t => ({ kind: 'tool', slug: t.slug, href: `/tools/${t.slug}`, title: t.title, summary: t.summary, topics: topicsFor(`/tools/${t.slug}`), terms: scan(textOf(t.summary, t.lede)) }))
  const examples: Ref[] = EXAMPLES.map(e => ({ kind: 'example', slug: e.slug, href: `/tools/${e.toolSlug}/example/${e.slug}`, title: e.title, summary: e.summary, publishedAt: e.publishedAt, topics: exampleTopics(e.toolSlug), terms: scan(textOf(e.summary, e.body)) }))
  const audiences: Ref[] = allAudiences().map(a => ({ kind: 'audience', slug: a.slug, href: `/for/${a.slug}`, title: a.navLabel, summary: a.seo.description, topics: topicsFor(`/for/${a.slug}`), terms: scan(textOf(a.subhead)) }))
  const statics: Ref[] = STATIC_REFS.map(r => ({ ...r, topics: topicsFor(r.href), terms: scan([r.summary]) }))

  // A page switched off for launch (lib/launch-scope.ts) is never a link target, and loses its hubs.
  return [...editorial, ...research, ...method, ...dataMethodRefs, ...docRefs, ...guideRefs, ...tools, ...examples, ...audiences, ...statics]
    .filter(ref => isLive(ref.href))
    .map(ref => ({ ...ref, topics: ref.topics.filter(topic => isLive(`/topics/${topic}`)) }))
})

/** Reading order when several kinds compete for a short list: explanation before reference. */
const KIND_ORDER: RefKind[] = ['post', 'academy', 'research', 'guide', 'methodology', 'example', 'doc', 'tool', 'data', 'product', 'audience']

/**
 * The inversion: which pages use each glossary term.
 *
 * This is the missing return leg. It also gives each of the 19 near-identical
 * glossary pages a block of content unique to it, which is the real thin-content
 * exposure today.
 */
export async function usedBy(slug: string, terms: GlossaryTerm[]): Promise<Ref[]> {
  return (await allRefs(terms))
    .filter((r) => r.terms.includes(slug))
    .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.title.localeCompare(b.title))
}

/**
 * Relatedness, stated so it can be argued with.
 *
 * Shared glossary terms are weighted above shared topics because terms are what this
 * site actually computes from the text; a topic is a coarser label a person assigned.
 * Both overlaps are normalised (shared / sqrt(|a| x |b|)), so a long page that mentions
 * every term does not outrank a short page about exactly the same subject.
 *
 * Anything scoring zero is dropped rather than padded. A block labelled "related"
 * that backfills with the newest posts routinely is not related, which is a
 * credibility cost on a research site for no gain. Two honest links beat three
 * padded ones. At most one link of each kind, so a reader is offered a different
 * shape of thing rather than three more of what they are already reading.
 */
const overlap = (a: string[], b: string[]) => {
  const shared = a.filter((x) => b.includes(x)).length
  return shared ? shared / Math.sqrt(a.length * b.length) : 0
}

export async function related(ref: Ref, terms: GlossaryTerm[], n = 3): Promise<Ref[]> {
  const scored = (await allRefs(terms))
    .filter((r) => r.href !== ref.href)
    // Audience and product pages are about a reader or the product, not a term: they need a shared topic.
    .filter((r) => !(r.kind === 'audience' || r.kind === 'product') || r.topics.some((t) => ref.topics.includes(t)))
    .map((r) => ({ ref: r, score: 2 * overlap(r.terms, ref.terms) + overlap(r.topics, ref.topics) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || KIND_ORDER.indexOf(a.ref.kind) - KIND_ORDER.indexOf(b.ref.kind) || a.ref.title.localeCompare(b.ref.title))
  const out: Ref[] = []
  const kinds = new Set<RefKind>([ref.kind])
  for (const { ref: r } of scored) {
    if (kinds.has(r.kind)) continue
    kinds.add(r.kind)
    out.push(r)
    if (out.length >= n) break
  }
  return out
}

/** Find a ref by href, so a route can look itself up without rebuilding one. */
export const refFor = async (href: string, terms: GlossaryTerm[]): Promise<Ref | undefined> => (await allRefs(terms)).find((r) => r.href === href)

/** The hubs: the ones with copy here, then any Sanity topic created since, titled from its label. */
export async function allHubs(): Promise<{ slug: string; title: string; description: string; intro: string }[]> {
  const topics = await allV3Topics().catch(() => [])
  const slugs = [...Object.keys(topicHubs), ...topics.map(topic => topic.slug).filter(slug => !(slug in topicHubs))].filter(slug => isLive(`/topics/${slug}`))
  return slugs.map(slug => ({ slug, ...hubCopy(slug, topics.find(topic => topic.slug === slug)?.label) }))
}

/** The page's own hub, for its "Topic:" link. */
export function hubFor(ref: Pick<Ref, 'topics'>): { href: string; title: string } | undefined {
  const slug = ref.topics.find(topic => isLive(`/topics/${topic}`))
  return slug ? { href: `/topics/${slug}`, title: hubCopy(slug).title } : undefined
}

/** Everything on one hub, grouped for the page. Glossary terms are listed by their browse topic. */
export async function hubContents(slug: string, terms: GlossaryTerm[]) {
  const refs = (await allRefs(terms)).filter((r) => r.topics.includes(slug))
  const pick = (...kinds: RefKind[]) => refs.filter((r) => kinds.includes(r.kind)).sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || a.title.localeCompare(b.title))
  return {
    groups: [
      { id: 'read', title: 'Articles and lessons', items: pick('post', 'academy') },
      { id: 'data', title: 'Data and research', items: pick('data', 'research', 'methodology') },
      { id: 'tools', title: 'Calculators and guides', items: pick('tool', 'guide', 'example') },
      { id: 'docs', title: refs.some((r) => r.kind === 'product') ? 'How Doefin markets work' : 'Docs', items: pick('product', 'doc') },
      { id: 'audiences', title: 'Who it is for', items: pick('audience') },
    ].filter((group) => group.items.length),
    glossary: terms.filter((t) => glossaryTopics(t.slug, t.browseTopic).includes(slug)).sort((a, b) => a.term.localeCompare(b.term)),
  }
}

/** The glossary term's "where to go next": pages that use it, related terms, its hub and the glossary. */
export async function nextLinksForTerm(slug: string, terms: GlossaryTerm[]): Promise<{ href: string; label: string; note: string }[]> {
  const term = terms.find((t) => t.slug === slug)
  const uses = (await usedBy(slug, terms)).slice(0, 2)
  const seeAlso = (term?.seeAlso ?? [])
    .map((s) => terms.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .slice(0, 2 - uses.length)
  const hub = term ? hubFor({ topics: glossaryTopics(term.slug, term.browseTopic) }) : undefined

  return [
    ...uses.map((u) => ({ href: u.href, label: u.title, note: u.summary })),
    ...seeAlso.map((t) => ({ href: `/glossary/${t.slug}`, label: t.term, note: t.shortDef })),
    ...(hub ? [{ href: hub.href, label: `Topic: ${hub.title}`, note: hubCopy(hub.href.slice('/topics/'.length)).description }] : []),
    { href: '/glossary', label: 'Glossary', note: 'Short definitions of mining, network and forecast terms.' },
  ]
}
