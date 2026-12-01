import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'
import { jsonLd, pageNodeId, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { getPublicMarketSnapshot } from '@/lib/server/public-market-snapshot'
import PublicMinersPlanner from '../PublicMinersPlanner'
import styles from '../audience.module.css'

const title = 'Difficulty hedge planner for mining operators'
const description = 'Estimate your fleet’s BTC production, compare it with an open difficulty market and see both outcomes before you review the position in the Doefin app.'

export const metadata = seo({ title, description, path: '/tools/hedge-planner' })

/** The planner as a tool of its own. The audience pages link here instead of embedding it. */
export default async function HedgePlannerPage() {
  // Rendered with the current markets, so the page is complete without JavaScript.
  const snapshot = await getPublicMarketSnapshot().catch(() => null)
  return <Container className="py-6 sm:py-8">
    <BreadcrumbData items={[{ name: 'Tools', href: '/tools' }, { name: 'Hedge planner', href: '/tools/hedge-planner' }]} />
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', '@type': 'WebApplication', '@id': pageNodeId('/tools/hedge-planner', 'app'), name: title, description, url: `${site.url}/tools/hedge-planner`, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', isAccessibleForFree: true, publisher: publisherRef })} />
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/tools" className="inline-flex min-h-10 items-center text-xs font-semibold text-subtle hover:text-body">← All tools</Link><Link href="/docs/what-doefin-settles-on" className="inline-flex min-h-10 items-center text-xs font-semibold text-highlight hover:underline">How difficulty contracts work ↗</Link></div>
    <header className={styles.minerIntro}>
      <p className={styles.eyebrow}>For mining operators</p>
      <h1 className={styles.title}>Hedge planner</h1>
      <p className={styles.intro}>Estimate your Bitcoin production from your hashrate and compare different difficulty scenarios. Then explore how a Doefin position could offset part of that exposure.</p>
    </header>
    <PublicMinersPlanner initialSnapshot={snapshot} />
    <div className="mt-8 grid gap-5 border-t border-white/10 py-6 text-xs leading-relaxed text-subtle md:grid-cols-3"><p><strong className="mb-1 block text-sm text-body">A position does not guarantee production.</strong>Difficulty is observed once, at one block. Your uptime, energy costs and BTC price are separate risks.</p><p><strong className="mb-1 block text-sm text-body">Payout is different from profit.</strong>What you pay, fees and collateral risks affect the result. <Link href="/docs/how-settlement-works" className="text-highlight underline">Understand settlement ↗</Link></p><div><strong className="mb-1 block text-sm text-body">Have a fleet-specific question?</strong><Link href="/contact" className="inline-flex min-h-8 items-center text-highlight hover:underline">Contact the team</Link><br /><Link href="/tools/difficulty-exposure" className="inline-flex min-h-8 items-center text-highlight hover:underline">Compare more production scenarios →</Link></div></div>
  </Container>
}
