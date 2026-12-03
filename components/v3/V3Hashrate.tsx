import Link from '@/components/routing/SiteLink'
import { FAQ } from '@/components/content/FAQ'
import { RelatedLinks } from '@/components/content/RelatedLinks'
import { getCurrentHashrate } from '@/lib/bitcoin-analytics'
import { blockNumber, DATA_REPO, difficultyText, doiUrl, hashrateFacts, hashrateText, longDate, signedPercent } from '@/lib/datasets'
import { getDailyHashrate, getDatasetBundle, type DailyRow } from '@/lib/server/datasets'
import { seo } from '@/lib/seo'
import { HashrateReadingPanel } from './data-reading'
import { HistoryChart } from './data/HistoryChart'
import { DataDelayed, DatasetJsonLd, DatasetShell, DownloadAndCite, FieldTable, KeyFacts, Section, SignpostLinks, dataCopy, dataLink } from './data/DatasetParts'

const PATH = '/data/hashrate'

export async function generateMetadata() {
  const data = await getDailyHashrate()
  const latest = data ? hashrateFacts(data.rows).latest : null
  return seo({
    title: 'Bitcoin hashrate history since 2009: free daily CSV',
    description: latest
      ? `Daily Bitcoin network hashrate estimates since January 2009, over 144 and 2,016 blocks, by Bitcoin Core's method. ${longDate(latest.date)}: ${hashrateText(latest.hashrate_2016_hs)}. Free CSV, CC BY 4.0.`
      : "Daily Bitcoin network hashrate estimates since January 2009, over 144 and 2,016 blocks, by Bitcoin Core's method. Free CSV and JSON under CC BY 4.0.",
    path: PATH,
    absoluteTitle: true,
  })
}

const estimate = (value: number | null) => value === null ? 'None' : hashrateText(value)

export default async function V3Hashrate() {
  const [data, bundle, live] = await Promise.all([getDailyHashrate(), getDatasetBundle('hashrate-daily'), getCurrentHashrate()])
  const crumbs = [{ name: 'Data', href: '/data' }, { name: 'Hashrate history', href: PATH }]
  if (!data || !bundle) {
    return <DatasetShell eyebrow="Open dataset" title="Bitcoin hashrate history" crumbs={crumbs} lead={<p>Daily estimates of Bitcoin network hashrate since January 2009, free to download as CSV or JSON under CC BY 4.0.</p>}>
      <DataDelayed what="The hashrate history" />
    </DatasetShell>
  }
  const { rows, as_of_block: asOf } = data
  const facts = hashrateFacts(rows)
  const { latest, latest144, peak } = facts
  const recent = rows.slice(-14).reverse()
  // One point a week is plenty for a chart that spans 17 years; the files hold every day.
  const dayClause = latest144.hashrate_144_hs === null ? '' : ` Over the last 144 blocks, about one day, it was ${hashrateText(latest144.hashrate_144_hs)}.`
  const points = rows.filter((row, i) => row.hashrate_2016_hs !== null && (i % 7 === 0 || i === rows.length - 1))
  const faq = [
    {
      q: 'What is Bitcoin\'s hashrate today?',
      a: `On ${longDate(latest.date)}, Bitcoin's network hashrate was an estimated ${hashrateText(latest.hashrate_2016_hs)} over the last 2,016 blocks, about two weeks.${dayClause} Both are estimates from difficulty and block times, not a count of machines.`,
    },
    {
      q: 'How is Bitcoin hashrate estimated?',
      a: 'Hashrate is estimated as the work that the difficulty of each block implies, divided by the time the blocks took to arrive. Doefin Research uses the method of Bitcoin Core\'s getnetworkhashps, over windows of 144 and 2,016 blocks.',
    },
    {
      q: 'Where can I download historical Bitcoin hashrate data?',
      a: `Doefin Research publishes a daily Bitcoin hashrate estimate for every day since 3 January 2009 as free CSV and JSON files under CC BY 4.0. The files are at github.com/${DATA_REPO.slug}, update daily and can be cited with the DOI ${bundle.pkg.conceptDoi}.`,
    },
    {
      q: 'Why do hashrate figures differ between sources?',
      a: 'Sources use different windows and methods. Blocks arrive at random and miners set their timestamps, so a short window reacts faster but is noisier. Over 144 blocks, chance alone gives the estimate a typical error of about 8%. Compare figures only when they use the same window.',
    },
  ]

  return <DatasetShell
    eyebrow="Open dataset"
    title="Bitcoin hashrate history"
    crumbs={crumbs}
    lead={<>
      <p>Daily estimates of Bitcoin network hashrate since 3 January 2009, free to download as CSV or JSON under CC BY 4.0. On {longDate(latest.date)}, the estimate over the last 2,016 blocks was {hashrateText(latest.hashrate_2016_hs)}{latest144.hashrate_144_hs === null ? null : <>, and over the last 144 blocks {hashrateText(latest144.hashrate_144_hs)}</>}.</p>
      <p>Hashrate is not counted. It is estimated from the work the difficulty implies and the time the blocks took, by the method Bitcoin Core uses. The dataset has one row per UTC day: {blockNumber(rows.length)} rows to block {blockNumber(asOf.height)}.</p>
    </>}
  >
    <DatasetJsonLd schemaOrg={bundle.schemaOrg} path={PATH} dateModified={asOf.time.slice(0, 10)} />
    <SignpostLinks pkg={bundle.pkg} names={['hashrate-daily']} />

    <div className="mt-8">
      <HistoryChart
        label={`Estimated Bitcoin network hashrate over 2,016 blocks, January 2009 to ${longDate(latest.date)}`}
        caption={`The estimate rose from ${hashrateText(points[0].hashrate_2016_hs ?? 0)} on ${longDate(points[0].date)} to ${hashrateText(latest.hashrate_2016_hs)} on ${longDate(latest.date)}. Its highest value was ${hashrateText(peak.hashrate_2016_hs)}, on ${longDate(peak.date)}. One point a week; every day is in the files.`}
        unitNote="Hashes per second: EH/s is 10¹⁸, PH/s 10¹⁵, TH/s 10¹² and MH/s 10⁶."
        labels={{ 6: '1 MH/s', 9: '1 GH/s', 12: '1 TH/s', 15: '1 PH/s', 18: '1 EH/s', 21: '1 ZH/s' }}
        points={points.map(row => ({ time: Date.parse(row.date), value: row.hashrate_2016_hs ?? 0 }))}
      />
    </div>

    <Section id="key-figures" title="Key figures" intro={<>Computed from the dataset, as of block {blockNumber(asOf.height)} on {longDate(asOf.time)}.</>}>
      <KeyFacts items={[
        { label: 'Estimate over 2,016 blocks', value: hashrateText(latest.hashrate_2016_hs), note: `To block ${blockNumber(latest.height)}, ${longDate(latest.date)}. About two weeks of blocks.` },
        { label: 'Estimate over 144 blocks', value: estimate(latest144.hashrate_144_hs), note: `To block ${blockNumber(latest144.height)}, ${longDate(latest144.date)}. About one day of blocks, so noisier.` },
        { label: 'Highest estimate over 2,016 blocks', value: hashrateText(peak.hashrate_2016_hs), note: `On ${longDate(peak.date)}, at block ${blockNumber(peak.height)}.` },
        { label: 'Change over the last year', value: facts.yearChangePct === null ? 'None' : signedPercent(facts.yearChangePct), note: facts.yearEarlier ? `From ${hashrateText(facts.yearEarlier.hashrate_2016_hs ?? 0)} on ${longDate(facts.yearEarlier.date)}, over 2,016 blocks.` : undefined },
      ]} />
    </Section>

    <Section id="recent" title="The last 14 days" intro="One row per UTC day, newest first, read at the highest block whose timestamp falls on that day.">
      <DailyTable rows={recent} />
    </Section>

    <DownloadAndCite name="hashrate-daily" pkg={bundle.pkg} manifest={bundle.manifest} version={bundle.version} />
    <FieldTable resource={bundle.resource} />

    <Section id="method" title="How the estimates are made" intro={<>The full method is at <Link className={dataLink} href="/methodology/hashrate-estimates">How the hashrate estimates are made</Link>.</>}>
      <div className={'max-w-3xl space-y-3 ' + dataCopy}>
        <p>Each block proves an expected amount of work, set by its difficulty. The estimate adds up that work over a window of blocks and divides it by the time between the earliest and latest timestamps in the window. Bitcoin Core&apos;s getnetworkhashps works the same way.</p>
        <p>The estimates are empty before block 144 and block 2,016, when the windows are not yet full. They are rounded to 7 significant figures.</p>
      </div>
    </Section>

    <FAQ title="Questions people ask" items={faq} />

    <Section id="live" title="Live estimates" intro="These come from the Doefin data API, not from the dataset, and include a 120-block window. They update with every block.">
      <HashrateReadingPanel result={live} detail />
    </Section>

    <p className={'mt-10 ' + dataCopy}>Cite the data as Doefin Research, with the DOI <a className={dataLink} href={doiUrl(bundle.pkg.conceptDoi)}>{bundle.pkg.conceptDoi}</a>.</p>
    <RelatedLinks href={PATH} />
  </DatasetShell>
}

function DailyTable({ rows }: { rows: DailyRow[] }) {
  return <div className="overflow-x-auto rounded-panel border border-white/10">
    <table className="tabular w-full text-left text-sm">
      <caption className="sr-only">Bitcoin network hashrate estimates for the last 14 days, newest first</caption>
      <thead className="bg-ink/25 text-xs text-subtle"><tr>
        <th scope="col" className="px-4 py-3">Date (UTC)</th>
        <th scope="col" className="px-4 py-3">Block</th>
        <th scope="col" className="px-4 py-3">Blocks that day</th>
        <th scope="col" className="px-4 py-3">Difficulty</th>
        <th scope="col" className="px-4 py-3">Over 144 blocks</th>
        <th scope="col" className="px-4 py-3">Over 2,016 blocks</th>
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.date} className="border-t border-white/10">
        <th scope="row" className="px-4 py-2.5 font-semibold"><time dateTime={row.date}>{longDate(row.date)}</time></th>
        <td className="px-4 py-2.5">{blockNumber(row.height)}</td>
        <td className="px-4 py-2.5">{row.blocks}</td>
        <td className="px-4 py-2.5">{difficultyText(row.difficulty)}</td>
        <td className="px-4 py-2.5">{estimate(row.hashrate_144_hs)}</td>
        <td className="px-4 py-2.5">{estimate(row.hashrate_2016_hs)}</td>
      </tr>)}</tbody>
    </table>
  </div>
}
