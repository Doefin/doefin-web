import { notFound } from 'next/navigation'
import { AutoLinkedProse } from '@/components/content/AutoLinkedProse'
import { getV3Methodology } from '@/content'
import { jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentLinks, ContentPage } from './ContentPage'

export const generateStaticParams = () => [{ metric: 'difficulty-index' }]
export async function generateMetadata({ params }: { params: Promise<{ metric: string }> }) {
  const { metric } = await params
  return metric === 'difficulty-index' ? seo({ title: 'Evaluating a difficulty forecast method', description: 'Review a difficulty forecast’s inputs, calculation, uncertainty and evaluation evidence.', path: '/methodology/difficulty-index' }) : {}
}

export default async function V3Methodology({ params }: { params: Promise<{ metric: string }> }) {
  const { metric } = await params
  const methodology = await getV3Methodology(metric)
  if (!methodology) notFound()
  const title = 'How to assess a difficulty forecast'
  const summary = 'Learn why block pace informs an estimate, then assess the calculation, range and evidence behind it.'
  return <ContentPage title={title} summary={summary} eyebrow="Forecast methodology" crumbs={[{ name: 'Resources', href: '/resources' }, { name: 'Methodology', href: '/methodology/difficulty-index' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: title, description: summary, mainEntityOfPage: `${site.url}/methodology/${metric}`, publisher: publisherRef })} />
    <AutoLinkedProse paragraphs={methodology.sections.flatMap(section => [{ heading: section.heading, id: section.id }, ...section.paragraphs])} />
    <ContentLinks links={[{ href: '/research/evaluating-a-forecast', label: 'Work through the error calculation' }, { href: '/data/scoreboard', label: 'Read the sample accuracy comparison' }, { href: '/docs/what-doefin-settles-on', label: 'Separate a forecast from market settlement' }]} />
  </ContentPage>
}
