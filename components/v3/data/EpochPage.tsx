import { notFound } from 'next/navigation'
import Link from '@/components/routing/SiteLink'
import { blockNumber, changeWords, citation, DATA_REPO, difficultyText, doiUrl, durationText, epochPath, hashrateText, intervalText, longDate, longDateTime, rawUrl, signedPercent, TARGET_PERIOD_SECONDS } from '@/lib/datasets'
import { getAdjustments, getCsvLines, getDataPackage, type AdjustmentRow } from '@/lib/server/datasets'
import { seo } from '@/lib/seo'
import { CopyButton } from './CopyButton'
import { DatasetShell, KeyFacts, Section, dataCopy, dataLink } from './DatasetParts'

/**
 * One dated, permanent page per difficulty period, built from that period's row of the
 * dataset. A complete period never changes, so its page never changes either: this is the
 * corpus that can be cited by date, one URL per adjustment.
 */
type Props = { params: Promise<{ epoch: string }> }

const parseEpoch = (value: string) => /^(0|[1-9]\d{0,5})$/.test(value) ? Number(value) : null

async function load(params: Props['params']) {
  const epoch = parseEpoch((await params).epoch)
  if (epoch === null) return null
  const data = await getAdjustments()
  const row = data?.rows[epoch]
  if (!data || !row) return null
  return { data, row, previous: data.rows[epoch - 1], next: data.rows[epoch + 1] }
}

const titleFor = (row: AdjustmentRow) => row.change_pct === null
  ? 'Bitcoin difficulty period 0: from the genesis block, 3 January 2009'
  : `Bitcoin difficulty adjustment, ${longDate(row.start_time)}: ${signedPercent(row.change_pct)}`

function summaryFor(row: AdjustmentRow, previous: AdjustmentRow | undefined) {
  if (row.change_pct === null || !previous) return `Bitcoin's first difficulty period began with the genesis block on ${longDate(row.start_time)}, at the minimum difficulty of 1.00.`
  const from = difficultyText(previous.difficulty)
  const to = difficultyText(row.difficulty)
  if (row.change_pct === 0) return `Bitcoin's mining difficulty stayed at ${to} at block ${blockNumber(row.start_height)} on ${longDate(row.start_time)}. The period before was slower than the target, and difficulty cannot fall below its minimum.`
  return `Bitcoin's mining difficulty ${changeWords(row.change_pct)} at block ${blockNumber(row.start_height)} on ${longDate(row.start_time)}, from ${from} to ${to}.`
}

/** Under 180 characters: what changed, where, when, and how long the period took. */
function descriptionFor(row: AdjustmentRow) {
  const length = row.complete ? `The period took ${durationText(row.duration_seconds)}.` : 'The period is in progress.'
  const change = row.change_pct === null
    ? `Bitcoin's first difficulty period began with the genesis block on ${longDate(row.start_time)}, at difficulty 1.00.`
    : row.change_pct === 0
      ? `Bitcoin difficulty stayed at ${difficultyText(row.difficulty)} at block ${blockNumber(row.start_height)} on ${longDate(row.start_time)}.`
      : `Bitcoin difficulty ${changeWords(row.change_pct).replace(' by ', ' ')} to ${difficultyText(row.difficulty)} at block ${blockNumber(row.start_height)} on ${longDate(row.start_time)}.`
  return `${change} ${length} Data: Doefin Research, CC BY 4.0.`
}

function paceFor(row: AdjustmentRow) {
  if (!row.complete) return null
  const ratio = row.duration_seconds / TARGET_PERIOD_SECONDS
  const percent = Math.abs(ratio - 1) * 100
  if (percent < 0.5) return 'almost exactly the target of 14 days'
  return `${percent.toFixed(1)}% ${ratio < 1 ? 'faster' : 'slower'} than the target of 14 days`
}

export async function epochMetadata({ params }: Props) {
  const loaded = await load(params)
  if (!loaded) return {}
  const { row } = loaded
  return seo({
    title: titleFor(row),
    description: descriptionFor(row),
    path: epochPath(row.epoch),
    absoluteTitle: true,
  })
}

export async function EpochPage({ params }: Props) {
  const [loaded, pkg, csv] = await Promise.all([load(params), getDataPackage(), getCsvLines('difficulty-adjustments')])
  if (!loaded) notFound()
  const { data, row, previous, next } = loaded
  const pace = paceFor(row)
  const asOf = data.as_of_block
  // The row exactly as the CSV publishes it, when the CSV and the JSON describe the same block.
  const line = csv?.[row.epoch + 1]
  const csvRow = csv && line?.startsWith(`${row.epoch},${row.start_height},`) && line.split(',')[7] === String(row.end_height) ? { header: csv[0], line } : null
  const cite = pkg ? citation(pkg) : null

  return <DatasetShell
    eyebrow={`Difficulty period ${row.epoch}`}
    title={row.epoch === 0 ? 'The first difficulty period' : `Difficulty adjustment at block ${blockNumber(row.start_height)}`}
    crumbs={[{ name: 'Data', href: '/data' }, { name: 'Difficulty history', href: '/data/difficulty' }, { name: `Period ${row.epoch}`, href: epochPath(row.epoch) }]}
    lead={<>
      <p>{summaryFor(row, previous)}</p>
      <p>{row.complete
        ? `The ${blockNumber(row.blocks)} blocks of period ${row.epoch} took ${durationText(row.duration_seconds)}, ${pace}.`
        : `Period ${row.epoch} is in progress: ${blockNumber(row.blocks)} of 2,016 blocks as of block ${blockNumber(asOf.height)}, ${longDateTime(asOf.time)}. This page updates once a day until the period ends.`}</p>
    </>}
  >
    <Section id="figures" title="The period in figures">
      <KeyFacts items={[
        { label: 'Difficulty', value: difficultyText(row.difficulty), note: <>Exact value <span className="break-all">{row.difficulty.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>. nBits <code>{row.bits}</code>.</> },
        { label: 'Change at the adjustment', value: row.change_pct === null ? 'None' : signedPercent(row.change_pct, 2), note: previous ? `From ${difficultyText(previous.difficulty)} in period ${previous.epoch}.` : 'The first period has no adjustment.' },
        { label: 'First block', value: blockNumber(row.start_height), note: <><time dateTime={row.start_time}>{longDateTime(row.start_time)}</time>. Hash <code className="break-all">{row.start_hash}</code></> },
        { label: row.complete ? 'Last block' : 'Latest block', value: blockNumber(row.end_height), note: <time dateTime={row.end_time}>{longDateTime(row.end_time)}</time> },
        { label: row.complete ? 'Length' : 'Length so far', value: durationText(row.duration_seconds), note: row.mean_block_interval_seconds === null ? undefined : `An average of ${intervalText(row.mean_block_interval_seconds)} a block, against a target of 10 minutes.` },
        { label: 'Estimated hashrate', value: row.hashrate_hs === null ? 'None' : hashrateText(row.hashrate_hs), note: row.hashrate_hs === null ? 'The first period has no estimate.' : `Over the period's ${blockNumber(row.blocks)} blocks, by Bitcoin Core's method.` },
      ]} />
    </Section>

    <nav aria-label="Other periods" className="mt-10 grid gap-4 sm:grid-cols-2">
      {previous ? <Link href={epochPath(previous.epoch)} className="rounded-panel border border-white/10 p-5 hover:border-brand/40">
        <span className="text-xs text-subtle">Previous period</span>
        <span className="mt-1 block text-sm font-bold text-highlight">← Period {previous.epoch}, {longDate(previous.start_time)}</span>
        <span className="mt-1 block text-xs text-subtle">{previous.change_pct === null ? 'The genesis period' : `${signedPercent(previous.change_pct)} at block ${blockNumber(previous.start_height)}`}</span>
      </Link> : <span />}
      {next && <Link href={epochPath(next.epoch)} className="rounded-panel border border-white/10 p-5 text-right hover:border-brand/40">
        <span className="text-xs text-subtle">Next period</span>
        <span className="mt-1 block text-sm font-bold text-highlight">Period {next.epoch}, {longDate(next.start_time)} →</span>
        <span className="mt-1 block text-xs text-subtle">{next.change_pct === null ? '' : `${signedPercent(next.change_pct)} at block ${blockNumber(next.start_height)}`}</span>
      </Link>}
    </nav>

    <Section id="row" title="This row in the dataset" intro={<>Period {row.epoch} is row {row.epoch} of <Link className={dataLink} href="/data/difficulty">Bitcoin difficulty adjustments</Link>. The fields are defined on that page.</>}>
      {csvRow && <pre className="overflow-x-auto rounded-panel border border-white/10 bg-ink/60 p-4 text-xs leading-relaxed text-body"><code>{csvRow.header}{'\n'}{csvRow.line}</code></pre>}
      <p className={'mt-3 ' + dataCopy}>Download the whole file: <a className={dataLink} href={rawUrl('data/difficulty-adjustments.csv')}>CSV</a> or <a className={dataLink} href={rawUrl('data/difficulty-adjustments.json')}>JSON</a>, from <a className={dataLink} href={DATA_REPO.url}>github.com/{DATA_REPO.slug}</a>.</p>
    </Section>

    {pkg && <link rel="cite-as" href={doiUrl(pkg.conceptDoi)} />}
    {cite && pkg && <Section id="cite" title="Cite this period">
      <p className="max-w-3xl text-sm leading-relaxed text-body">{cite.text}, period {row.epoch}.</p>
      <div className="mt-3"><CopyButton text={`${cite.text}, period ${row.epoch}.`} label="Copy the citation" /></div>
      <p className={'mt-4 max-w-3xl ' + dataCopy}>The DOI <a className={dataLink} href={doiUrl(pkg.conceptDoi)}>{pkg.conceptDoi}</a> always points to the latest version. Licence: CC BY 4.0, crediting Doefin Research.</p>
    </Section>}
  </DatasetShell>
}
