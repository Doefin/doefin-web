/**
 * The date model (lib/content-dates.ts) on the rendered site: the dates a reader sees, the
 * JSON-LD, Open Graph and the sitemap must agree, page by page.
 *
 *   npm run check:dates -- --base=http://127.0.0.1:3039
 *
 * Build with NEXT_PUBLIC_SITE_INDEXING=on so the sitemap lists the pages; with indexing off
 * the sitemap is empty and the route list is used instead, without the lastmod comparison.
 */
import { readFile } from 'node:fs/promises'

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7)
if (!base) { console.error('Usage: node scripts/check-dates.mjs --base=<running site>'); process.exit(1) }
const today = new Date().toISOString().slice(0, 10)
const day = value => (typeof value === 'string' ? value.slice(0, 10) : undefined)

const sitemapXml = await (await fetch(`${base}/sitemap.xml`)).text()
const lastmod = new Map([...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => [
  new URL(entry.match(/<loc>([^<]+)<\/loc>/)[1]).pathname.replace(/\/$/, '') || '/',
  day(entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]),
]))
const fromSitemap = lastmod.size > 0
const paths = fromSitemap ? [...lastmod.keys()] : JSON.parse(await readFile('scripts/fixtures/v3-routes.json', 'utf8')).filter(path => !path.endsWith('.csv') && path !== '/social-image')

const problems = []
let dated = 0
for (const path of paths) {
  const response = await fetch(base + path)
  if (!response.ok) { problems.push(`${path}: HTTP ${response.status}`); continue }
  const html = await response.text()
  const add = message => problems.push(`${path}: ${message}`)

  const visible = {}
  for (const [, kind, iso] of html.matchAll(/data-date-kind="(published|updated|reviewed)"[^>]*>(?:[^<]|<!-- -->|<a\b[^>]*>|<\/a>)*<time dateTime="([^"]+)"/g)) {
    if (visible[kind] && visible[kind] !== iso) add(`two different visible ${kind} dates`)
    visible[kind] = iso
  }
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json]) => { try { return [JSON.parse(json)] } catch { return [] } })
  const article = blocks.find(block => block['@type'] === 'Article' || block['@type'] === 'TechArticle')
  const dataset = blocks.find(block => block['@type'] === 'Dataset')
  const og = {
    published: day(html.match(/<meta property="article:published_time" content="([^"]+)"/)?.[1]),
    modified: day(html.match(/<meta property="article:modified_time" content="([^"]+)"/)?.[1]),
  }
  const published = day(article?.datePublished), modified = day(article?.dateModified)
  if (published || modified || Object.keys(visible).length) dated++

  // Every date a page states is a real day, not in the future.
  for (const [where, value] of [['visible published', visible.published], ['visible updated', visible.updated], ['visible reviewed', visible.reviewed], ['datePublished', published], ['dateModified', modified], ['Dataset dateModified', day(dataset?.dateModified)]]) {
    if (value && value > today) add(`${where} ${value} is in the future`)
  }
  // The reader's dates and the JSON-LD say the same thing.
  if ((visible.published ?? undefined) !== (published ?? undefined) && article) add(`visible published ${visible.published ?? 'none'} but datePublished ${published ?? 'none'}`)
  if (article && (visible.updated ?? visible.published) !== modified) add(`dateModified ${modified ?? 'none'} but the page shows ${visible.updated ? 'updated ' + visible.updated : visible.published ? 'published ' + visible.published : 'no change date'}`)
  if (published && modified && modified < published) add(`dateModified ${modified} is before datePublished ${published}`)
  if (visible.reviewed && modified && visible.reviewed <= modified) add(`shows a review on ${visible.reviewed}, which is not after the last change ${modified}`)
  // Open Graph carries the same pair.
  if (og.published !== published && (og.published || published)) add(`article:published_time ${og.published ?? 'none'} but datePublished ${published ?? 'none'}`)
  if (og.modified !== modified && (og.modified || modified)) add(`article:modified_time ${og.modified ?? 'none'} but dateModified ${modified ?? 'none'}`)
  // The sitemap moves only with a substantive change: the article's or the dataset's dateModified.
  // Pages with no dated JSON-LD node (such as /data, whose table moves with each adjustment) are not compared.
  if (fromSitemap && (article || dataset)) {
    const change = modified ?? day(dataset?.dateModified)
    // The glossary's only date is a review date; it keeps its lastmod until it joins the model.
    if (!path.startsWith('/glossary/') && (lastmod.get(path) ?? undefined) !== (change ?? undefined)) add(`sitemap lastmod ${lastmod.get(path) ?? 'none'} but the page's last change is ${change ?? 'none'}`)
  }
}

console.log(`Checked ${paths.length} pages (${dated} with dates)${fromSitemap ? ' from the sitemap' : ' from the route list; build with NEXT_PUBLIC_SITE_INDEXING=on to compare the sitemap'}.`)
if (problems.length) {
  for (const problem of problems) console.error(`  FAIL  ${problem}`)
  console.error(`\n${problems.length} problem(s).`)
  process.exit(1)
}
console.log('  Visible dates, JSON-LD, Open Graph and the sitemap agree.')
