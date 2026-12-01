import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'
import { allAudiences, getAudience } from '@/content'
import { jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { audienceProof } from '@/lib/server/audience-proof'
import { getLandingHistory } from '@/lib/server/landing-history'
import { DataSeries } from '../DataDetail'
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

/**
 * One short page per audience: what changes for them, how a market works, one chart, the
 * limits, the questions they ask, and links to the pages that carry the detail. No tool is
 * embedded; the tools have their own pages.
 */
export default async function DoorPage({ params }: { params: Promise<Params> }) {
  const page = getAudience((await params).audience)
  if (!page) notFound()
  const history = await getLandingHistory()
  const proof = await audienceProof(page.proof, history)
  const path = `/for/${page.slug}`
  return <Container className="pb-14 pt-6 sm:pb-20 sm:pt-8">
    <BreadcrumbData items={[{ name: page.navLabel, href: path }]} />
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'WebPage', name: page.seo.title, description: page.seo.description, url: `${site.url}${path}`, audience: { '@type': 'BusinessAudience', audienceType: page.audienceType }, publisher: publisherRef })} />
    <Link href="/#who-its-for" className="inline-flex min-h-10 items-center text-xs font-semibold text-subtle hover:text-body">← Who Doefin is for</Link>

    <header className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)] lg:items-end lg:gap-14">
      <div>
        <p className={styles.eyebrow}>{page.eyebrow}</p>
        <h1 className={styles.title}>{page.h1}</h1>
        <p className={styles.intro}>{page.subhead}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={page.primaryCta.href} data-v3-cta={page.primaryCta.cta} data-v3-placement="hero" className={`inline-flex min-h-12 items-center gap-3 rounded-lg bg-brandAction px-5 text-sm font-bold text-white hover:bg-brandAction/90 ${focus}`}>{page.primaryCta.label}<Arrow className="h-4 w-4" /></Link>
          <Link href={page.secondaryCta.href} className={`inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-highlight hover:underline ${focus}`}>{page.secondaryCta.label}</Link>
        </div>
      </div>
      <aside aria-labelledby="proof-label" className="rounded-panel border border-white/10 bg-surface/40 p-6 sm:p-7">
        <p className="tabular text-[44px] font-extrabold leading-none tracking-[-0.045em] text-highlight sm:text-[52px]">{proof.value}</p>
        <p id="proof-label" className="mt-3 text-sm font-semibold text-body">{proof.label}{proof.asOf && <>, <time dateTime={proof.asOf.iso}>{proof.asOf.text}</time></>}</p>
        <p className="mt-3 text-xs leading-[1.8] text-subtle">{proof.detail}</p>
        <p className="mt-4 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-subtle">Source: {proof.source}.</p>
      </aside>
    </header>

    <section className={section} aria-labelledby="why-title">
      <h2 id="why-title" className={h2}>What changes for you</h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3" role="list">
        {page.cards.map(card => <li key={card.title} className="rounded-panel border border-white/10 bg-surface/25 p-5 sm:p-6"><h3 className="text-base font-bold">{card.title}</h3><p className="mt-2 text-sm leading-[1.75] text-subtle">{card.body}</p></li>)}
      </ul>
    </section>

    <section className={section} aria-labelledby="how-title">
      <h2 id="how-title" className={h2}>How it works</h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <ol className="grid gap-4" role="list">
          {page.steps.map((step, index) => <li key={step.title} className="flex gap-4"><span aria-hidden="true" className="tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-active/35 text-sm font-bold text-highlight">{index + 1}</span><div><h3 className="text-base font-bold">{step.title}</h3><p className="mt-1 text-sm leading-[1.75] text-subtle">{step.body}</p></div></li>)}
        </ol>
        <aside aria-label="Worked example" className="rounded-panel border border-white/10 bg-ink/40 p-5 sm:p-6">
          <p className="inline-flex rounded-md border border-white/15 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-subtle">Illustrative</p>
          <p className="mt-4 text-sm leading-[1.8] text-body">{page.example.text}</p>
          <p className="mt-3 text-xs leading-relaxed text-subtle">{page.example.note}</p>
        </aside>
      </div>
    </section>

    <section className={section} aria-labelledby="history-title">
      <h2 id="history-title" className={h2}>Difficulty, adjustment by adjustment</h2>
      <p className="mt-3 max-w-2xl text-sm leading-[1.8] text-subtle">Every market settles on this number. It changes once every 2,016 blocks, about every two weeks.</p>
      <div className="mt-6"><DataSeries metric="difficultyT" history={history} /></div>
    </section>

    <section className={section} aria-labelledby="limits-title">
      <h2 id="limits-title" className={h2}>Before you trade</h2>
      <p className="mt-4 max-w-3xl text-[15px] leading-[1.8] text-subtle">{page.trust}</p>
    </section>

    <section className={section} aria-labelledby="faq-title">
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

