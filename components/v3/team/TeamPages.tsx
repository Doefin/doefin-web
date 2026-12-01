import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from '@/components/routing/SiteLink'
import { getTeamMember, teamWithPages, type TeamMember } from '@/content'
import { teamPath } from '@/content/team-contract'
import { formatContentDate } from '@/lib/content-dates'
import { ID, jsonLd, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from '../ContentPage'

/**
 * /team and /team/<slug>: one page per person, which is also their author page. Only people
 * who pass the gate in content/team-contract.ts are listed; everyone else is a 404.
 */
const personId = (slug: string) => `${site.url}${teamPath(slug)}#person`

const profileLabel = (url: string) => {
  const host = new URL(url).hostname.replace(/^www\./, '')
  if (host.endsWith('linkedin.com')) return 'LinkedIn'
  if (host === 'x.com' || host === 'twitter.com') return 'X'
  if (host === 'github.com') return 'GitHub'
  return host
}

/** A meta description from the short bio: whole sentences up to 160 characters. */
function description(member: TeamMember) {
  const bio = member.shortBio ?? ''
  const sentences = bio.match(/[^.!?]+[.!?]+/g) ?? [bio]
  let out = ''
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > 160) break
    out += sentence
  }
  return (out || bio.slice(0, 157) + '…').trim()
}

function Portrait({ member, size }: { member: TeamMember; size: number }) {
  return member.portrait
    ? <Image src={member.portrait} alt={`Portrait of ${member.name}`} width={size} height={size} unoptimized className="rounded-panel border border-white/10 object-cover" style={{ width: size, height: size }} />
    : null
}

export async function teamIndexMetadata() {
  return seo({ title: 'The Doefin team', description: 'The people who build Doefin and write for this site, with what each of them wrote or reviewed.', path: '/team' })
}

export async function TeamIndex() {
  const team = await teamWithPages()
  if (!team.length) notFound()
  return <ContentPage title="The Doefin team" summary="The people who build Doefin and write for this site. Each page lists what that person wrote or reviewed." eyebrow="Company" crumbs={[{ name: 'About', href: '/about' }, { name: 'Team', href: '/team' }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'The Doefin team', itemListElement: team.map((member, i) => ({ '@type': 'ListItem', position: i + 1, name: member.name, url: `${site.url}${teamPath(member.slug)}` })) })} />
    <ul className="grid gap-5 sm:grid-cols-2" role="list">
      {team.map(member => <li key={member.slug} className="flex gap-4 rounded-panel border border-white/10 bg-surface/25 p-5">
        <Portrait member={member} size={72} />
        <div className="min-w-0">
          <h2 className="text-lg font-bold"><Link href={teamPath(member.slug)} className="hover:text-highlight hover:underline">{member.name}</Link></h2>
          {member.jobTitle && <p className="text-sm text-subtle">{member.jobTitle}</p>}
          {member.shortBio && <p className="mt-2 text-sm leading-relaxed text-subtle">{member.shortBio}</p>}
        </div>
      </li>)}
    </ul>
  </ContentPage>
}

export async function teamMemberMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const member = await getTeamMember((await params).slug)
  if (!member) return {}
  return seo({ title: member.jobTitle ? `${member.name}, ${member.jobTitle} at Doefin` : member.name, description: description(member), path: teamPath(member.slug), type: 'profile' })
}

export async function TeamMemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const member = await getTeamMember((await params).slug)
  if (!member) notFound()
  const url = `${site.url}${teamPath(member.slug)}`
  return <ContentPage title={member.name} summary={member.shortBio ?? ''} eyebrow={member.jobTitle ?? 'Doefin'} crumbs={[{ name: 'Team', href: '/team' }, { name: member.name, href: teamPath(member.slug) }]}>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url,
      mainEntity: {
        '@type': 'Person',
        '@id': personId(member.slug),
        name: member.name,
        url,
        ...(member.jobTitle ? { jobTitle: member.jobTitle } : {}),
        ...(member.portrait ? { image: `${site.url}${member.portrait}` } : {}),
        ...(member.shortBio ? { description: member.shortBio } : {}),
        ...(member.knowsAbout.length ? { knowsAbout: member.knowsAbout } : {}),
        sameAs: member.sameAs,
        worksFor: { '@id': ID.org },
      },
    })} />
    <div className="flex flex-wrap items-start gap-6">
      <Portrait member={member} size={160} />
      <div className="min-w-0 flex-1">
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-subtle">Public profiles</h2>
        <ul className="mt-3 space-y-2" role="list">
          {member.sameAs.map(profile => <li key={profile}><a href={profile} rel="me noopener" target="_blank" className="inline-flex min-h-8 items-center text-sm font-semibold text-highlight underline-offset-4 hover:underline">{profileLabel(profile)} <span className="sr-only">(opens in a new tab)</span></a></li>)}
        </ul>
        {member.knowsAbout.length > 0 && <p className="mt-5 text-sm text-subtle">Writes about {member.knowsAbout.join(', ')}.</p>}
      </div>
    </div>
    {member.bio.length > 0 && <div className="mt-10 space-y-4 text-[16px] leading-relaxed text-subtle">{member.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>}
    <section aria-labelledby="work-title" className="mt-12 border-t border-white/10 pt-7">
      <h2 id="work-title" className="text-lg font-bold">Written and reviewed</h2>
      {member.works.length
        ? <ul className="mt-4 divide-y divide-white/10" role="list">{member.works.map(work => <li key={work.href} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
            <Link href={work.href} className="text-sm font-semibold text-highlight underline-offset-4 hover:underline">{work.title}</Link>
            <span className="text-xs text-subtle">{work.role === 'author' ? 'Wrote' : 'Reviewed'}{work.date && <> · <time dateTime={work.date}>{formatContentDate(work.date, 'short')}</time></>}</span>
          </li>)}</ul>
        : <p className="mt-4 text-sm text-subtle">Nothing on this site carries {member.name}’s name yet.</p>}
    </section>
  </ContentPage>
}
