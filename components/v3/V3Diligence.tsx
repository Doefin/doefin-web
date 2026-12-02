import { seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { ContentPage } from './ContentPage'
import { formatContentDate } from '@/lib/content-dates'

const reviewed = '2026-11-30'
/** The Base mainnet diamond that holds every market (Sourcify-verified facets). */
const contractAddress = '0x71C424Ef79819c852952e517c082C4d17f89Fdf9'

export const metadata = seo({ title: 'Doefin diligence: company, contracts and risks', description: 'What a fund checks before trading on Doefin: the company, the contract on Base, how difficulty reaches it, collateral, audit status, eligibility and risks.', path: '/diligence' })

const link = 'font-semibold text-highlight hover:underline'

const blocks: { id: string; title: string; body: React.ReactNode }[] = [
  { id: 'company', title: 'Company', body: <>{site.legalName}, registered in {site.registeredIn}. The team is Matteo Spinosa (founder and CEO), Reza Jahankohan (CTO), Fardin Vahdat (frontend engineer) and Dusan Sekulic (backend developer). <a href="/about" className={link}>About Doefin</a></> },
  { id: 'product', title: 'Product and settlement', body: <>Each market asks whether Bitcoin mining difficulty will be above a threshold at a specified block. Yes wins above the threshold; No wins at or below it. <a href="/docs/what-doefin-settles-on" className={link}>What Doefin settles on</a></> },
  { id: 'contracts', title: 'Contracts', body: <>Markets run on Base mainnet in one contract: <a href={`https://basescan.org/address/${contractAddress}`} className={`${link} break-all font-mono`}>{contractAddress}</a>. <a href="/docs/smart-contracts" className={link}>Technical review</a></> },
  { id: 'oracle', title: 'Oracle', body: <>The contract checks each Bitcoin block header against Bitcoin&apos;s proof-of-work and difficulty rules before it settles. Anyone may submit headers.</> },
  { id: 'collateral', title: 'Collateral', body: <>Every Yes and No pair is created by locking {site.collateral} in the contract, and that {site.collateral} pays the winning side. {site.collateral} issuer and custody risks remain.</> },
  { id: 'audits', title: 'Audit status', body: <>An independent security audit of the platform is in progress. Reports will be linked here once published.</> },
  { id: 'fees', title: 'Fees', body: <>The app shows the fees for each order before you place it. <a href="/docs/order-management" className={link}>Order management</a></> },
  { id: 'eligibility', title: 'Eligibility', body: <>Professional investors only. The app refuses access from restricted countries.</> },
  { id: 'risks', title: 'Risks and limitations', body: <>You can lose the full amount paid for a position. <a href="/docs/risks-and-limitations" className={link}>Risks and limitations</a></> },
  { id: 'legal', title: 'Legal', body: <><a href="/terms" className={link}>Terms of use</a> and <a href="/privacy" className={link}>Privacy policy</a>.</> },
  { id: 'data', title: 'Data and methods', body: <><a href="/data" className={link}>Open datasets</a> on difficulty and hashrate, and the <a href="/methodology" className={link}>methodology</a> behind each number.</> },
  { id: 'request', title: 'Request the diligence pack', body: <>Write to <a href={`mailto:${site.contactEmail}?subject=Diligence%20pack`} className={link}>{site.contactEmail}</a> with your organisation, your mandate and who reviews it.</> },
]

export default function V3Diligence() {
  return <ContentPage title="Diligence" summary="What a fund checks before trading on Doefin, in one place. Each block links to the full page." eyebrow="For funds and desks" crumbs={[{ name: 'Diligence', href: '/diligence' }]}>
    <p className="text-xs text-subtle">Last reviewed <time dateTime={reviewed}>{formatContentDate(reviewed)}</time>.</p>
    <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
      {blocks.map(block => <div key={block.id} id={block.id} className="grid scroll-mt-28 gap-2 py-5 sm:grid-cols-[13rem_1fr] sm:gap-8">
        <dt className="text-sm font-bold text-body">{block.title}</dt>
        <dd className="text-sm leading-relaxed text-subtle">{block.body}</dd>
      </div>)}
    </dl>
  </ContentPage>
}
