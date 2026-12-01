/**
 * No orphans: every content page is linked from the content of at least one other page.
 *
 *   node scripts/check-graph.mjs --base=http://127.0.0.1:3039
 *
 * Pages are found by crawling every link from the homepage, the route list and the
 * sitemap, but inbound links are counted only inside <main>: a page reachable only
 * through the header menu or the footer has not been linked by anything a reader or
 * an assistant reads. It fails on a page with no inbound content links, and warns on
 * one with a single link. The pages that are meant to be reached from the frame alone
 * are listed below with the reason.
 */
import { readFile } from 'node:fs/promises'

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7)
if (!base) { console.error('Usage: node scripts/check-graph.mjs --base=<running site>'); process.exit(1) }

/** Reached from the header, footer or language switcher by design, not from content. */
const FRAME_ONLY = new Map([
  ['/', 'the homepage'],
  ['/es', 'a language homepage'], ['/pt-br', 'a language homepage'], ['/zh-hans', 'a language homepage'],
  ['/terms', 'legal, footer only'], ['/privacy', 'legal, footer only'],
])
const SKIP = /^\/(?:_next|api|images|fonts|social-image|favicon|studio|prototype-review|feed\.xml|llms\.txt|sitemap\.xml|robots\.txt)|\.(?:png|svg|jpe?g|webp|xml|txt|json|csv|ico|pdf)$/

const normal = href => (href.split('#')[0].split('?')[0].replace(/\/$/, '') || '/')
const links = html => [...html.matchAll(/href="(\/[^"]*)"/g)].map(match => normal(match[1])).filter(path => !SKIP.test(path))
const mainOf = html => {
  const start = html.search(/<main\b/)
  const end = html.lastIndexOf('</main>')
  return start >= 0 && end > start ? html.slice(start, end) : ''
}

const seeds = new Set(['/'])
for (const path of JSON.parse(await readFile('scripts/fixtures/v3-routes.json', 'utf8'))) if (!SKIP.test(path)) seeds.add(normal(path))
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) seeds.add(normal(new URL(loc).pathname))

const pages = new Map()
const queue = [...seeds]
const seen = new Set(queue)
while (queue.length) {
  const path = queue.shift()
  const response = await fetch(base + path, { redirect: 'manual' })
  if (response.status !== 200) { pages.set(path, null); continue }
  const html = await response.text()
  pages.set(path, html)
  for (const next of links(html)) if (!seen.has(next)) { seen.add(next); queue.push(next) }
}

const inbound = new Map()
for (const [path, html] of pages) {
  if (!html) continue
  for (const target of new Set(links(mainOf(html)))) {
    if (target === path) continue
    inbound.set(target, (inbound.get(target) ?? new Set()).add(path))
  }
}

const failures = [], warnings = []
for (const [path, html] of pages) {
  if (!html || FRAME_ONLY.has(path)) continue
  const from = inbound.get(path)?.size ?? 0
  if (from === 0) failures.push(path)
  else if (from === 1) warnings.push(`${path} (only from ${[...inbound.get(path)][0]})`)
}

const live = [...pages.values()].filter(Boolean).length
console.log(`Checked ${live} pages; inbound links counted inside <main> only.`)
for (const warning of warnings) console.log(`  WARN  one inbound content link: ${warning}`)
if (failures.length) {
  for (const path of failures) console.error(`  FAIL  no page links to ${path} from its content`)
  console.error(`\n${failures.length} orphan page(s). Link them from related content, or list them in FRAME_ONLY with the reason.`)
  process.exit(1)
}
console.log('  Every content page is linked from at least one other page.')
