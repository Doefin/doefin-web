import Link from '@/components/routing/SiteLink'
import { dataMethods } from '@/content'
import { jsonLd, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from './ContentPage'

export const metadata = seo({
  title: 'Methodology: how the open datasets are computed',
  description: 'How each number in the Bitcoin difficulty and hashrate datasets is computed from block headers, with versions, change logs and the code that runs each method.',
  path: '/methodology',
})

const forecast = { href: '/methodology/difficulty-index', title: 'How to assess a difficulty forecast', summary: 'Why block pace informs an estimate of the next adjustment, and how to assess the calculation, range and evidence behind it.' }

export default function V3MethodologyHub() {
  const items = [...dataMethods.map(method => ({ href: `/methodology/${method.slug}`, title: method.title, summary: method.summary })), forecast]
  return <ContentPage title="Methodology" summary="How each number in the open datasets is computed, from the Bitcoin network to the file. Each method has a version and a change log, and links to the code that runs it." eyebrow="Methods" crumbs={[{ name: 'Methodology', href: '/methodology' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Methodology', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.title, url: `${site.url}${item.href}` })) })} />
    <h2 className="text-2xl font-extrabold tracking-[-0.02em]">The open datasets</h2>
    <ul className="mt-5 space-y-6">{dataMethods.map(method => <li key={method.slug}>
      <Link href={`/methodology/${method.slug}`} className="text-lg font-bold text-highlight underline-offset-4 hover:underline">{method.title}</Link>
      <p className="mt-1 text-[15px] leading-[1.7] text-subtle">{method.summary} Version {method.version}.</p>
    </li>)}</ul>
    <h2 className="mt-12 text-2xl font-extrabold tracking-[-0.02em]">Forecasts</h2>
    <ul className="mt-5 space-y-6"><li>
      <Link href={forecast.href} className="text-lg font-bold text-highlight underline-offset-4 hover:underline">{forecast.title}</Link>
      <p className="mt-1 text-[15px] leading-[1.7] text-subtle">{forecast.summary}</p>
    </li></ul>
  </ContentPage>
}
