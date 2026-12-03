import { AutoLinkedProse } from '@/components/content/AutoLinkedProse'
import { aboutAuthorsSnapshot, teamWithPages } from '@/content'
import { ID, jsonLd, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentLinks, ContentPage } from './ContentPage'
import Link from '@/components/routing/SiteLink'

export const metadata = seo({ title: 'About Doefin', description: 'Doefin Ltd, registered in Port Louis, Mauritius, runs markets on Bitcoin mining difficulty on Base for professional investors. Company facts, the team and how to reach it.', path: '/about' })

export default async function V3About() {
  const [{ sections, author }, team] = await Promise.all([aboutAuthorsSnapshot(), teamWithPages().catch(() => [])])
  return <ContentPage title="About Doefin" summary="Doefin runs markets on Bitcoin mining difficulty. Professional investors buy Yes or No on whether difficulty will be above a set threshold at a set block. Markets settle on Base in cbBTC and have been live since September 2026. Doefin Ltd is registered in Port Louis, Mauritius." eyebrow="About" crumbs={[{ name: 'About', href: '/about' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Doefin', url: `${site.url}/about`, mainEntity: { '@id': ID.org }, publisher: publisherRef })} />
    <section id="company-facts" aria-labelledby="company-facts-title" className="mb-10 rounded-panel border border-white/10 bg-surface/25 p-5 sm:p-7">
      <h2 id="company-facts-title" className="text-lg font-bold">Company facts</h2>
      <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-[12rem_1fr]">
        {[
          ['Legal entity', site.legalName],
          ['Registered in', site.registeredIn],
          ['What it runs', 'Markets on Bitcoin mining difficulty: Yes wins above the threshold, No wins at or below it'],
          ['Chain', 'Base mainnet'],
          ['Collateral', `${site.collateral}, locked in the contract for every Yes and No pair`],
          ['Live since', 'September 2026'],
          ['Who may use it', 'Professional investors only'],
          ['Contact', site.contactEmail],
        ].map(([term, detail]) => <div key={term} className="contents"><dt className="text-subtle">{term}</dt><dd className="text-body">{detail}</dd></div>)}
      </dl>
      <p className="mt-5 text-xs text-subtle">Contracts, oracle, audit status and risks are on the <a href="/diligence" className="font-semibold text-highlight hover:underline">diligence page</a>.</p>
    </section>
    {team.length > 0 && <section id="team" aria-labelledby="team-title" className="mb-10 scroll-mt-28">
      <h2 id="team-title" className="text-lg font-bold">The team</h2>
      <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2" role="list">{team.map(member => <li key={member.slug}><Link href={`/team/${member.slug}`} className="font-semibold text-highlight underline-offset-4 hover:underline">{member.name}</Link>{member.jobTitle && <span className="text-subtle">, {member.jobTitle}</span>}</li>)}</ul>
    </section>}
    <AutoLinkedProse paragraphs={sections.flatMap(section => [{ heading: section.heading, id: section.id }, ...section.paragraphs])} />
    <section id="doefin-research" className="mt-10 scroll-mt-28"><h2 className="text-2xl font-bold">{author.name}</h2><p className="mt-4 text-[16px] leading-relaxed text-subtle">{author.description}</p><p className="mt-4 text-[16px] leading-relaxed text-subtle">Its datasets are on the <a href="/data" className="font-semibold text-highlight hover:underline">open data</a> pages, free to download under CC BY 4.0. How each figure is computed is on the <a href="/methodology" className="font-semibold text-highlight hover:underline">methodology</a> pages.</p></section>
    <a href="/contact" className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white">Contact the team</a>
    <ContentLinks links={[{ href: '/docs/smart-contracts', label: 'Technical review questions' }, { href: '/for/funds', label: 'Review the market with your team' }, { href: '/docs', label: 'Read the documentation' }]} />
  </ContentPage>
}
