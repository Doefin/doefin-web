import { notFound } from 'next/navigation'
import { AutoLinkedProse } from '@/components/content/AutoLinkedProse'
import { getV3Methodology } from '@/content'
import { authorNode, jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { datesJsonLd, datesOpenGraph } from '@/lib/content-dates'
import { PageDates } from '@/components/content/PageDates'
import { ContentLinks, ContentPage } from './ContentPage'
import { Byline } from '@/components/content/Byline'

export const generateStaticParams = () => [{ metric: 'difficulty-index' }]
export async function generateMetadata({ params }: { params: Promise<{ metric: string }> }) {
  const { metric } = await params
  if (metric !== 'difficulty-index') return {}
  const methodology = await getV3Methodology(metric)
  return seo({ title: 'Evaluating a difficulty forecast method', description: 'Review a difficulty forecast’s inputs, calculation, uncertainty and evaluation evidence.', path: '/methodology/difficulty-index', type: 'article', ...(methodology ? datesOpenGraph(methodology) : {}) })
}

export default async function V3Methodology({ params }: { params: Promise<{ metric: string }> }) {
  const { metric } = await params
  const methodology = await getV3Methodology(metric)
  if (!methodology) notFound()
  const title = 'How to assess a difficulty forecast'
  const summary = 'Learn why block pace informs an estimate, then assess the calculation, range and evidence behind it.'
  return <ContentPage title={title} summary={summary} eyebrow="Forecast methodology" crumbs={[{ name: 'Resources', href: '/resources' }, { name: 'Methodology', href: '/methodology/difficulty-index' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: title, description: summary, mainEntityOfPage: `${site.url}/methodology/${metric}`, publisher: publisherRef, ...(methodology.author ? { author: authorNode(methodology.author) } : {}), ...datesJsonLd(methodology) })} />
    {(methodology.author || methodology.reviewedBy || methodology.publishedAt || methodology.updatedAt) && <p className="mb-8 flex flex-wrap gap-x-4 gap-y-2 text-xs text-subtle"><Byline author={methodology.author} /><PageDates dates={methodology} reviewer={methodology.reviewedBy} /></p>}
    <AutoLinkedProse paragraphs={methodology.sections.flatMap(section => [{ heading: section.heading, id: section.id }, ...section.paragraphs])} />
    <ContentLinks links={[{ href: '/research/evaluating-a-forecast', label: 'Work through the error calculation' }, { href: '/data/scoreboard', label: 'Read the sample accuracy comparison' }, { href: '/docs/what-doefin-settles-on', label: 'Separate a forecast from market settlement' }]} />
  </ContentPage>
}
