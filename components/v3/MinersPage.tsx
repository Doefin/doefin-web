import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { seo } from '@/lib/seo'
import { site } from '@/lib/site'
import PublicMinersPlanner from './PublicMinersPlanner'
import styles from './audience.module.css'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'
import { getPublicMarketSnapshot } from '@/lib/server/public-market-snapshot'

export const metadata = seo({ title: 'Bitcoin difficulty planning for mining operators', description: 'Estimate your fleet’s BTC production, compare a live difficulty market and review the position in the Doefin app.', path: '/for/miners' })

export default async function MinersPage() {
  // Rendered with the current markets, so the page is complete without JavaScript.
  const snapshot = await getPublicMarketSnapshot().catch(() => null)
  return <Container className="py-6 sm:py-8">
    <BreadcrumbData items={[{ name: 'For miners', href: '/for/miners' }]} />
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/#who-its-for" className="inline-flex min-h-10 items-center text-xs font-semibold text-subtle hover:text-body">← For mining operators</Link><Link href="/docs/what-doefin-settles-on" className="inline-flex min-h-10 items-center text-xs font-semibold text-highlight hover:underline">How difficulty contracts work ↗</Link></div>
    <header className={styles.minerIntro}>
      <p className={styles.eyebrow}>For mining operators</p>
      <h1 className={styles.title}>Plan your production.</h1>
      <p className={styles.intro}>Estimate your Bitcoin production from your hashrate and compare different difficulty scenarios. Then explore how a Doefin position could offset part of that exposure.</p>
    </header>
    <PublicMinersPlanner initialSnapshot={snapshot} />
    <div className="mt-8 grid gap-5 border-t border-white/10 py-6 text-xs leading-relaxed text-subtle md:grid-cols-3"><p><strong className="mb-1 block text-sm text-body">A position does not guarantee production.</strong>Difficulty is observed once, at one block. Your uptime, energy costs and BTC price are separate risks.</p><p><strong className="mb-1 block text-sm text-body">Payout is different from profit.</strong>What you pay, fees and collateral risks affect the result. <Link href="/docs/how-settlement-works" className="text-highlight underline">Understand settlement ↗</Link></p><div><strong className="mb-1 block text-sm text-body">Have a fleet-specific question?</strong><a href={`mailto:${site.contactEmail}?subject=Doefin%20for%20mining%20operators`} className="inline-flex min-h-8 items-center text-highlight hover:underline">Contact the team ↗</a><br /><Link href="/tools/difficulty-exposure" className="inline-flex min-h-8 items-center text-highlight hover:underline">Compare more production scenarios →</Link></div></div>
  </Container>
}
