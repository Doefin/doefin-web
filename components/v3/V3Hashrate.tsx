import { getCurrentHashrate } from '@/lib/bitcoin-analytics'
import { seo } from '@/lib/seo'
import { HashrateReadingPanel } from './data-reading'
import { getLandingHistory } from '@/lib/server/landing-history'
import { DataDetail, DataNext, DataSection, DataSeries, dataCopy } from './DataDetail'

export const metadata = seo({ title: 'Understanding network hashrate estimates', description: 'Compare current Bitcoin network hashrate estimates over 120, 144 and 2,016 blocks, check when the source updated, and see the last 25 adjustment periods.', path: '/data/hashrate' })
export const dynamic = 'force-dynamic'

export default async function V3Hashrate() {
  const [result, history] = await Promise.all([getCurrentHashrate(), getLandingHistory()])
  return <DataDetail title="Hashrate is estimated, not counted." summary="Compare estimates over different block windows and see when the source was updated, then how hashrate moved over the last 25 adjustment periods." category="Hashrate" current="hashrate" crumbs={[{ name: 'Hashrate', href: '/data/hashrate' }]}>
    <HashrateReadingPanel result={result} />
    <DataSection title="Why the averaging window matters." description="The API estimates hashrate over recent blocks and reports it in hashes per second. It supplies no forecast ranges or hashrate records for each difficulty adjustment.">
      <p className={dataCopy}>A longer window smooths short-term variation. Each of the 120-, 144- and 2,016-block estimates is a separate source value. The gap between them is not a forecast range.</p>
    </DataSection>
    <DataSection title="Hashrate over the last 25 adjustment periods." description="Each point is the average hashrate implied by one period: its difficulty and the time its 2,016 blocks took.">
      <DataSeries metric="hashrateEH" history={history} />
    </DataSection>
    <DataNext items={[{ href: '/data/difficulty', label: 'Read difficulty estimates', note: 'Inspect the current point estimate and its limitations.' }, { href: '/methodology/difficulty-index', label: 'Inspect the methodology', note: 'See which inputs a forecast uses and how it is calculated.' }]} />
  </DataDetail>
}
