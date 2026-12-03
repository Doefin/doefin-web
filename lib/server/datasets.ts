import 'server-only'

import { DATA_REPO, rawUrl } from '@/lib/datasets'

/**
 * The open datasets, read from their public repository (github.com/Doefin/bitcoin-mining-data).
 *
 * The files are rebuilt every day from the Bitcoin peer-to-peer network, never from Doefin's
 * backend, and every environment reads the same public files. Their metadata (titles, field
 * definitions, licence, DOI) has one source, the repository's datapackage.json: this site
 * reads it and never restates it.
 *
 * Each read is cached for an hour. A file that fails to load or to validate returns null,
 * and the page says the data is delayed instead of showing substitute values.
 */

const REVALIDATE_SECONDS = 3600

export type AsOfBlock = { height: number; hash: string; time: string }

export type AdjustmentRow = {
  epoch: number
  start_height: number
  start_time: string
  start_hash: string
  bits: string
  difficulty: number
  change_pct: number | null
  end_height: number
  end_time: string
  complete: boolean
  blocks: number
  duration_seconds: number
  mean_block_interval_seconds: number | null
  hashrate_hs: number | null
}

export type DailyRow = {
  date: string
  height: number
  blocks: number
  difficulty: number
  hashrate_144_hs: number | null
  hashrate_2016_hs: number | null
}

export type DatasetField = { name: string; type: string; description: string }

export type DatasetResource = {
  name: DatasetName
  title: string
  description: string
  homepage: string
  path: string
  fields: DatasetField[]
}

export type DataPackage = {
  title: string
  subtitle: string
  description: string
  version: string
  /** When the dataset was first published, ISO 8601. */
  created: string
  conceptDoi: string
  /** The package's Wikidata item, such as Q142365621, when it has one. */
  wikidata: string | null
  repository: string
  license: { name: string; title: string; path: string }
  updateFrequency: string
  temporalCoverageStart: string
  resources: DatasetResource[]
}

export type DatasetName = 'difficulty-adjustments' | 'hashrate-daily'
export type ManifestFile = { bytes: number; sha256: string }
export type Manifest = {
  as_of_block: AsOfBlock
  datasets: Record<DatasetName, { rows: number; files: Record<string, ManifestFile> }>
}

type Rows<T> = { as_of_block: AsOfBlock; rows: T[] }

async function fetchFile(path: string) {
  const response = await fetch(rawUrl(path), {
    next: { revalidate: REVALIDATE_SECONDS, tags: ['datasets'] },
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response
}

async function read(path: string): Promise<unknown> {
  return (await fetchFile(path)).json()
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isNullableNumber = (value: unknown) => value === null || isNumber(value)
const isInteger = (value: unknown): value is number => Number.isSafeInteger(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value.length > 0
const isTime = (value: unknown): value is string => isText(value) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)

function asOfBlock(value: unknown): AsOfBlock {
  if (!isRecord(value) || !isInteger(value.height) || !isText(value.hash) || !isTime(value.time)) throw new Error('Invalid as_of_block')
  return { height: value.height, hash: value.hash, time: value.time }
}

function adjustmentRow(value: unknown, epoch: number): AdjustmentRow {
  if (!isRecord(value)) throw new Error(`Epoch ${epoch}: not an object`)
  const valid = value.epoch === epoch
    && value.start_height === epoch * 2016
    && isTime(value.start_time) && isText(value.start_hash) && isText(value.bits)
    && isNumber(value.difficulty) && value.difficulty > 0
    && isNullableNumber(value.change_pct)
    && isInteger(value.end_height) && isTime(value.end_time)
    && typeof value.complete === 'boolean'
    && isInteger(value.blocks) && value.blocks === (value.end_height as number) - epoch * 2016 + 1
    && isInteger(value.duration_seconds)
    && isNullableNumber(value.mean_block_interval_seconds)
    && isNullableNumber(value.hashrate_hs)
  if (!valid) throw new Error(`Epoch ${epoch}: invalid row`)
  return value as AdjustmentRow
}

function dailyRow(value: unknown, previous?: DailyRow): DailyRow {
  const valid = isRecord(value)
    && isText(value.date) && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && isInteger(value.height) && isInteger(value.blocks)
    && isNumber(value.difficulty) && value.difficulty > 0
    && isNullableNumber(value.hashrate_144_hs) && isNullableNumber(value.hashrate_2016_hs)
    && (!previous || (value.date > previous.date && value.height > previous.height))
  if (!valid) throw new Error('Invalid daily row')
  return value as DailyRow
}

async function adjustments(): Promise<Rows<AdjustmentRow>> {
  const data = await read('data/difficulty-adjustments.json')
  if (!isRecord(data) || !Array.isArray(data.rows) || data.rows.length < 2) throw new Error('No adjustment rows')
  const as_of_block = asOfBlock(data.as_of_block)
  const rows = data.rows.map((row, epoch) => adjustmentRow(row, epoch))
  const last = rows[rows.length - 1]
  if (last.end_height !== as_of_block.height || rows.slice(0, -1).some(row => !row.complete)) throw new Error('Adjustment rows do not reach the stated block')
  return { as_of_block, rows }
}

async function daily(): Promise<Rows<DailyRow>> {
  const data = await read('data/hashrate-daily.json')
  if (!isRecord(data) || !Array.isArray(data.rows) || data.rows.length < 2) throw new Error('No daily rows')
  const as_of_block = asOfBlock(data.as_of_block)
  const rows: DailyRow[] = []
  for (const row of data.rows) rows.push(dailyRow(row, rows[rows.length - 1]))
  if (rows[rows.length - 1].height !== as_of_block.height) throw new Error('Daily rows do not reach the stated block')
  return { as_of_block, rows }
}

async function dataPackage(): Promise<DataPackage> {
  const data = await read('datapackage.json')
  if (!isRecord(data) || !isText(data.title) || !isText(data.conceptDoi) || !Array.isArray(data.resources) || !Array.isArray(data.licenses)) throw new Error('Invalid datapackage.json')
  const license = data.licenses[0]
  if (!isRecord(license) || !isText(license.name) || !isText(license.title) || !isText(license.path)) throw new Error('No licence')
  const resources = data.resources.map((resource): DatasetResource => {
    if (!isRecord(resource) || !isRecord(resource.schema) || !Array.isArray(resource.schema.fields)) throw new Error('Invalid resource')
    const { name, title, description, homepage, path } = resource
    if (name !== 'difficulty-adjustments' && name !== 'hashrate-daily') throw new Error(`Unknown resource ${String(name)}`)
    if (!isText(title) || !isText(description) || !isText(homepage) || !isText(path)) throw new Error(`${name}: missing text`)
    const fields = resource.schema.fields.map(field => {
      if (!isRecord(field) || !isText(field.name) || !isText(field.type) || !isText(field.description)) throw new Error(`${name}: invalid field`)
      return { name: field.name, type: field.type, description: field.description }
    })
    return { name, title, description, homepage, path, fields }
  })
  return {
    title: data.title,
    subtitle: isText(data.subtitle) ? data.subtitle : '',
    description: isText(data.description) ? data.description : '',
    version: isText(data.version) ? data.version : '',
    created: isTime(data.created) ? data.created : '2026-12-02T00:00:00Z',
    conceptDoi: data.conceptDoi,
    wikidata: isText(data.wikidata) && /^Q\d+$/.test(data.wikidata) ? data.wikidata : null,
    repository: isText(data.repository) ? data.repository : DATA_REPO.url,
    license: { name: license.name, title: license.title, path: license.path },
    updateFrequency: isText(data.updateFrequency) ? data.updateFrequency : 'daily',
    temporalCoverageStart: isText(data.temporalCoverageStart) ? data.temporalCoverageStart : '2009-01-03',
    resources,
  }
}

async function manifest(): Promise<Manifest> {
  const data = await read('data/manifest.json')
  if (!isRecord(data) || !isRecord(data.datasets)) throw new Error('Invalid manifest')
  const as_of_block = asOfBlock(data.as_of_block)
  for (const name of ['difficulty-adjustments', 'hashrate-daily'] as const) {
    const entry = data.datasets[name]
    if (!isRecord(entry) || !isInteger(entry.rows) || !isRecord(entry.files)) throw new Error(`Manifest: ${name}`)
    for (const file of Object.values(entry.files)) {
      if (!isRecord(file) || !isInteger(file.bytes) || !isText(file.sha256)) throw new Error(`Manifest: ${name} file`)
    }
  }
  return { as_of_block, datasets: data.datasets as Manifest['datasets'] }
}

async function schemaOrg(name: DatasetName | 'bitcoin-mining-data'): Promise<Record<string, unknown>> {
  const data = await read(`dist/schema-org/${name}.jsonld`)
  if (!isRecord(data) || data['@type'] !== 'Dataset' || !isText(data.name) || !isText(data.license) || !Array.isArray(data.distribution)) {
    throw new Error(`Invalid schema.org file for ${name}`)
  }
  return data
}

/** The CSV exactly as published, one string per line, header first. */
async function csvLines(name: DatasetName): Promise<string[]> {
  const lines = (await (await fetchFile(`data/${name}.csv`)).text()).split('\n').filter(Boolean)
  if (lines.length < 2 || lines.some(line => line.includes('"'))) throw new Error(`${name}.csv: unexpected content`)
  return lines
}

const orNull = async <T>(load: () => Promise<T>): Promise<T | null> => {
  try { return await load() } catch { return null }
}

export const getAdjustments = () => orNull(adjustments)
export const getDailyHashrate = () => orNull(daily)
export const getDataPackage = () => orNull(dataPackage)
export const getManifest = () => orNull(manifest)
export const getSchemaOrg = (name: DatasetName) => orNull(() => schemaOrg(name))
/** The whole package as one Dataset, once the repository publishes it; null until then. */
export const getPackageSchemaOrg = () => orNull(() => schemaOrg('bitcoin-mining-data'))
export const getCsvLines = (name: DatasetName) => orNull(() => csvLines(name))

/** Everything a dataset page needs, or null when any part is unavailable. */
export async function getDatasetBundle(name: DatasetName) {
  const [pkg, files, json] = await Promise.all([getDataPackage(), getManifest(), getSchemaOrg(name)])
  const resource = pkg?.resources.find(item => item.name === name)
  if (!pkg || !files || !json || !resource) return null
  // The release the current files belong to, such as epoch-485, as the repository states it.
  const version = typeof json.version === 'string' && /^epoch-\d+$/.test(json.version) ? json.version : null
  return { pkg, manifest: files, resource, schemaOrg: json, version }
}
