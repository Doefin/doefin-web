import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { allGlossary } from '@/content'
import { allHubs, hubContents, KIND_LABEL } from '@/content/graph'
import { topicsIndexCopy } from '@/content/topic-hubs'
import { jsonLd, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from '../ContentPage'


export async function topicsIndexMetadata() {
  return seo({ title: topicsIndexCopy.title, description: topicsIndexCopy.description, path: '/topics' })
}

export async function TopicsIndex() {
  const hubs = await allHubs()
  return <ContentPage title={topicsIndexCopy.title} summary={topicsIndexCopy.intro} eyebrow="Browse by subject" crumbs={[{ name: 'Topics', href: '/topics' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ItemList', name: topicsIndexCopy.title, itemListElement: hubs.map((hub, i) => ({ '@type': 'ListItem', position: i + 1, name: hub.title, url: `${site.url}/topics/${hub.slug}` })) })} />
    <ul className="divide-y divide-white/10 border-y border-white/10" role="list">
      {hubs.map(hub => <li key={hub.slug} className="py-5">
        <h2 className="text-lg font-bold"><Link href={`/topics/${hub.slug}`} className="hover:text-highlight hover:underline">{hub.title}</Link></h2>
        <p className="mt-1 text-sm leading-relaxed text-subtle">{hub.intro}</p>
      </li>)}
    </ul>
  </ContentPage>
}

export async function topicHubMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug
  const hub = (await allHubs()).find(item => item.slug === slug)
  return hub ? seo({ title: hub.title, description: hub.description, path: `/topics/${hub.slug}` }) : {}
}

export async function TopicHub({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug
  const hub = (await allHubs()).find(item => item.slug === slug)
  if (!hub) notFound()
  const terms = await allGlossary().catch(() => [])
  const { groups, glossary } = await hubContents(slug, terms)
  const listed = [...groups.flatMap(group => group.items.map(item => ({ name: item.title, url: `${site.url}${item.href}` }))), ...glossary.map(term => ({ name: term.term, url: `${site.url}/glossary/${term.slug}` }))]
  return <ContentPage title={hub.title} summary={hub.intro} eyebrow="Topic" crumbs={[{ name: 'Topics', href: '/topics' }, { name: hub.title, href: `/topics/${slug}` }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ItemList', name: hub.title, itemListElement: listed.map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })) })} />
    {groups.map(group => <section key={group.id} aria-labelledby={`hub-${group.id}`} className="mb-10">
      <h2 id={`hub-${group.id}`} className="text-xl font-bold">{group.title}</h2>
      <ul className="mt-4 space-y-4" role="list">{group.items.map(item => <li key={item.href}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-subtle">{KIND_LABEL[item.kind]}</p>
        <Link href={item.href} className="mt-1 inline-block font-semibold text-highlight underline-offset-4 hover:underline">{item.title}</Link>
        <p className="mt-1 text-sm leading-relaxed text-subtle">{item.summary}</p>
      </li>)}</ul>
    </section>)}
    {glossary.length > 0 && <section aria-labelledby="hub-glossary" className="mb-10">
      <h2 id="hub-glossary" className="text-xl font-bold">Glossary terms</h2>
      <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">{glossary.map(term => <div key={term.slug} className="py-3">
        <dt><Link href={`/glossary/${term.slug}`} className="font-semibold text-highlight underline-offset-4 hover:underline">{term.term}</Link></dt>
        <dd className="mt-1 text-sm leading-relaxed text-subtle">{term.shortDef}</dd>
      </div>)}</dl>
    </section>}
    <Link href="/topics" className="inline-flex min-h-11 items-center text-sm font-semibold text-highlight underline-offset-4 hover:underline"><span className="mr-2" aria-hidden="true">←</span> All topics</Link>
  </ContentPage>
}
