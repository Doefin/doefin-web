/**
 * The open datasets on the site agree with the files they come from.
 *
 *   node scripts/check-datasets.mjs --base=http://127.0.0.1:3039
 *
 * For each dataset page: every file it links resolves, its field table matches the CSV
 * header, its Dataset markup carries the licence, files, coverage, DOI and catalogue, and
 * the block it is "as of" is the block the published files were built at. The catalogue,
 * a period page, the API page and llms.txt are checked against the same files.
 */
import assert from 'node:assert/strict'

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7)
if (!base) { console.error('Usage: node scripts/check-datasets.mjs --base=<running site>'); process.exit(1) }

const RAW = 'https://raw.githubusercontent.com/Doefin/bitcoin-mining-data/main'
const DATASETS = [
  { name: 'difficulty-adjustments', page: '/data/difficulty' },
  { name: 'hashrate-daily', page: '/data/hashrate' },
]

const get = async (url, as = 'text') => {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  assert.equal(response.status, 200, `${url}: HTTP ${response.status}`)
  return as === 'json' ? response.json() : response.text()
}
const decode = text => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const visible = html => decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]))
const hrefs = html => [...html.matchAll(/href="([^"]+)"/g)].map(match => decode(match[1]))

const manifest = await get(`${RAW}/data/manifest.json`, 'json')
const pkg = await get(`${RAW}/datapackage.json`, 'json')
const doi = `https://doi.org/${pkg.conceptDoi}`
let checked = 0

for (const { name, page } of DATASETS) {
  const html = await get(base + page)
  const text = visible(html)
  // Every file and repository link on the page resolves.
  const files = [`${RAW}/data/${name}.csv`, `${RAW}/data/${name}.json`]
  for (const file of files) assert(hrefs(html).includes(file), `${page}: no link to ${file}`)
  for (const link of new Set(hrefs(html).filter(href => href.startsWith('https://raw.githubusercontent.com/') || href.startsWith('https://github.com/Doefin/')))) {
    const response = await fetch(link, { method: 'HEAD', signal: AbortSignal.timeout(20_000) })
    assert(response.ok, `${page}: ${link} returned HTTP ${response.status}`)
  }
  // The field table lists the CSV's columns, in order.
  const header = (await get(files[0])).split('\n')[0].split(',')
  const fieldsSection = html.slice(html.indexOf('id="fields"'))
  const listed = [...fieldsSection.matchAll(/<th scope="row"[^>]*>([a-z0-9_]+)<\/th>/g)].map(match => match[1]).slice(0, header.length)
  assert.deepEqual(listed, header, `${page}: the field table does not match the CSV header`)
  // The Dataset markup.
  const dataset = jsonLd(html).find(node => node['@type'] === 'Dataset')
  assert(dataset, `${page}: no Dataset markup`)
  assert.equal(dataset.license, 'https://creativecommons.org/licenses/by/4.0/', `${page}: licence`)
  // The DOI and the Wikidata item belong to the whole package: each table is a part of it.
  assert(dataset.isPartOf?.['@id']?.endsWith('/data#dataset'), `${page}: not linked to the package with isPartOf`)
  if (dataset.identifier !== undefined) assert.equal(dataset.identifier, doi, `${page}: identifier is not the concept DOI`)
  assert(dataset.temporalCoverage?.startsWith('2009-01-03'), `${page}: temporalCoverage`)
  assert.deepEqual(dataset.distribution.map(item => item.contentUrl).sort(), [...files].sort(), `${page}: distribution`)
  assert(dataset.includedInDataCatalog?.['@id']?.endsWith('/data#catalog'), `${page}: not linked to the catalogue`)
  assert.equal(dataset.creator?.name, 'Doefin Research', `${page}: creator`)
  // The page is as of the block the files were built at, give or take the hour it caches them for.
  const asOf = [...text.matchAll(/(?:as of|Built at) block ([\d,]+)/gi)].map(match => Number(match[1].replace(/,/g, '')))
  assert(asOf.length, `${page}: no "as of block"`)
  for (const height of asOf) assert(Math.abs(manifest.as_of_block.height - height) <= 400, `${page}: as of block ${height}, files at ${manifest.as_of_block.height}`)
  assert(text.includes(pkg.conceptDoi), `${page}: the DOI is not on the page`)
  // FAIR Signposting in the head: how to cite it, its licence and its files.
  const head = html.slice(0, html.indexOf('</head>'))
  assert(head.includes(`rel="cite-as" href="${doi}"`), `${page}: no cite-as link in the head`)
  for (const file of files) assert(head.includes(`rel="item" href="${file}"`), `${page}: no item link for ${file}`)
  if (pkg.wikidata) assert(hrefs(html).includes(`https://www.wikidata.org/wiki/${pkg.wikidata}`), `${page}: no link to the Wikidata item`)
  checked++
}

// The catalogue holds the package, which holds both tables; until the repository publishes the
// package file, the catalogue lists the two tables directly.
const dataHtml = await get(`${base}/data`)
const catalogue = jsonLd(dataHtml).find(node => node['@type'] === 'DataCatalog')
assert(catalogue, '/data: no DataCatalog')
assert(dataHtml.slice(0, dataHtml.indexOf('</head>')).includes(`rel="cite-as" href="${doi}"`), '/data: no cite-as link in the head')
const packagePublished = (await fetch(`${RAW}/dist/schema-org/bitcoin-mining-data.jsonld`, { method: 'HEAD' })).ok
const pages = DATASETS.map(item => item.page).sort()
if (packagePublished) {
  const [whole] = catalogue.dataset
  assert.equal(whole['@id'], `${new URL(catalogue['@id']).origin}/data#dataset`, '/data: the package @id')
  assert.equal(whole.identifier, doi, '/data: the package identifier is not the concept DOI')
  if (pkg.wikidata) assert(whole.sameAs?.includes(`https://www.wikidata.org/wiki/${pkg.wikidata}`), '/data: the package does not name its Wikidata item')
  assert.deepEqual(whole.hasPart.map(part => new URL(part['@id']).pathname).sort(), pages, '/data: the package parts')
} else {
  assert.deepEqual(catalogue.dataset.map(item => new URL(item['@id']).pathname).sort(), pages, '/data: catalogue datasets')
}

// A period page shows its row exactly as the CSV publishes it.
const csv = (await get(`${RAW}/data/difficulty-adjustments.csv`)).split('\n')
const period = visible(await get(`${base}/data/difficulty/epoch/342`))
assert(period.includes(csv[343]), '/data/difficulty/epoch/342: the CSV row is not on the page')
assert(period.includes('−27.94%'), '/data/difficulty/epoch/342: the change is not on the page')

// The API page and llms.txt point at the same files.
const api = await get(`${base}/data/api`)
for (const { name } of DATASETS) assert(api.includes(`${RAW}/data/${name}.csv`), `/data/api: no ${name}.csv`)
const llms = await get(`${base}/llms.txt`)
assert(llms.includes('## Open datasets') && llms.includes(doi) && llms.includes(`${RAW}/data/difficulty-adjustments.csv`), 'llms.txt: open datasets section')

console.log(`Dataset pages agree with their files: ${checked} datasets, the catalogue, a period page, the API page and llms.txt, as of block ${manifest.as_of_block.height.toLocaleString('en-US')}.`)
