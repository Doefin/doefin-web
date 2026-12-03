// Not run while research is switched off for launch (lib/launch-scope.ts). Add it back to the
// site group in scripts/run-checks.mjs when the research section returns.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { loadTypescript } from './lib/load-typescript.mjs'
import { authorParseModule } from './lib/author-parse-module.mjs'
const base = process.argv.find(value => value.startsWith('--base='))?.slice(7) ?? 'http://127.0.0.1:3040'
// The pages render published Sanity content, so they are compared with it, read through the
// site's own reader and parser. content/v3-research.ts is the migration seed: editors have
// rewritten the text since, so the seed is held only to its routes and section anchors.
const { parseResearch } = loadTypescript('content/sanity/research-parse.ts', { './author-parse': authorParseModule(), '../research-contract': loadTypescript('content/research-contract.ts', { './editorial-contract': loadTypescript('content/editorial-contract.ts') }) })
const { researchSnapshot } = loadTypescript('content/sanity/research.ts', { 'server-only': {}, react: { cache: fn => fn }, './config': loadTypescript('content/sanity/config.ts'), './research-parse': { parseResearch }, './authors': loadTypescript('content/sanity/authors.ts') })
const published = await researchSnapshot()
const reports = published.reports, methodology = published.methodology.sections
const seed = loadTypescript('content/v3-research.ts')
const anchor = heading => heading.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
for (const row of seed.v3Reports) assert.ok(reports.some(report => report.slug === row.slug), `Migrated report ${row.slug} is still published`)
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, code) => {
  if (code[0] === '#') return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)))
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[code.toLowerCase()]
})
const domText = html => decode(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<!--[^]*?-->/g, ' ').replace(/<\/(?:p|h[1-6]|li|div|section|article|header|footer|nav|tr|td|th|blockquote|ul|ol|main|aside|time)>/gi, ' ').replace(/<(?:br|hr)\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
const norm = text => text.normalize('NFC').replace(/\s+/g, ' ').trim()
const xml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
async function get(path, status = 200) {
  const response = await fetch(base + path, { headers: { 'user-agent': 'SanityResearchVerification/1.0' } })
  assert.equal(response.status, status, `${path} status`)
  return { response, body: await response.text() }
}
const jsonld = html => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(match => JSON.parse(match[1]))
const result = { base, routes: {}, reports: [], methodology: {}, graph: {}, feed: {}, backend: {} }
const index = await get('/research'), resources = await get('/resources')
const indexText = domText(index.body), resourcesText = domText(resources.body)
for (const report of reports) {
  const path = `/research/${report.slug}`, { body } = await get(path), text = domText(body)
  for (const section of report.sections) {
    assert.match(body, new RegExp(`\\bid="${section.id}"`), `${path} anchor ${section.id}`)
    assert.ok(text.includes(norm(section.heading)), `${path} missing published heading: ${section.heading}`)
    for (const paragraph of section.paragraphs) assert.ok(text.includes(norm(paragraph)), `${path} missing published paragraph: ${section.heading}`)
  }
  for (const id of seed.v3Reports.find(row => row.slug === report.slug)?.sections.map(section => anchor(section.heading)) ?? []) assert.match(body, new RegExp(`\\bid="${id}"`), `${path} migrated anchor ${id}`)
  assert.ok(text.includes(norm(report.title)) && text.includes(norm(report.summary)), `${path} title/summary`)
  assert.match(body, new RegExp(`<link rel="canonical" href="https://doefin\\.com${path.replaceAll('/', '\\/')}"`), `${path} canonical`)
  const article = jsonld(body).find(row => row['@type'] === 'Article')
  assert.equal(article?.headline, report.title); assert.equal(article?.description, report.summary); assert.equal(article?.datePublished, report.publishedAt)
  if (!report.author) assert.equal(article?.author, undefined, 'No author invented for report JSON-LD')
  assert.ok(index.body.includes(`href="${path}"`) && indexText.includes(norm(report.title)), 'Research index resolves CMS report')
  assert.ok(resources.body.includes(`href="${path}"`) && resourcesText.includes(norm(report.title)), 'Resources resolves CMS report')
  result.reports.push({ slug: report.slug, status: 200, publishedSections: report.sections.length, publishedParagraphs: report.sections.reduce((sum, section) => sum + section.paragraphs.length, 0), anchors: report.sections.map(section => section.id), datePublished: article.datePublished, canonical: `https://doefin.com${path}`, authorField: report.author ? 'from CMS' : 'absent as in CMS' })
}
const methodPath = '/methodology/difficulty-index', method = await get(methodPath), methodText = domText(method.body)
for (const section of methodology) {
  assert.match(method.body, new RegExp(`\\bid="${section.id}"`), `Methodology anchor ${section.id}`)
  assert.ok(methodText.includes(norm(section.heading)), `Methodology missing published heading: ${section.heading}`)
  for (const paragraph of section.paragraphs) assert.ok(methodText.includes(norm(paragraph)), `Methodology missing published paragraph: ${section.heading}`)
}
for (const id of seed.v3Methodology.map(section => anchor(section.heading))) assert.match(method.body, new RegExp(`\\bid="${id}"`), `Methodology migrated anchor ${id}`)
assert.match(method.body, /<link rel="canonical" href="https:\/\/doefin\.com\/methodology\/difficulty-index"/)
assert.ok(!methodText.includes('TEMP lifecycle check'), 'Lifecycle marker absent')
result.methodology = { status: 200, publishedSections: methodology.length, publishedParagraphs: methodology.reduce((sum, section) => sum + section.paragraphs.length, 0), anchors: methodology.map(section => section.id), canonical: 'https://doefin.com/methodology/difficulty-index', dateOrAuthorAdded: false }
const feed = await get('/feed.xml')
assert.ok(reports.every(report => feed.body.includes(`<title>${xml(report.title)}</title>`)), 'Feed contains CMS reports')
assert.ok(reports.every(report => feed.body.includes(`<pubDate>${new Date(report.publishedAt).toUTCString()}</pubDate>`)), 'Feed preserves CMS publication dates')
result.feed = { status: feed.response.status, includesAllCmsReports: true, cmsDatesPreserved: true }
// "Where this term is used" shows five pages, articles and lessons first (content/graph.ts),
// so not every report that uses the term is listed. Each one that is must carry its CMS title.
const graph = await get('/glossary/mining-difficulty'), graphText = domText(graph.body)
const backlinked = reports.filter(report => graph.body.includes(`href="/research/${report.slug}"`))
assert.ok(backlinked.length && backlinked.every(report => graphText.includes(norm(report.title))), 'Glossary research backlinks use current CMS report content')
result.graph = { glossaryTerm: 'mining-difficulty', status: graph.response.status, cmsResearchBacklinks: backlinked.map(report => report.slug) }
result.routes = { researchIndex: index.response.status, resources: resources.response.status, reportPages: reports.length, methodology: method.response.status, unknownReport: (await get('/research/not-a-published-report', 404)).response.status, unknownMethodology: (await get('/methodology/not-a-published-method', 404)).response.status }
const [forecastApi, observedApi] = await Promise.all([get('/api/v3/research/v1/forecasts'), get('/api/v3/research/v1/dataset?format=csv')])
result.backend = { forecastArchive: { status: forecastApi.response.status, contentType: forecastApi.response.headers.get('content-type') }, observedDataset: { status: observedApi.response.status, contentType: observedApi.response.headers.get('content-type') }, dataRoutesRemainOutsideSanityNarrative: true }
await mkdir('work/sanity-research-methodology', { recursive: true })
await writeFile('work/sanity-research-methodology/http-verification.json', JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify(result, null, 2))
