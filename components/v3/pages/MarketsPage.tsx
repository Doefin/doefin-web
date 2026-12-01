import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'
import { seo } from '@/lib/seo'
import { getPublicMarketSnapshot } from '@/lib/server/public-market-snapshot'
import { InstitutionsExplorer } from '../InstitutionsExplorer'
import styles from '../audience.module.css'

export const metadata = seo({
  title: 'Open Bitcoin difficulty markets',
  description: 'The open Doefin markets on Bitcoin mining difficulty: threshold, block and indicative Yes and No prices, with the time they were read.',
  path: '/markets',
})

/** The market explorer as a page of its own. The audience pages link here instead of embedding it. */
export default async function MarketsPage() {
  // Rendered with the current markets, so the page is complete without JavaScript.
  const snapshot = await getPublicMarketSnapshot().catch(() => null)
  return <Container className="pb-14 pt-8 sm:pb-20 sm:pt-12">
    <BreadcrumbData items={[{ name: 'Open markets', href: '/markets' }]} />
    <header className={styles.minerIntro}>
      <p className={styles.eyebrow}>Difficulty markets</p>
      <h1 className={styles.title}>Open difficulty markets</h1>
      <p className={styles.intro}>Each market asks whether Bitcoin mining difficulty will be above a threshold at a set block. Yes wins above the threshold; No wins at or below it. Prices are indicative and come from the Doefin order book.</p>
      <p className={styles.riskNote}>You can lose the full amount paid for a position.</p>
      <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1"><Link href="/docs/how-settlement-works" className={styles.textLink}>Read how settlement works</Link><Link href="/docs/prices-and-probability" className={styles.textLink}>Read how prices work</Link></div>
    </header>
    <InstitutionsExplorer initialSnapshot={snapshot} />
  </Container>
}
