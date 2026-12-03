import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { allV3Docs, getV3Doc } from '@/content'
import { authorNode, jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { datesJsonLd, datesOpenGraph } from '@/lib/content-dates'
import { PageDates } from '@/components/content/PageDates'
import { V3DocsLayout } from './V3DocsLayout'
import { Byline } from '@/components/content/Byline'
import { AutoLinkedProse } from '@/components/content/AutoLinkedProse'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const doc = await getV3Doc((await params).slug)
  return doc ? seo({ title: doc.title, description: doc.summary, path: '/docs/' + doc.slug, type: 'article', ...datesOpenGraph(doc) }) : {}
}

export default async function V3DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const doc = await getV3Doc((await params).slug)
  if (!doc) notFound()
  const ordered = await allV3Docs()
  const position = ordered.findIndex(item => item.slug === doc.slug)
  const previous = ordered[position - 1]
  const next = ordered[position + 1]
  // A related doc switched off for launch (lib/launch-scope.ts) is not in the list, so it is not linked.
  const related = doc.related.filter(slug => ordered.some(item => item.slug === slug))

  return <V3DocsLayout activeSlug={doc.slug} title={doc.title} summary={doc.summary} eyebrow={doc.group}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: doc.title, description: doc.summary, url: `${site.url}/docs/${doc.slug}`, ...datesJsonLd(doc), publisher: publisherRef, author: doc.author ? authorNode(doc.author) : publisherRef })} />
    {(doc.author || doc.reviewedBy || doc.publishedAt || doc.updatedAt || doc.reviewedAt) && <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-subtle"><Byline author={doc.author} /><PageDates dates={doc} reviewer={doc.reviewedBy} /></p>}
    <nav aria-label="On this page" className="mt-7 border-y border-white/10 py-4">
      <p className="text-xs font-semibold text-subtle">On this page</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{doc.sections.map(section => <li key={section.id}><Link href={'#' + section.id} className="text-sm text-highlight underline-offset-4 hover:underline">{section.title}</Link></li>)}</ul>
    </nav>

    <div className="mt-9 space-y-10">{doc.sections.map(section => <section id={section.id} key={section.id} className="scroll-mt-36">
      <h2 className="mb-4 text-2xl font-bold tracking-[-0.025em]">{section.title}</h2>
      {section.paragraphs ? <AutoLinkedProse paragraphs={section.paragraphs} className="space-y-4 text-[17px] leading-[1.8] text-subtle" /> : null}
      {section.steps ? <ol className="list-decimal space-y-3 pl-5 text-[16px] leading-[1.8] text-subtle">{section.steps.map((step,index) => <li key={index}>{step}</li>)}</ol> : null}
      {section.definitions ? <dl className="divide-y divide-white/10 border-y border-white/10">{section.definitions.map((item,index) => <div key={index} className="py-4"><dt className="font-semibold">{item.term}</dt><dd className="mt-1.5 text-[16px] leading-[1.75] text-subtle">{item.definition}</dd></div>)}</dl> : null}
    </section>)}</div>

    {doc.optionalLinks?.length ? <aside aria-label="Optional tools" className="mt-9 border-l-2 border-white/20 pl-4"><p className="mb-2 text-xs font-semibold text-subtle">Related tools</p>{doc.optionalLinks.map(link => <Link key={link.href} href={link.href} className="inline-flex min-h-10 items-center text-sm text-highlight underline-offset-4 hover:underline">{link.label} <span aria-hidden="true" className="ml-2">→</span></Link>)}</aside> : null}

    {related.length > 0 && <nav aria-label="Related documentation" className="mt-12 border-t border-white/10 pt-7">
      <h2 className="text-lg font-bold">Related documentation</h2>
      <ul className="mt-3 space-y-2">{related.map(slug => <li key={slug}><Link href={'/docs/' + slug} className="inline-flex min-h-8 items-center text-sm font-semibold text-highlight underline-offset-4 hover:underline">{ordered.find(item => item.slug === slug)!.title}</Link></li>)}</ul>
    </nav>}
    <nav aria-label="Documentation reading order" className="mt-8 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
      {previous ? <Link href={'/docs/' + previous.slug} className="text-sm hover:text-highlight"><span className="mb-1 block text-xs text-subtle">Previous</span>{previous.title}</Link> : <span />}
      {next ? <Link href={'/docs/' + next.slug} className="text-sm hover:text-highlight sm:text-right"><span className="mb-1 block text-xs text-subtle">Next</span>{next.title}</Link> : null}
    </nav>
  </V3DocsLayout>
}
