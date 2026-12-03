import Link from '@/components/routing/SiteLink'
import { dataMethods } from '@/content'
import { jsonLd, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from './ContentPage'

export const metadata = seo({
  title: 'Methodology: how the open datasets are computed',
  description: 'How each number in the Bitcoin difficulty and hashrate datasets and the next-adjustment estimate is computed, with versions, change logs and the code where it is public.',
  path: '/methodology',
})

export default function V3MethodologyHub() {
  const datasets = dataMethods.filter(method => !method.live), live = dataMethods.filter(method => method.live)
  const items = [...datasets, ...live].map(method => ({ href: `/methodology/${method.slug}`, title: method.title }))
  return <ContentPage title="Methodology" summary="How each number Doefin publishes is computed, from the Bitcoin network to the page. Each method has a version and a change log, and links to its code where the code is public." eyebrow="Methods" crumbs={[{ name: 'Methodology', href: '/methodology' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Methodology', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.title, url: `${site.url}${item.href}` })) })} />
    <h2 className="text-2xl font-extrabold tracking-[-0.02em]">The open datasets</h2>
    <ul className="mt-5 space-y-6">{datasets.map(method => <li key={method.slug}>
      <Link href={`/methodology/${method.slug}`} className="text-lg font-bold text-highlight underline-offset-4 hover:underline">{method.title}</Link>
      <p className="mt-1 text-[15px] leading-[1.7] text-subtle">{method.summary} Version {method.version}.</p>
    </li>)}</ul>
    <h2 className="mt-12 text-2xl font-extrabold tracking-[-0.02em]">Live figures</h2>
    <ul className="mt-5 space-y-6">{live.map(method => <li key={method.slug}>
      <Link href={`/methodology/${method.slug}`} className="text-lg font-bold text-highlight underline-offset-4 hover:underline">{method.title}</Link>
      <p className="mt-1 text-[15px] leading-[1.7] text-subtle">{method.summary} Version {method.version}.</p>
    </li>)}</ul>
  </ContentPage>
}
