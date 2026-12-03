/**
 * Holds the site to its launch scope (lib/launch-scope.ts).
 *
 *   node scripts/check-launch-scope.mjs --base=http://127.0.0.1:3039
 *
 * Crawls every page linked from the homepages and fails when:
 * - a page switched off for launch does not return 404;
 * - a live page, llms.txt, the feed or the sitemap links to one;
 * - a page says Doefin publishes forecasts, a forecast archive, an index or a scoreboard.
 *   Doefin publishes no forecast of its own: the only estimate is the next-adjustment formula.
 */
import { loadTypescript } from './lib/load-typescript.mjs'

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7)?.replace(/\/+$/, '')
if (!base) { console.error('Usage: node scripts/check-launch-scope.mjs --base=<running site>'); process.exit(1) }

const { OUT_OF_SCOPE, outOfScopeEntry, pathOf } = loadTypescript('lib/launch-scope.ts')

/** Pages under a switched-off section that existed, so the 404 is checked where it matters. */
const KNOWN_UNDER = {
  '/research': ['/research/difficulty-forecast-accuracy-2026', '/research/observed-difficulty-adjustments', '/research/evaluating-a-forecast', '/research/evaluating-a-forecast/sample.csv'],
  '/api/v3/research': ['/api/v3/research/v1', '/api/v3/research/v1/dataset?format=csv', '/api/v3/research/v1/forecasts', '/api/v3/research/v1/report', '/api/v3/research/v1/source'],
}

/**
 * Wording that says Doefin forecasts. Generic teaching ("a difficulty forecast estimates…") is
 * allowed; these phrases only ever described a Doefin product that does not exist.
 */
const CLAIMS = [
  /publish(?:es|ed|ing)? (?:difficulty |our |its )?forecasts/i,
  /forecast(?:ing)? (?:archive|record|track record|accuracy record)/i,
  /\bscoreboard\b/i,
  /\bdifficulty index\b/i,
  /\bforecast range\b/i,
  /\bour (?:current |own |difficulty )?(?:forecasts?|estimate)\b/i,
  /sample difficulty forecast/i,
]

const failures = []
const fail = message => failures.push(message)
const decode = value => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, code) => {
  if (code[0] === '#') return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)))
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[code.toLowerCase()]
})
/** Visible text and structured data; the framework's script payloads would count everything twice. */
const textOf = html => decode(html
  .replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
const internal = href => {
  const value = decode(href.trim())
  if (/^https?:\/\/(?:www\.)?doefin\.com(?:[/?#]|$)/.test(value) || value.startsWith(base)) return pathOf(value) + (value.match(/\?[^#]*/)?.[0] ?? '')
  return value.startsWith('/') && !value.startsWith('//') ? value.split('#')[0] : null
}
const linksIn = body => [...body.matchAll(/\bhref="([^"]*)"/g)].map(match => internal(match[1])).filter(Boolean)

async function get(path) {
  const response = await fetch(base + path, { redirect: 'manual', headers: { 'user-agent': 'LaunchScopeCheck/1.0' }, signal: AbortSignal.timeout(60_000) })
  return { status: response.status, location: response.headers.get('location'), type: response.headers.get('content-type') ?? '', body: await response.text() }
}

// 1. Every switched-off page is a 404.
const offPaths = OUT_OF_SCOPE.flatMap(entry => [entry.path, ...(entry.prefix ? KNOWN_UNDER[entry.path] ?? [] : [])])
for (const path of offPaths) {
  const { status } = await get(path)
  if (status !== 404) fail(`${path} is switched off for launch but returned ${status}, not 404`)
}

// 2. Crawl the live site from the homepages and the frame.
const SKIP = /^\/(?:_next|api|images|fonts|social-image|favicon|studio|ingest)|\.(?:png|svg|jpe?g|webp|xml|txt|json|csv|ico|pdf|woff2?)$/
// 486 period pages share one template; a few are enough.
const EPOCH = /^\/data\/difficulty\/epoch\/\d+$/
let epochsSeen = 0
const queue = ['/', '/es', '/pt-br', '/zh-hans'], seen = new Set(queue), pages = []
while (queue.length) {
  const batch = queue.splice(0, 8)
  await Promise.all(batch.map(async path => {
    const { status, location, type, body } = await get(path)
    if (status >= 300 && status < 400) {
      const target = location && internal(location)
      if (target && outOfScopeEntry(target)) fail(`${path} redirects to ${target}, which is switched off for launch`)
      if (target && !seen.has(target) && !SKIP.test(pathOf(target))) { seen.add(target); queue.push(target) }
      return
    }
    if (status !== 200 || !type.includes('text/html')) return
    pages.push(path)
    for (const href of linksIn(body)) {
      if (outOfScopeEntry(href)) fail(`${path} links to ${href}, which is switched off for launch`)
      const target = href.split('?')[0]
      if (seen.has(target) || SKIP.test(target) || outOfScopeEntry(target)) continue
      if (EPOCH.test(target) && ++epochsSeen > 3) continue
      seen.add(target); queue.push(target)
    }
    const text = textOf(body)
    for (const claim of CLAIMS) {
      const match = text.match(claim)
      if (match) fail(`${path} says "${text.slice(Math.max(0, match.index - 60), match.index + match[0].length + 40).trim()}"`)
    }
  }))
}

// 3. The machine-readable lists.
for (const path of ['/llms.txt', '/feed.xml', '/sitemap.xml']) {
  const { status, body } = await get(path)
  if (status !== 200) { fail(`${path} returned ${status}`); continue }
  for (const [url] of body.matchAll(/https?:\/\/[^\s<>"')\]]+/g)) {
    const path_ = internal(url)
    if (path_ && outOfScopeEntry(path_)) fail(`${path} lists ${url}, which is switched off for launch`)
  }
  if (path === '/llms.txt') for (const claim of CLAIMS) if (claim.test(body)) fail(`/llms.txt matches ${claim}`)
}

if (failures.length) {
  console.error(`Launch scope: ${failures.length} problem(s) across ${pages.length} pages.\n${[...new Set(failures)].map(line => `- ${line}`).join('\n')}`)
  process.exit(1)
}
console.log(`Launch scope holds: ${offPaths.length} switched-off paths return 404; ${pages.length} live pages, llms.txt, the feed and the sitemap link to none of them and claim no forecasts.`)
