/**
 * Shared facts and arithmetic for the open datasets. No I/O: the server reader is
 * lib/server/datasets.ts, and the types it validates are reused here.
 */
import type { AdjustmentRow, DailyRow, DataPackage, DatasetName } from '@/lib/server/datasets'

const SLUG = 'Doefin/bitcoin-mining-data'

/** The public repository that holds the files. Its datapackage.json is the metadata source. */
export const DATA_REPO = {
  slug: SLUG,
  url: `https://github.com/${SLUG}`,
  raw: `https://raw.githubusercontent.com/${SLUG}/main`,
  releases: `https://github.com/${SLUG}/releases`,
  datasheet: `https://github.com/${SLUG}/blob/main/DATASHEET.md`,
  organisation: 'https://github.com/Doefin',
} as const

export const rawUrl = (path: string) => `${DATA_REPO.raw}/${path}`
export const blobUrl = (path: string) => `${DATA_REPO.url}/blob/main/${path}`
export const doiUrl = (doi: string) => `https://doi.org/${doi}`
export const wikidataUrl = (item: string) => `https://www.wikidata.org/wiki/${item}`
export const releaseUrl = (tag: string) => `${DATA_REPO.releases}/tag/${tag}`

/** The one page on doefin.com for each dataset. */
export const DATASET_PAGES: Record<DatasetName, string> = {
  'difficulty-adjustments': '/data/difficulty',
  'hashrate-daily': '/data/hashrate',
}
export const DATA_CATALOG_PATH = '/data'
export const epochPath = (epoch: number) => `/data/difficulty/epoch/${epoch}`

/** The files of one dataset, in the order the page lists them. */
export const datasetFiles = (name: DatasetName) => [
  { format: 'CSV', file: `${name}.csv`, url: rawUrl(`data/${name}.csv`) },
  { format: 'JSON', file: `${name}.json`, url: rawUrl(`data/${name}.json`) },
]

// ---------- formatting ----------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "27 November 2026", in UTC. */
export function longDate(iso: string) {
  const date = new Date(iso)
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

/** "27 November 2026, 14:05 UTC". */
export function longDateTime(iso: string) {
  const date = new Date(iso)
  return `${longDate(iso)}, ${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')} UTC`
}

export const blockNumber = (height: number) => height.toLocaleString('en-US')

const scaled = (value: number, steps: [number, string][], digits: number) => {
  for (const [size, suffix] of steps) {
    if (value >= size) return `${(value / size).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`
  }
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/** Difficulty in the house style: 145.09T, 1.59M, 1.00. Difficulty has no unit. */
export const difficultyText = (value: number) => scaled(value, [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'K']], 2)

/** Hashrate with its unit: 1,004 EH/s, 2.41 PH/s, 7.15 MH/s. */
export function hashrateText(hs: number) {
  const units: [number, string][] = [[1e18, 'EH/s'], [1e15, 'PH/s'], [1e12, 'TH/s'], [1e9, 'GH/s'], [1e6, 'MH/s'], [1e3, 'kH/s']]
  for (const [size, unit] of units) {
    if (hs >= size) {
      const value = hs / size
      return `${value.toLocaleString('en-US', { maximumFractionDigits: value >= 100 ? 0 : 2, minimumFractionDigits: value >= 100 ? 0 : 2 })} ${unit}`
    }
  }
  return `${hs.toFixed(2)} H/s`
}

/** A signed percentage with a true minus sign: +7.61%, −27.94%, 0.00%. */
export function signedPercent(value: number, digits = 2) {
  const text = Math.abs(value).toFixed(digits)
  if (Number(text) === 0) return `${(0).toFixed(digits)}%`
  return `${value < 0 ? '−' : '+'}${text}%`
}

/** "14 days 2 hours", "13 days 23 hours". */
export function durationText(seconds: number) {
  const days = Math.floor(seconds / 86_400)
  const hours = Math.round((seconds - days * 86_400) / 3600)
  const [d, h] = hours === 24 ? [days + 1, 0] : [days, hours]
  const parts = [d ? `${d} ${d === 1 ? 'day' : 'days'}` : '', h ? `${h} ${h === 1 ? 'hour' : 'hours'}` : ''].filter(Boolean)
  return parts.join(' ') || 'less than an hour'
}

/** "9 minutes 35 seconds". */
export function intervalText(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = Math.round(seconds - minutes * 60)
  const [m, s] = rest === 60 ? [minutes + 1, 0] : [minutes, rest]
  return [m ? `${m} ${m === 1 ? 'minute' : 'minutes'}` : '', s ? `${s} ${s === 1 ? 'second' : 'seconds'}` : ''].filter(Boolean).join(' ') || '0 seconds'
}

/** The two-week target a difficulty period aims for: 2,016 blocks at 10 minutes. */
export const TARGET_PERIOD_SECONDS = 2016 * 600

/** The change at the start of a period, in words: "rose by 7.61%", "fell by 27.94%". */
export function changeWords(change: number | null) {
  if (change === null) return 'started the chain'
  if (change > 0) return `rose by ${signedPercent(change).slice(1)}`
  if (change < 0) return `fell by ${signedPercent(change).slice(1)}`
  return 'stayed the same'
}

// ---------- citation ----------

export function citation(pkg: Pick<DataPackage, 'title' | 'conceptDoi' | 'created'>) {
  const year = pkg.created.slice(0, 4)
  return {
    text: `Doefin Research (${year}). ${pkg.title} [Data set]. Zenodo. ${doiUrl(pkg.conceptDoi)}`,
    bibtex: [
      '@dataset{doefin_research_bitcoin_mining_data,',
      '  author    = {{Doefin Research}},',
      `  title     = {${pkg.title}},`,
      `  year      = {${year}},`,
      '  publisher = {Zenodo},',
      `  doi       = {${pkg.conceptDoi}},`,
      `  url       = {${doiUrl(pkg.conceptDoi)}}`,
      '}',
    ].join('\n'),
  }
}

// ---------- facts computed from the rows ----------

/** Facts about the difficulty history that a reader can quote as they stand. */
export function adjustmentFacts(rows: AdjustmentRow[]) {
  // Every row after the first begins with an adjustment. Only complete periods have a final length.
  const adjusted = rows.filter((row): row is AdjustmentRow & { change_pct: number } => row.change_pct !== null)
  const complete = rows.filter(row => row.complete && row.epoch > 0)
  const by = <T>(items: T[], score: (item: T) => number) => items.reduce((best, item) => (score(item) > score(best) ? item : best))
  const current = rows[rows.length - 1]
  return {
    current,
    periods: rows.length,
    adjustments: adjusted.length,
    rises: adjusted.filter(row => row.change_pct > 0).length,
    falls: adjusted.filter(row => row.change_pct < 0).length,
    largestRise: by(adjusted, row => row.change_pct),
    largestFall: by(adjusted, row => -row.change_pct),
    longest: by(complete, row => row.duration_seconds),
    shortest: by(complete, row => -row.duration_seconds),
    firstNonOne: rows.find(row => row.difficulty > 1),
  }
}

/** Facts about the daily hashrate estimates. */
export function hashrateFacts(rows: DailyRow[]) {
  const estimated = rows.filter((row): row is DailyRow & { hashrate_2016_hs: number } => row.hashrate_2016_hs !== null)
  const latest = estimated[estimated.length - 1]
  const peak = estimated.reduce((best, row) => (row.hashrate_2016_hs > best.hashrate_2016_hs ? row : best))
  const yearEarlier = [...estimated].reverse().find(row => Date.parse(row.date) <= Date.parse(latest.date) - 365 * 86_400_000)
  return {
    days: rows.length,
    latest,
    latest144: rows[rows.length - 1],
    peak,
    yearEarlier,
    yearChangePct: yearEarlier ? (latest.hashrate_2016_hs / yearEarlier.hashrate_2016_hs - 1) * 100 : null,
  }
}
