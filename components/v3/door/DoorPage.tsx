import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'
import { FaqData } from '@/components/content/FAQ'
import { allAudiences, getAudience } from '@/content'
import { jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { audienceProof } from '@/lib/server/audience-proof'
import { getLandingHistory } from '@/lib/server/landing-history'
import { DataSeries } from '../DataDetail'
import { getDifficultyAnalytics } from '@/lib/bitcoin-analytics'
import { difficultyFreshness } from '@/lib/bitcoin-analytics-contract'
import { exposureDefaults } from '@/lib/exposure'
import { dateLong, int } from '@/lib/format'
import type { AudiencePage } from '@/content/audience-types'
import { BorrowerCoverage, CopyCitation, FleetShortfall, PoolExposure, PriceView, ViewPosition, type DoorDifficulty } from './DoorWidgets'
import { Arrow } from '../Arrow'
import styles from '../audience.module.css'

type Params = { audience: string }

export const generateStaticParams = (): Params[] => allAudiences().map(page => ({ audience: page.slug }))

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const page = getAudience((await params).audience)
  if (!page) notFound()
  return seo({ title: page.seo.title, description: page.seo.description, path: `/for/${page.slug}` })
}

const section = 'mt-14 sm:mt-16'
const h2 = 'text-2xl font-extrabold tracking-[-0.025em] sm:text-[28px]'
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-highlight'
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(2)}%`

type History = Awaited<ReturnType<typeof getLandingHistory>>
type Analytics = Awaited<ReturnType<typeof getDifficultyAnalytics>>

/** Media: the latest adjustment and the current estimate, each with its block, and a line to cite. */
function MediaFigure({ history, analytics }: { history: History; analytics: Analytics }) {
  const last = history?.points.at(-1)
  const next = analytics.status === 'available' && difficultyFreshness(analytics.data) === 'current' ? analytics.data : null
  if (!last) return <div role="status" className="rounded-panel border border-caution/30 bg-surface/25 p-5 sm:p-7"><p className="text-sm font-semibold text-body">Data delayed.</p><p className="mt-2 text-xs leading-relaxed text-subtle">The latest adjustment could not be read from the data API. This page shows no substitute values.</p></div>
  const citation = `Bitcoin mining difficulty changed by ${signed(last.changePct)} at block ${int(last.height)} on ${dateLong(last.date)}. Source: Doefin Research, doefin.com/data/difficulty.`
  return <div className="grid gap-4 lg:grid-cols-3">
    <div className="rounded-xl border border-white/10 bg-ink/40 p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Latest adjustment</p><p className="tabular mt-2 text-3xl font-extrabold tracking-[-0.03em] text-highlight">{signed(last.changePct)}</p><p className="mt-1 text-xs leading-relaxed text-subtle">Block {int(last.height)}, <time dateTime={last.date}>{dateLong(last.date)}</time>. {last.difficultyT ? `Difficulty ${last.difficultyT.toFixed(2)}T.` : ''}</p></div>
    <div className="rounded-xl border border-white/10 bg-ink/40 p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">Current estimate for the next one</p>{next ? <><p className="tabular mt-2 text-3xl font-extrabold tracking-[-0.03em] text-body">{signed(next.next_difficulty_pct_changes * 100)}</p><p className="mt-1 text-xs leading-relaxed text-subtle">At block {int(next.next_difficulty_adjustment_block_height)}, expected around <time dateTime={new Date(next.next_adjustment_timestamp * 1000).toISOString()}>{dateLong(new Date(next.next_adjustment_timestamp * 1000).toISOString())}</time>. A simple projection from the pace of blocks so far, read at block {int(next.current_block_height)}. <Link href="/methodology/next-adjustment-estimate" className="font-semibold text-highlight underline underline-offset-4">How it is computed</Link>.</p></> : <p className="mt-2 text-sm text-subtle">Data delayed. No estimate is shown.</p>}</div>
    <CopyCitation text={citation} />
    <p className="text-xs leading-relaxed text-subtle lg:col-span-3">Every adjustment since 2009 is in an open dataset: <Link href="/data/difficulty" className="font-semibold text-highlight underline underline-offset-4">Bitcoin difficulty history</Link>, free to download under CC BY 4.0 and citable with a DOI.</p>
  </div>
}

function Widget({ page, difficulty, history, analytics }: { page: AudiencePage; difficulty: DoorDifficulty; history: History; analytics: Analytics }) {
  switch (page.widget?.kind) {
    case 'fleet-shortfall': return <FleetShortfall difficulty={difficulty} />
    case 'view-position': return <ViewPosition difficulty={difficulty} />
    case 'pool-exposure': return <PoolExposure difficulty={difficulty} />
    case 'price-view': return <PriceView difficulty={difficulty} />
    case 'borrower-coverage': return <BorrowerCoverage difficulty={difficulty} />
    case 'media-figure': return <><MediaFigure history={history} analytics={analytics} /><div className="mt-6"><DataSeries metric="difficultyT" history={history} /></div></>
    default: return null
  }
}

/**
 * One page per persona: their situation in their words, one small interactive piece on
 * their own numbers, how a market works, why they can check it, their questions, and
 * links to the tools and pages that carry the detail.
 */
export default async function DoorPage({ params }: { params: Promise<Params> }) {
  const page = getAudience((await params).audience)
  if (!page) notFound()
  const [history, analytics] = await Promise.all([getLandingHistory(), getDifficultyAnalytics()])
  const proof = page.proof ? await audienceProof(page.proof, history) : null
  const live = analytics.status === 'available' && difficultyFreshness(analytics.data) === 'current' ? analytics.data : null
  const difficulty: DoorDifficulty = live ? { diffT: Math.round(live.current_difficulty / 1e10) / 100, live: true, block: live.current_block_height } : { diffT: exposureDefaults.diffT, live: false }
  const path = `/for/${page.slug}`
  return <Container className="pb-14 pt-6 sm:pb-20 sm:pt-8">
    <BreadcrumbData items={[{ name: page.navLabel, href: path }]} />
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'WebPage', name: page.seo.title, description: page.seo.description, url: `${site.url}${path}`, audience: { '@type': 'BusinessAudience', audienceType: page.audienceType }, publisher: publisherRef })} />
    <Link href="/#who-its-for" className="inline-flex min-h-10 items-center text-xs font-semibold text-subtle hover:text-body">← Who Doefin is for</Link>

    <header className={`mt-4 grid gap-8 lg:items-end lg:gap-14 ${proof ? 'lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]' : ''}`}>
      <div>
        <p className={styles.eyebrow}>{page.eyebrow}</p>
        <h1 className={styles.title}>{page.h1}</h1>
        <p className={styles.intro}>{page.subhead}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={page.primaryCta.href} data-v3-cta={page.primaryCta.cta} data-v3-placement="hero" className={`inline-flex min-h-12 items-center gap-3 rounded-lg bg-brandAction px-5 text-sm font-bold text-white hover:bg-brandAction/90 ${focus}`}>{page.primaryCta.label}<Arrow className="h-4 w-4" /></Link>
          <Link href={page.secondaryCta.href} className={`inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-highlight hover:underline ${focus}`}>{page.secondaryCta.label}</Link>
        </div>
      </div>
      {proof && <aside aria-labelledby="proof-label" className="rounded-panel border border-white/10 bg-surface/40 p-6 sm:p-7">
        <p className="tabular text-[44px] font-extrabold leading-none tracking-[-0.045em] text-highlight sm:text-[52px]">{proof.value}</p>
        <p id="proof-label" className="mt-3 text-sm font-semibold text-body">{proof.label}{proof.asOf && <>, <time dateTime={proof.asOf.iso}>{proof.asOf.text}</time></>}</p>
        <p className="mt-3 text-xs leading-[1.8] text-subtle">{proof.detail}</p>
        <p className="mt-4 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-subtle">Source: {proof.source}.</p>
      </aside>}
    </header>

    <section className={section} aria-labelledby="why-title">
      <h2 id="why-title" className={h2}>What changes for you</h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3" role="list">
        {page.cards.map(card => <li key={card.title} className="rounded-panel border border-white/10 bg-surface/25 p-5 sm:p-6"><h3 className="text-base font-bold">{card.title}</h3><p className="mt-2 text-sm leading-[1.75] text-subtle">{card.body}</p></li>)}
      </ul>
    </section>

    {page.widget && <section className={section} aria-labelledby="try-title">
      <h2 id="try-title" className={h2}>{page.widget.title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-[1.8] text-subtle">{page.widget.intro}</p>
      <div className="mt-6"><Widget page={page} difficulty={difficulty} history={history} analytics={analytics} /></div>
      {page.widget.tool && <Link href={page.widget.tool.href} className={`mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-highlight hover:underline ${focus}`}>{page.widget.tool.label}<Arrow className="h-4 w-4" /></Link>}
    </section>}

    <section className={section} aria-labelledby="how-title">
      <h2 id="how-title" className={h2}>How it works</h2>
      <ol className="mt-6 grid gap-5 md:grid-cols-3" role="list">
        {page.steps.map((step, index) => <li key={step.title} className="flex gap-4"><span aria-hidden="true" className="tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-active/35 text-sm font-bold text-highlight">{index + 1}</span><div><h3 className="text-base font-bold">{step.title}</h3><p className="mt-1 text-sm leading-[1.75] text-subtle">{step.body}</p></div></li>)}
      </ol>
    </section>

    <section className={section} aria-labelledby="trust-title">
      <h2 id="trust-title" className={h2}>Why you can check it</h2>
      <ul className={`mt-6 grid gap-4 ${page.proofPoints.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`} role="list">
        {page.proofPoints.map(point => <li key={point.title} className="border-l-2 border-brand/60 pl-4"><h3 className="text-base font-bold">{point.title}</h3><p className="mt-1 text-sm leading-[1.75] text-subtle">{point.body}</p></li>)}
      </ul>
      <p className="mt-8 max-w-3xl rounded-panel border border-white/10 bg-surface/25 p-5 text-sm leading-[1.8] text-subtle sm:p-6"><strong className="mb-1 block text-body">Before you trade</strong>{page.trust}</p>
    </section>

    <section className={section} aria-labelledby="faq-title">
      <FaqData items={page.faq} />
      <h2 id="faq-title" className={h2}>Questions</h2>
      <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
        {page.faq.map(item => <details key={item.q} className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-5 text-left text-base font-semibold hover:text-highlight [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden="true" className="relative h-5 w-5 shrink-0 text-subtle"><span className="absolute left-1 top-2.5 h-px w-3 bg-current" /><span className="absolute left-2.5 top-1 h-3 w-px bg-current group-open:hidden" /></span>
          </summary>
          <p className="max-w-2xl pb-5 pr-3 text-[15px] leading-relaxed text-subtle sm:pr-8">{item.a}</p>
        </details>)}
      </div>
    </section>

    <nav className={section} aria-labelledby="deeper-title">
      <h2 id="deeper-title" className={h2}>Go deeper</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2" role="list">
        {page.goDeeper.map(link => <li key={link.href}><Link href={link.href} className={`group flex min-h-14 items-center justify-between gap-4 rounded-panel border border-white/10 px-5 py-4 text-sm font-semibold text-highlight hover:border-brand/40 ${focus}`}>{link.label}<Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" /></Link></li>)}
      </ul>
    </nav>
  </Container>
}
