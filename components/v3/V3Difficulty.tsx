import { getDifficultyAnalytics } from '@/lib/bitcoin-analytics'
import { difficultyFreshness, type BackendData, type DifficultyAnalytics } from '@/lib/bitcoin-analytics-contract'
import { seo } from '@/lib/seo'
import { getLandingHistory } from '@/lib/server/landing-history'
import { DifficultyReadingPanel } from './data-reading'
import { DataDetail, DataNext, DataSection, DataSeries, dataCopy } from './DataDetail'

export const dynamic = 'force-dynamic'

const signedPercent = (ratio: number) => `${ratio < 0 ? '−' : '+'}${Math.abs(ratio * 100).toFixed(2)}%`
const utc = (seconds: number) => new Date(seconds * 1000).toLocaleString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false })

/** The live estimate, or null when the reading is missing or out of date. */
function estimate(result: BackendData<DifficultyAnalytics>) {
  if (result.status !== 'available' || difficultyFreshness(result.data) === 'stale') return null
  const data = result.data
  return {
    change: signedPercent(data.next_difficulty_pct_changes),
    falling: data.next_difficulty_pct_changes < 0,
    block: data.next_difficulty_adjustment_block_height.toLocaleString('en-US'),
    when: utc(data.next_adjustment_timestamp),
  }
}

// The title carries the live number: it is what people search for and what AI answers quote.
export async function generateMetadata() {
  const next = estimate(await getDifficultyAnalytics())
  return seo({
    title: next ? `Next Bitcoin difficulty adjustment: ${next.change} est. at block ${next.block}` : 'Next Bitcoin difficulty adjustment',
    description: next
      ? `The next Bitcoin difficulty adjustment is estimated at ${next.change} at block ${next.block}, around ${next.when} UTC. See the current reading, its limits and the last 25 adjustments.`
      : 'The next Bitcoin difficulty adjustment estimate, its limits and the last 25 adjustments, from the Doefin data API.',
    path: '/data/difficulty',
    absoluteTitle: true,
  })
}

export default async function V3Difficulty() {
  const [result, history] = await Promise.all([getDifficultyAnalytics(), getLandingHistory()])
  const next = estimate(result)
  const summary = next
    ? `The next Bitcoin difficulty adjustment is estimated at ${next.change} at block ${next.block}, around ${next.when} UTC, from the blocks mined since the last adjustment.`
    : 'The estimate is delayed: the data API has not reported a current reading. This page shows no substitute values.'
  return <DataDetail title="Next Bitcoin difficulty adjustment" summary={summary} category="Difficulty" current="difficulty" crumbs={[{ name: 'Difficulty', href: '/data/difficulty' }]}>
    <DifficultyReadingPanel result={result} detail />
    <DataSection id="direction" title="Will Bitcoin mining difficulty go down at the next adjustment?">
      <p className={dataCopy}>{next
        ? next.falling
          ? `The current estimate says yes: ${next.change} at block ${next.block}. It moves with every block until the adjustment, so check it again closer to the date.`
          : `The current estimate says no: it points to ${next.change} at block ${next.block}. It moves with every block until the adjustment, so check it again closer to the date.`
        : 'The estimate is delayed, so this page cannot answer it now.'}</p>
    </DataSection>
    <DataSection id="observation-context" title="An estimate without a forecast range." description="The analytics API supplies the values above. It does not publish a lower and upper forecast limit or a saved record for each adjustment.">
      <p className={dataCopy}>The percentage change shows how far the estimated next difficulty is above or below the current level. It is converted from the ratio returned by the API.</p>
    </DataSection>
    <DataSection id="history" title="How difficulty has changed over the last 25 adjustments." description="Difficulty is reset every 2,016 blocks. Each step below is one adjustment, read from the block where it took effect.">
      <DataSeries metric="difficultyT" history={history} />
    </DataSection>
    <DataNext items={[{ href: '/methodology/difficulty-index', label: 'Inspect the methodology', note: 'The inputs and calculation needed to repeat a forecast and assess its range.' }, { href: '/tools/difficulty-exposure', label: 'Estimate BTC production', note: 'Use your own fleet and difficulty scenarios.' }]} />
  </DataDetail>
}
