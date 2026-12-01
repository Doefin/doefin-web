import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(path, 'utf8')
// The route file is a wrapper since #43; the homepage itself is V3Home.
const home = read('app/(public)/page.tsx') + read('components/v3/V3Home.tsx')
const approvedLanding = read('components/v3/approved-landing/ApprovedLanding.tsx')
const resources = read('app/(public)/resources/page.tsx')
const chrome = read('components/v3/Chrome.tsx')
const docs = read('content/v3-docs.ts')
const routes = read('lib/v3-routes.ts')
const source = home + approvedLanding + resources + chrome
const targets = [...new Set([...source.matchAll(/(?:href[=:]\s*["'])(\/docs[^"']*)/g)].map(match => match[1].split('#')[0]))]
for (const target of targets.filter(path => path.startsWith('/docs/'))) {
  assert.ok(docs.includes(`slug: '${target.slice('/docs/'.length)}'`), `Missing V3 doc: ${target}`)
}
assert.match(routes, /staticRoute\('product', Product\)/, 'Retain the product introduction route')
assert.match(resources, /href: '\/product'/, 'The product introduction must have a contextual resource entry')
// Indexing is one build-time switch (lib/indexing.ts, e204ed5); pages must not hard-code robots.
assert.doesNotMatch(home, /robots:/, 'Homepage robots come from seo() and lib/indexing.ts, not a hard-coded policy')
// The newsletter demo is gone (8de490e); the shared subscription block must not point at it.
assert.doesNotMatch(read('components/content/Subscribe.tsx'), /\/newsletter/, 'Shared subscription entry must not link the removed newsletter demo')
// Check incoming cross-page homepage fragments, not only anchors emitted by home.
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])
const inbound = new Set(walk('components/v3').filter(path => path.endsWith('.tsx')).flatMap(path => [...read(path).matchAll(/\/#([a-z][a-z0-9-]*)/g)].map(match => match[1])))
for (const id of inbound) assert.ok((home + approvedLanding).includes(`id="${id}"`), `Cross-page homepage fragment missing: #${id}`)
console.log(`P1 incoming homepage fragment checks passed (${inbound.size} cross-page targets).`)
console.log(`P1 source checks passed (${targets.length} distinct literal destinations).`)
if (process.argv.includes('--source-only')) process.exit(0)

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7) ?? process.env.BASE_URL ?? 'http://127.0.0.1:3046'
const fetchHtml = async path => {
  const response = await fetch(new URL(path, base))
  assert.equal(response.status, 200, `${path} must return 200`)
  return response.text()
}
const html = await fetchHtml('/')
assert.match(html, /<header\b[\s\S]*?<main\b[\s\S]*?<\/main>[\s\S]*?<footer\b/, 'Homepage must retain its shared header and footer')
const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
assert.ok(main, 'Homepage main content is missing')
// The section list was redesigned after #31 (#33, #36, #39, 3082545) and some classes are hashed CSS modules,
// so pin only what is meant to stay: the hero leads and the FAQ closes the page.
const sections = [...main.matchAll(/<section\b[^>]*\baria-labelledby="([^"]+)"/g)].map(([, id]) => id)
assert.equal(sections[0], 'hero-title', 'The hero must lead the homepage')
assert.equal(sections.at(-1), 'faq-title', 'The FAQ must close the homepage')
assert.match(main, /<h1\b[^>]*id="hero-title"/)
assert.doesNotMatch(main, /Illustrative quotes/, 'The market card reads live data (8de490e), never fixed quotes')
assert.match(main, /You can lose the full amount paid for a position\./)
const faq = main.slice(main.indexOf('id="faq"'))
assert.match(faq, /<details\b[\s\S]*?<summary\b/, 'Published FAQ questions must render as disclosures')
const resourceHtml = await fetchHtml('/resources')
assert.ok(resourceHtml.includes('href="/product"'), 'Rendered product intro link missing')
assert.ok(resourceHtml.includes('id="updates"'), 'Resources update anchor missing')
const anchors = [...html.matchAll(/<a\b[^>]*href="([^"#]*)(#[^"]*)?"/g)]
const local = [...new Set(anchors.map(([, path]) => path).filter(path => path.startsWith('/')))]
for (const path of local) await fetchHtml(path)
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]))
for (const id of inbound) assert.ok(ids.has(id), `Served incoming homepage fragment missing: #${id}`)
for (const [, path, hash] of anchors) if (hash && (!path || path === '/')) assert.ok(ids.has(hash.slice(1)), `Broken homepage anchor: ${hash}`)
console.log(`P1 rendered journey checks passed; ${local.length} linked V3 destination pages returned 200. Browser interaction/visual checks are separate.`)
