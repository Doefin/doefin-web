import { seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentLinks, ContentPage } from './ContentPage'

export const metadata = seo({ title: 'Contact Doefin', description: `Write to ${site.contactEmail} about Doefin's markets on Bitcoin mining difficulty. Include your organisation, your role and what you want to hedge or trade.`, path: '/contact' })

const section = 'mt-8 border-t border-white/10 pt-6'
const heading = 'text-lg font-bold text-body'
const copy = 'mt-3 text-sm leading-relaxed text-subtle'

export default function V3Contact() {
  return <ContentPage title="Contact Doefin" summary={`Write to ${site.contactEmail}. Tell us your organisation, your role and what you want to hedge or trade.`} eyebrow="Contact" crumbs={[{ name: 'Contact', href: '/contact' }]}>
    <a href={`mailto:${site.contactEmail}`} className="inline-flex min-h-11 items-center rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white" data-v3-cta="contact" data-v3-placement="contact">Email {site.contactEmail}</a>
    <section className={section}><h2 className={heading}>For a fund's diligence</h2><p className={copy}>Read the <a href="/diligence" className="font-semibold text-highlight hover:underline">diligence page</a> first. To request the full pack, write with your organisation, your mandate and who reviews it.</p></section>
    <section className={section}><h2 className={heading}>Registered office</h2><p className={copy}>{site.legalName}, {site.registeredIn}.</p></section>
    <section className={section}><h2 className={heading}>Updates</h2><p className={copy}>Each difficulty adjustment is posted on X at <a href={site.xUrl} className="font-semibold text-highlight hover:underline">@doefinofficial</a>.</p></section>
    <section className={section}><h2 className={heading}>Security reports</h2><p className={copy}>Report a security issue to {site.contactEmail}. The address is also in our <a href="/.well-known/security.txt" className="font-semibold text-highlight hover:underline">security.txt</a>.</p></section>
    <p className="mt-8 text-xs leading-relaxed text-subtle">Doefin is for professional investors only. Nothing here is investment advice.</p>
    <ContentLinks links={[{ href: '/about', label: 'About Doefin' }, { href: '/docs', label: 'Read the documentation' }]} />
  </ContentPage>
}
