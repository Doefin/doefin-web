/**
 * Automated SEO / AEO assertions over the built output.
 *
 * This checks what a crawler actually receives — the rendered HTML in
 * .next/server/app — rather than what the JSX intends. Run after `next build`.
 */
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const ROOT = join(process.cwd(), '.next', 'server', 'app')
const MIN_WORDS = 120
const MAX_TITLE = 60
const MAX_DESC = 160

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(p)))
    else if (entry.name.endsWith('.html')) out.push(p)
  }
  return out
}

// React escapes apostrophes, quotes and ampersands in text nodes, so visible copy
// arrives here as `miner&#x27;s` while the JSON-LD it is compared against holds a
// literal apostrophe. Without decoding, the FAQ visibility check below fires on
// any question written in natural English.
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')

const strip = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()

const one = (html, re) => (html.match(re) ?? [])[1]

// The structured data each template must carry, keyed by the rendered file. Every page also
// carries the site-wide Organization and WebSite nodes. A refactor that drops one of these
// fails here instead of disappearing quietly.
const TEMPLATE_TYPES = [
  [/^for\/[^/]+\.html$/, ['WebPage', 'BreadcrumbList', 'FAQPage']],
  [/^tools\.html$/, ['ItemList', 'BreadcrumbList']],
  [/^tools\/[^/]+\.html$/, ['WebApplication', 'BreadcrumbList']],
  [/^tools\/[^/]+\/example\/[^/]+\.html$/, ['Article', 'BreadcrumbList']],
  [/^data\.html$/, ['DataCatalog', 'BreadcrumbList']],
  [/^data\/(difficulty|hashrate)\.html$/, ['Dataset', 'BreadcrumbList', 'FAQPage']],
  [/^data\/api\.html$/, ['BreadcrumbList']],
  [/^data\/difficulty\/epoch\/\d+\.html$/, ['BreadcrumbList']],
  [/^methodology\.html$/, ['ItemList', 'BreadcrumbList']],
  [/^methodology\/[^/]+\.html$/, ['TechArticle', 'BreadcrumbList']],
  [/^docs\/[^/]+\.html$/, ['TechArticle', 'BreadcrumbList']],
  [/^(blog|academy|academy\/guides|research)\/[^/]+\.html$/, ['Article', 'BreadcrumbList']],
  [/^(academy|blog|research)\.html$/, ['ItemList', 'BreadcrumbList']],
  [/^glossary\/[^/]+\.html$/, ['DefinedTerm', 'BreadcrumbList']],
  [/^about\.html$/, ['AboutPage', 'BreadcrumbList']],
  [/^team\.html$/, ['ItemList', 'BreadcrumbList']],
  [/^topics(?:\/[^/]+)?\.html$/, ['ItemList', 'BreadcrumbList']],
  [/^team\/[^/]+\.html$/, ['ProfilePage', 'BreadcrumbList']],
  [/^(product\/settlement|resources|learn\/difficulty-exposure)\.html$/, ['BreadcrumbList']],
]

const base = process.argv.find(a => a.startsWith('--base='))?.slice(7)
// A page that called notFound() at build time is prerendered as the 404 page (its .meta says so).
// It is not a page a crawler indexes: /team, for example, is a 404 until someone has a team page.
const isPrerendered404 = async file => {
  try { return JSON.parse(await readFile(file.replace(/\.html$/, '.meta'), 'utf8')).status === 404 } catch { return false }
}
const files = (await Promise.all((await walk(ROOT)).map(async file => (await isPrerendered404(file)) ? null : file))).filter(Boolean)
const rendered = new Map(await Promise.all(files.map(async file => [relative(ROOT, file), await readFile(file, 'utf8')])) )
if (base) {
  const routes = JSON.parse(await readFile('scripts/fixtures/v3-routes.json', 'utf8'))
  for (const path of routes) {
    if (path.endsWith('.csv') || path === '/social-image') continue
    const response = await fetch(base + path)
    // The QA page exists only while indexing is off; production answers 404 on purpose.
    if (path === '/prototype-review' && response.status === 404) continue
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
    // '/' is the prerendered index.html: replace it rather than adding a second copy.
    rendered.set(path === '/' ? 'index.html' : path.slice(1) + '.html', await response.text())
  }
}
const problems = []
const titles = new Map()
let checked = 0

for (const [rel, html] of rendered) {
  // Next's internal shells are never served to a crawler as a real page.
  if (rel.startsWith('_not-found') || rel.startsWith('_global-error')) continue
  checked++

  const add = (msg) => problems.push(`${rel}: ${msg}`)

  const title = one(html, /<title>([^<]*)<\/title>/)
  const desc = one(html, /<meta name="description" content="([^"]*)"/)
  const words = strip(html).split(' ').filter(Boolean).length
  // V2/V3/V4 deliberately reuse source content for comparison. Enforce unique
  // titles on indexable pages; still check every preview's metadata and HTML.
  const isPreview = /^v[234](?:\.html|\/)/.test(rel)
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
  if (isPreview && !noindex) add('comparison preview must remain noindex')

  if (!title) add('no <title>')
  else {
    if (title.length > MAX_TITLE + 12) add(`title ${title.length} chars — trim toward ${MAX_TITLE}`)
    if (!isPreview || !noindex) {
      const seen = titles.get(title)
      if (seen) add(`duplicate title, also on ${seen}`)
      else titles.set(title, rel)
    }
  }

  if (!desc) add('no meta description')
  else if (desc.length > MAX_DESC + 20) add(`description ${desc.length} chars`)

  if (!/rel="canonical"/.test(html)) add('no canonical link')
  if (!/<h1[\s>]/.test(html)) add('no <h1>')
  if ((html.match(/<h1[\s>]/g) ?? []).length > 1) add('more than one <h1>')
  if (words < MIN_WORDS) add(`only ${words} words of prose — near-invisible to crawlers`)
  if (!/application\/ld\+json/.test(html)) add('no structured data')

  const blocks = []
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      blocks.push(JSON.parse(m[1]))
    } catch {
      add('malformed JSON-LD')
    }
  }

  const types = new Set(blocks.flatMap(b => [b['@type']].flat()))
  if (!isPreview) {
    for (const type of ['Organization', 'WebSite']) if (!types.has(type)) add(`no ${type} structured data`)
    for (const [pattern, required] of TEMPLATE_TYPES) {
      if (!pattern.test(rel)) continue
      for (const type of required) {
        if (types.has(type)) continue
        // A data page whose source is behind shows no series, so it carries no Dataset either.
        if (type === 'Dataset' && strip(html).includes('Data delayed')) continue
        add(`no ${type} structured data, which this template carries`)
      }
    }
  }
  for (const b of blocks) {
    if (b['@type'] === 'Dataset' && (!b.name || (b.description ?? '').length < 50)) add('Dataset needs a name and a description of at least 50 characters')
    if ((b['@type'] === 'Article' || b['@type'] === 'TechArticle') && (!b.headline || !(b.mainEntityOfPage || b.url))) add(`${b['@type']} needs a headline and the page it is (mainEntityOfPage or url)`)
  }

  // Structured data must describe what is actually on the page. Marking up
  // questions a visitor cannot see is a spam signal and can earn a penalty.
  const visible = strip(html)
  for (const b of blocks) {
    if (b['@type'] !== 'FAQPage') continue
    for (const q of b.mainEntity ?? []) {
      if (!visible.includes(q.name)) add(`FAQ question not visible on the page: "${q.name}"`)
      const answer = q.acceptedAnswer?.text ?? ''
      if (answer && !visible.includes(answer.slice(0, 60))) {
        add(`FAQ answer not visible on the page: "${q.name}"`)
      }
    }
  }
}

console.log(`Checked ${checked} rendered pages.\n`)
if (problems.length) {
  for (const p of problems) console.error(`  FAIL  ${p}`)
  console.error(`\n${problems.length} problem(s).`)
  process.exit(1)
}
console.log('  All pages: title, description, canonical, single h1, prose, valid structured data.')
