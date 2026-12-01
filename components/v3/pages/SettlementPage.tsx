import Link from '@/components/routing/SiteLink'
import { Container } from '@/components/layout/Container'
import { Button, Eyebrow, DataTable } from '@/components/ui'
import { PageIntro, RelatedContent, panelClass, headingClass, previewSeo } from '@/components/preview/Primitives'
import { publishedDocs } from '@/content'
import { preview } from '@/lib/preview'
import { site } from '@/lib/site'
import { getDifficultyAnalytics } from '@/lib/bitcoin-analytics'
import { difficultyFreshness } from '@/lib/bitcoin-analytics-contract'
import { exposureDefaults } from '@/lib/exposure'
import { int } from '@/lib/format'
import { SettlementSimulator } from '../settlement/SettlementSimulator'
import { BreadcrumbData } from '@/components/content/Breadcrumbs'

export const metadata = previewSeo('How a difficulty market settles', 'Move the difficulty at the specified block and see which side wins, what each side receives and when the market settles.', preview.settlement)

export default async function SettlementPreview() {
  const sources = publishedDocs()
  // The simulator starts from today's difficulty when the reading is current.
  const analytics = await getDifficultyAnalytics()
  const live = analytics.status === 'available' && difficultyFreshness(analytics.data) === 'current' ? analytics.data : null
  const threshold = live ? Math.round(live.current_difficulty / 1e12 * 2) / 2 : Math.round(exposureDefaults.diffT * 2) / 2
  const block = live?.next_difficulty_adjustment_block_height
  return <>
    <BreadcrumbData items={[{ name: 'Product', href: '/product' }, { name: 'Settlement', href: '/product/settlement' }]} />
    <PageIntro section="Product / Settlement" title="Production varies. Payouts are all or nothing."
      description="Move the difficulty at the specified block and see which side wins, what each side receives and when the market settles." />
    <Container className="py-12 sm:py-16">
      <section aria-labelledby="simulator-title">
        <Eyebrow>Try an outcome</Eyebrow><h2 id="simulator-title" className={headingClass}>One reading decides the market.</h2>
        <p className="mt-4 max-w-3xl text-[17px] leading-[1.75] text-subtle">Each market asks whether difficulty will be above a threshold at a specified block. Above, Yes wins. At or below, No wins. Move the reading and the prices to see both sides.</p>
        <div className="mt-7"><SettlementSimulator initialThreshold={threshold} live={!!live} /></div>
      </section>
      <section aria-labelledby="timeline-title" className="mt-14">
        <h2 id="timeline-title" className={headingClass}>From the specified block to your payout.</h2>
        <ol className="mt-7 grid gap-5 md:grid-cols-3" role="list">
          <li className={panelClass}><p className="tabular text-xs font-bold uppercase tracking-[0.12em] text-highlight">Block {block ? int(block) : 'B'}{block ? ', for example' : ''}</p><h3 className="mt-3 text-lg font-bold">The specified block</h3><p className="mt-2 text-sm leading-relaxed text-subtle">Its header carries the difficulty that decides the market. Until then, you can sell shares if there are orders on the other side.</p></li>
          <li className={panelClass}><p className="tabular text-xs font-bold uppercase tracking-[0.12em] text-highlight">Block {block ? int(block + 6) : 'B + 6'}</p><h3 className="mt-3 text-lg font-bold">The market settles</h3><p className="mt-2 text-sm leading-relaxed text-subtle">Six blocks later, about an hour, the market can settle. Anyone can submit the block headers; the contract checks them.</p></li>
          <li className={panelClass}><p className="text-xs font-bold uppercase tracking-[0.12em] text-highlight">After settlement</p><h3 className="mt-3 text-lg font-bold">Redeem in the app</h3><p className="mt-2 text-sm leading-relaxed text-subtle">Each winning share is redeemed for 1 cbBTC. Losing shares pay nothing.</p></li>
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-subtle">Dates shown for a block are estimates: blocks arrive about every ten minutes, not on a timetable.{block ? ' The example block is the next difficulty adjustment.' : ''}</p>
      </section>
      <section className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div><Eyebrow>The rule at the threshold</Eyebrow><h2 className={headingClass}>Check the threshold, block and side.</h2>
          <p className="mt-5 text-[17px] leading-[1.75] text-subtle">Suppose a market asks whether difficulty will be above <strong className="tabular text-body">130T</strong> at a specified block. The table shows the outcome for the Yes side, which pays only above the threshold. A reading equal to the threshold is a No win.</p>
          <p className="mt-4 text-sm leading-relaxed text-subtle">These values explain the rule. They are not an available market or a quote. “Full payout” means the amount specified by the contract. To work out profit or loss, you also need what you paid and any fees.</p>
        </div>
        <div className="min-w-0">
          <DataTable caption="Example threshold: 130T · Yes side · 17 September 2026" head={['Observed difficulty', 'Above the threshold?', 'Outcome']} rows={[
            ['129T', 'No', 'No payout'], ['130T', 'No, equal', 'No payout'], ['135T', 'Yes', 'Full payout'],
          ]} />
          <p className="mt-4 text-xs leading-relaxed text-subtle">Difficulty is a dimensionless target ratio; T denotes one trillion. A larger move above the threshold does not increase the binary payout.</p>
        </div>
      </section>
      <section className="mt-14 max-w-3xl"><h2 className={headingClass}>Why payout can differ from production.</h2>
        <p className="mt-5 text-[17px] leading-[1.75] text-subtle">The calculator estimates expected BTC production for the chosen period. Actual production can change with difficulty, hashrate and uptime throughout that period. The contract observes difficulty once, at its specified block, so a fixed payout can offset more or less than the actual production shortfall.</p>
        <p className="mt-4 text-sm leading-relaxed text-subtle">The specified block determines which difficulty value counts. Reaching that block and having a resolved, redeemable position are separate stages. The calendar date is an estimate; redemption follows resolution under the market’s settlement rules.</p>
        <p className="mt-4 text-sm leading-relaxed text-subtle">Position price, fees and size affect your profit or loss. Power costs, downtime and Bitcoin price remain separate risks. You can lose the full amount paid for a position.</p>
      </section>
      <section className={'mt-12 ' + panelClass}><h2 className="text-xl font-bold">Collateral and verification</h2>
        <p className="mt-4 max-w-3xl text-[17px] leading-[1.75] text-subtle">Every Yes and No pair is created by locking {site.collateral} in the contract, and that {site.collateral} pays the winning side. Check your market’s collateral token, payout terms and contract terms in the app. You can check network difficulty yourself. This does not remove smart-contract, token or execution risks.</p>
        <details className="mt-5"><summary className="cursor-pointer text-sm font-semibold text-highlight">Read the source documentation</summary>
          <nav aria-label="Settlement source documentation" className="mt-4 flex flex-col items-start gap-3">{sources.map(source => <Link key={source.slug} href={'/docs/' + source.slug} className="inline-flex min-h-11 items-center text-sm font-semibold text-highlight hover:underline">{source.title} →</Link>)}</nav>
        </details>
      </section>
      <section className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-header border border-brand/30 bg-surfaceAlt/60 p-7 sm:p-10">
        <div><h2 className={headingClass}>Inspect a market in the app.</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-subtle">Check its specified block, threshold, price and payout before deciding whether to take a position.</p></div>
        <Button href={site.appUrl} external>Enter app ↗</Button>
      </section>
      <RelatedContent learning={{ href: '/docs/how-settlement-works', title: 'Read the settlement rules', text: 'The contract mechanics, step by step, with the sources.' }} action={{ href: '/markets', title: 'See open markets', text: 'Check thresholds, specified blocks and indicative prices.' }} />
    </Container>
  </>
}
