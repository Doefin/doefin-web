/**
 * The contract pays Yes only when difficulty is strictly above the threshold; a reading
 * equal to it is a No win. Fails if the old "at or above" wording comes back, in any of the
 * site's four languages.
 *
 *   node scripts/check-settlement-wording.mjs                 # source files
 *   node scripts/check-settlement-wording.mjs --base=<url>    # also rendered pages, Sanity docs included
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const forbidden = [
  /at[ -]or[ -]above/i, /\bor higher\b/i, /including equality/i,
  /alcanzará o superará/i, /atingirá ou superará/i, /达到或超过/,
]
const roots = ['app', 'components', 'content', 'dictionaries', 'lib']
const problems = []

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(tsx?|json|mjs)$/.test(name)) check(path, readFileSync(path, 'utf8'))
  }
}
function check(where, text) {
  for (const pattern of forbidden) {
    const match = text.match(pattern)
    if (match) problems.push(`${where}: "${match[0]}"`)
  }
}

roots.forEach(walk)

const base = process.argv.find(arg => arg.startsWith('--base='))?.slice(7)
if (base) {
  const pages = ['/', '/es', '/pt-br', '/zh-hans', '/product', '/product/settlement', '/for/mining-companies', '/for/miners', '/for/pools-and-hosting', '/for/funds', '/for/lenders', '/for/media', '/for/investors', '/markets', '/tools/hedge-planner',
    '/docs/overview', '/docs/how-settlement-works', '/docs/what-doefin-settles-on']
  for (const page of pages) {
    const response = await fetch(base + page)
    if (response.ok) check(page, (await response.text()).replace(/<[^>]+>/g, ' '))
  }
}

if (problems.length) {
  console.error(`Settlement wording contradicts the contract (Yes wins only above the threshold):\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log(`Settlement wording matches the contract in ${roots.join(', ')}${base ? ' and the rendered pages' : ''}.`)
