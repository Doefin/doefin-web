import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { PageDates } from '@/components/content/PageDates'
import { RelatedLinks } from '@/components/content/RelatedLinks'
import { dataMethods, getAuthor, getDataMethod } from '@/content'
import { datesJsonLd, datesOpenGraph } from '@/lib/content-dates'
import { blobUrl, DATA_REPO, longDate } from '@/lib/datasets'
import { authorNode, jsonLd, pageNodeId, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from './ContentPage'

type Props = { params: Promise<{ metric: string }> }

export const generateStaticParams = () => dataMethods.map(method => ({ metric: method.slug }))

export async function generateMetadata({ params }: Props) {
  const method = getDataMethod((await params).metric)
  if (!method) return {}
  return seo({ title: method.title, description: method.summary, path: `/methodology/${method.slug}`, type: 'article', ...datesOpenGraph(method) })
}

const link = 'font-semibold text-highlight underline decoration-white/25 underline-offset-4 hover:decoration-highlight'

export default async function V3DataMethod({ params }: Props) {
  const method = getDataMethod((await params).metric)
  if (!method) notFound()
  const path = `/methodology/${method.slug}`
  const research = getAuthor('doefin-research')
  return <ContentPage title={method.title} summary={method.summary} eyebrow={`Methodology, version ${method.version}`} crumbs={[{ name: 'Methodology', href: '/methodology' }, { name: method.title, href: path }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: method.title,
      description: method.summary,
      mainEntityOfPage: `${site.url}${path}`,
      author: authorNode(research),
      publisher: publisherRef,
      version: method.version,
      ...(method.live ? {} : { about: { '@id': pageNodeId(method.dataset.href, 'dataset') } }),
      ...datesJsonLd(method),
    })} />
    <p className="mb-8 flex flex-wrap gap-x-4 gap-y-2 text-xs text-subtle"><span>Doefin Research</span><PageDates dates={method} /></p>
    {method.live
      ? <p className="text-[15px] leading-[1.8] text-subtle">The method behind <Link className={link} href={method.dataset.href}>{method.dataset.title}</Link> on the difficulty history page. It is a live figure from the Doefin data service, not part of the open datasets. The service&apos;s code is not public, so this page sets out the whole calculation.</p>
      : <p className="text-[15px] leading-[1.8] text-subtle">The method behind <Link className={link} href={method.dataset.href}>{method.dataset.title}</Link>. The code that runs it is public, in <a className={link} href={DATA_REPO.url}>github.com/{DATA_REPO.slug}</a>.</p>}
    {method.sections.map(section => <section key={section.id} id={section.id} className="mt-10 scroll-mt-28">
      <h2 className="text-2xl font-extrabold tracking-[-0.02em]">{section.heading}</h2>
      {section.paragraphs.map(paragraph => <p key={paragraph} className="mt-4 text-[16px] leading-[1.75] text-subtle">{paragraph}</p>)}
      {section.list && <ul className="mt-4 list-disc space-y-2 pl-5 text-[16px] leading-[1.7] text-subtle">{section.list.map(item => <li key={item}>{item}</li>)}</ul>}
    </section>)}
    {method.code.length > 0 && <section id="code" className="mt-10 scroll-mt-28">
      <h2 className="text-2xl font-extrabold tracking-[-0.02em]">The code</h2>
      <ul className="mt-4 space-y-2 text-[16px]">{method.code.map(file => <li key={file}><a className={link} href={blobUrl(file)}><code>{file}</code></a></li>)}</ul>
    </section>}
    <section id="changes" className="mt-10 scroll-mt-28">
      <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Version and changes</h2>
      <p className="mt-4 text-[16px] leading-[1.75] text-subtle">This is version {method.version} of the method.</p>
      <ul className="mt-3 space-y-2 text-[16px] leading-[1.7] text-subtle">{method.changes.map(change => <li key={change.date}><time dateTime={change.date}>{longDate(change.date)}</time>: {change.note}</li>)}</ul>
    </section>
    <RelatedLinks href={path} />
  </ContentPage>
}
