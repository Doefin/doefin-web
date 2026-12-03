import Link from '@/components/routing/SiteLink'
import { FAQ } from '@/components/content/FAQ'
import { RelatedLinks } from '@/components/content/RelatedLinks'
import { getDifficultyAnalytics } from '@/lib/bitcoin-analytics'
import { difficultyFreshness, type BackendData, type DifficultyAnalytics } from '@/lib/bitcoin-analytics-contract'
import { adjustmentFacts, blockNumber, DATA_REPO, difficultyText, doiUrl, durationText, epochPath, longDate, signedPercent } from '@/lib/datasets'
import { getAdjustments, getDatasetBundle, type AdjustmentRow } from '@/lib/server/datasets'
import { seo } from '@/lib/seo'
import { DifficultyReadingPanel } from './data-reading'
import { HistoryChart } from './data/HistoryChart'
import { DataDelayed, DatasetJsonLd, DatasetShell, DownloadAndCite, FieldTable, KeyFacts, Section, SignpostLinks, dataCopy, dataLink } from './data/DatasetParts'

const PATH = '/data/difficulty'

export async function generateMetadata() {
  const data = await getAdjustments()
  const latest = data?.rows.at(-1)
  return seo({
    title: 'Bitcoin difficulty history since 2009: free CSV download',
    description: latest?.change_pct != null
      ? `Every Bitcoin difficulty adjustment since January 2009, with block, date, difficulty, change and period length. Latest: ${signedPercent(latest.change_pct)} at block ${blockNumber(latest.start_height)}. Free CSV, CC BY 4.0.`
      : 'Every Bitcoin difficulty adjustment since January 2009, with block, date, difficulty, change and period length. Free CSV and JSON under CC BY 4.0.',
    path: PATH,
    absoluteTitle: true,
  })
}

const signedChange = (row: AdjustmentRow) => row.change_pct === null ? 'None' : signedPercent(row.change_pct)

function nextEstimate(result: BackendData<DifficultyAnalytics>) {
  if (result.status !== 'available' || difficultyFreshness(result.data) === 'stale') return null
  const data = result.data
  return { change: signedPercent(data.next_difficulty_pct_changes * 100), falling: data.next_difficulty_pct_changes < 0, block: blockNumber(data.next_difficulty_adjustment_block_height) }
}

export default async function V3Difficulty() {
  const [data, bundle, live] = await Promise.all([getAdjustments(), getDatasetBundle('difficulty-adjustments'), getDifficultyAnalytics()])
  const crumbs = [{ name: 'Data', href: '/data' }, { name: 'Difficulty history', href: PATH }]
  if (!data || !bundle) {
    return <DatasetShell eyebrow="Open dataset" title="Bitcoin difficulty history" crumbs={crumbs} lead={<p>Every Bitcoin difficulty adjustment since January 2009, free to download as CSV or JSON under CC BY 4.0.</p>}>
      <DataDelayed what="The difficulty history" />
    </DatasetShell>
  }
  const { rows, as_of_block: asOf } = data
  const facts = adjustmentFacts(rows)
  const current = facts.current
  const recent = rows.slice(-25).reverse()
  const next = nextEstimate(live)
  const faq = [
    {
      q: 'Where can I download historical Bitcoin difficulty data?',
      a: `Doefin Research publishes every Bitcoin difficulty adjustment since January 2009 as free CSV and JSON files under CC BY 4.0. The files are at github.com/${DATA_REPO.slug}, update daily and can be cited with the DOI ${bundle.pkg.conceptDoi}.`,
    },
    {
      q: 'How often does Bitcoin difficulty adjust?',
      a: 'Bitcoin difficulty adjusts every 2,016 blocks, which takes about two weeks at the target of one block every 10 minutes. At each adjustment, difficulty can rise to at most four times its previous level or fall to a quarter of it.',
    },
    {
      q: 'What was the largest Bitcoin difficulty drop?',
      a: `The largest fall since 2009 is ${signedPercent(facts.largestFall.change_pct)}, at block ${blockNumber(facts.largestFall.start_height)} on ${longDate(facts.largestFall.start_time)}. Difficulty has fallen at ${facts.falls} of the ${facts.adjustments} adjustments up to block ${blockNumber(asOf.height)}.`,
    },
    {
      q: 'What is Bitcoin\'s mining difficulty today?',
      a: `As of block ${blockNumber(asOf.height)} on ${longDate(asOf.time)}, Bitcoin's mining difficulty is ${difficultyText(current.difficulty)}. It was set at block ${blockNumber(current.start_height)} on ${longDate(current.start_time)}, a change of ${signedChange(current)} from the period before.`,
    },
  ]

  return <DatasetShell
    eyebrow="Open dataset"
    title="Bitcoin difficulty history"
    crumbs={crumbs}
    lead={<>
      <p>Every Bitcoin difficulty adjustment since January 2009, free to download as CSV or JSON under CC BY 4.0. As of block {blockNumber(asOf.height)} on {longDate(asOf.time)}, difficulty is {difficultyText(current.difficulty)}, set by a {signedChange(current)} adjustment at block {blockNumber(current.start_height)} on {longDate(current.start_time)}.</p>
      <p>The dataset has one row per difficulty period of 2,016 blocks: {blockNumber(rows.length)} rows, the last one still in progress. Doefin Research rebuilds it every day from block headers on the Bitcoin network.</p>
    </>}
  >
    <DatasetJsonLd schemaOrg={bundle.schemaOrg} path={PATH} dateModified={asOf.time.slice(0, 10)} />
    <SignpostLinks pkg={bundle.pkg} names={['difficulty-adjustments']} />

    <div className="mt-8">
      <HistoryChart
        step
        label={`Bitcoin difficulty at every adjustment, January 2009 to ${longDate(current.start_time)}`}
        caption={`Difficulty rose from 1.00 at the genesis block to ${difficultyText(current.difficulty)} at block ${blockNumber(current.start_height)}. It stayed at the minimum of 1.00 until block ${blockNumber(facts.firstNonOne?.start_height ?? 0)}.`}
        unitNote="Difficulty has no unit. T means trillion, G billion, M million and K thousand."
        points={rows.map(row => ({ time: Date.parse(row.start_time), value: row.difficulty }))}
      />
    </div>

    <Section id="key-figures" title="Key figures" intro={<>Computed from the dataset, as of block {blockNumber(asOf.height)}.</>}>
      <KeyFacts items={[
        { label: 'Adjustments since January 2009', value: blockNumber(facts.adjustments), note: `${facts.rises} rises, ${facts.falls} falls and ${facts.adjustments - facts.rises - facts.falls} unchanged at the minimum difficulty.` },
        { label: 'Current difficulty', value: difficultyText(current.difficulty), note: <>Since block {blockNumber(current.start_height)}, {longDate(current.start_time)}: <Link className={dataLink} href={epochPath(current.epoch)}>period {current.epoch}</Link>.</> },
        { label: 'Largest rise', value: signedPercent(facts.largestRise.change_pct), note: <>At block {blockNumber(facts.largestRise.start_height)}, {longDate(facts.largestRise.start_time)}: <Link className={dataLink} href={epochPath(facts.largestRise.epoch)}>period {facts.largestRise.epoch}</Link>. The rule allows at most four times the previous level.</> },
        { label: 'Largest fall', value: signedPercent(facts.largestFall.change_pct), note: <>At block {blockNumber(facts.largestFall.start_height)}, {longDate(facts.largestFall.start_time)}: <Link className={dataLink} href={epochPath(facts.largestFall.epoch)}>period {facts.largestFall.epoch}</Link>.</> },
        { label: 'Longest period', value: durationText(facts.longest.duration_seconds), note: <>Period {facts.longest.epoch}, from {longDate(facts.longest.start_time)}. The target is 14 days.</> },
        { label: 'Shortest period', value: durationText(facts.shortest.duration_seconds), note: <>Period {facts.shortest.epoch}, from {longDate(facts.shortest.start_time)}.</> },
      ]} />
    </Section>

    <Section id="recent" title="The latest 25 adjustments" intro="Each row is one difficulty period, newest first. Its date and block are where the adjustment took effect. Every period has its own page.">
      <AdjustmentTable rows={recent} caption="The latest 25 Bitcoin difficulty adjustments, newest first" />
      <details className="mt-4 rounded-panel border border-white/10">
        <summary className="flex min-h-12 cursor-pointer items-center px-5 text-sm font-semibold text-highlight">Show all {blockNumber(rows.length)} periods, from 2009</summary>
        <AdjustmentTable rows={[...rows].reverse()} caption="Every Bitcoin difficulty period since January 2009, newest first" />
      </details>
    </Section>

    <DownloadAndCite name="difficulty-adjustments" pkg={bundle.pkg} manifest={bundle.manifest} version={bundle.version} />
    <FieldTable resource={bundle.resource} />

    <Section id="method" title="How the data are built" intro={<>The full method is at <Link className={dataLink} href="/methodology/difficulty-adjustments">How the difficulty dataset is built</Link>.</>}>
      <div className={'max-w-3xl space-y-3 ' + dataCopy}>
        <p>A script downloads every block header from ordinary Bitcoin nodes over the peer-to-peer protocol. It checks every header from the genesis block against the consensus rules. They cover its link to the header before, its proof of work, the difficulty required at its height and its timestamp.</p>
        <p>Each row is computed from those headers alone, so anyone can rebuild the files and get the same result. Miners set block timestamps, which can be out of order by an hour or more, so the length of a single period is approximate.</p>
      </div>
    </Section>

    <FAQ title="Questions people ask" items={faq} />

    <Section id="next-adjustment" title="The next adjustment" intro="This is a live estimate from the Doefin data API, not part of the dataset. It moves with every block until the adjustment.">
      <DifficultyReadingPanel result={live} detail />
      <p className={'mt-4 max-w-3xl ' + dataCopy}>{next
        ? next.falling
          ? `Will Bitcoin mining difficulty go down at the next adjustment? The current estimate says yes: ${next.change} at block ${next.block}.`
          : `Will Bitcoin mining difficulty go down at the next adjustment? The current estimate says no: it points to ${next.change} at block ${next.block}.`
        : 'The live estimate is delayed, so this page cannot say now whether difficulty will go down at the next adjustment.'}</p>
    </Section>

    <p className={'mt-10 ' + dataCopy}>Cite the data as Doefin Research, with the DOI <a className={dataLink} href={doiUrl(bundle.pkg.conceptDoi)}>{bundle.pkg.conceptDoi}</a>.</p>
    <RelatedLinks href={PATH} />
  </DatasetShell>
}

function AdjustmentTable({ rows, caption }: { rows: AdjustmentRow[]; caption: string }) {
  return <div className="overflow-x-auto rounded-panel border border-white/10">
    <table className="tabular w-full text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-ink/25 text-xs text-subtle"><tr>
        <th scope="col" className="px-4 py-3">Period</th>
        <th scope="col" className="px-4 py-3">Date (UTC)</th>
        <th scope="col" className="px-4 py-3">Block</th>
        <th scope="col" className="px-4 py-3">Difficulty</th>
        <th scope="col" className="px-4 py-3">Change</th>
        <th scope="col" className="px-4 py-3">Length</th>
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.epoch} className="border-t border-white/10">
        <th scope="row" className="px-4 py-2.5 font-semibold"><Link className={dataLink} href={epochPath(row.epoch)}>{row.epoch}</Link></th>
        <td className="px-4 py-2.5"><time dateTime={row.start_time}>{longDate(row.start_time)}</time></td>
        <td className="px-4 py-2.5">{blockNumber(row.start_height)}</td>
        <td className="px-4 py-2.5">{difficultyText(row.difficulty)}</td>
        <td className="px-4 py-2.5">{signedChange(row)}</td>
        <td className="px-4 py-2.5">{row.complete ? durationText(row.duration_seconds) : `In progress, ${blockNumber(row.blocks)} blocks`}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

