/**
 * Run once, on the day doefin.com switches to this site. Nothing here was public before, so
 * every dated Sanity document without a publication date gets that day (lib/content-dates.ts).
 * From then on, Studio stamps publishedAt on each document's first publish.
 *
 *   node scripts/stamp-publish-dates.mjs --date=YYYY-MM-DD            preview from the public dataset; no token, no writes
 *   node scripts/stamp-publish-dates.mjs --date=YYYY-MM-DD --plan     the same, authenticated, drafts included
 *   node scripts/stamp-publish-dates.mjs --date=YYYY-MM-DD --apply    write, with your Sanity login (`npx sanity login` in studio/)
 *
 * It only fills missing dates, never overwrites one, and each write is guarded by the
 * document's revision. Documents that already claim an earlier date are listed for review.
 * Worked examples live in code: set their publishedAt in content/tools.ts in the same change.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cutoverDate, datedTypes, planFor } from './lib/publish-date-plan.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const studio = resolve(root, 'studio')
const args = process.argv.slice(2)
let date
try { date = cutoverDate(args) } catch (error) { console.error(error.message); process.exit(1) }

if (args.includes('--plan') || args.includes('--apply')) {
  let cli
  try {
    cli = resolve(dirname(createRequire(resolve(studio, 'package.json')).resolve('sanity/package.json')), 'bin/sanity')
  } catch {
    console.error(`The Sanity CLI is not installed. Run "npm ci" in ${root}, then "npx sanity login" in ${studio} if you have not logged in on this machine.`)
    process.exit(1)
  }
  const result = spawnSync(process.execPath, [cli, 'exec', './scripts/publish-dates.mjs', '--with-user-token', '--', ...args], { cwd: studio, stdio: 'inherit' })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}

const query = `*[!(_id in path("drafts.**")) && _type in ${JSON.stringify(Object.keys(datedTypes))}]{_id,_type,_rev,publishedAt,article{publishedAt}}`
const url = `https://yzvr33lo.api.sanity.io/v2025-02-19/data/query/production?query=${encodeURIComponent(query)}`
const { result: docs } = await (await fetch(url, { signal: AbortSignal.timeout(30_000) })).json()
const { stamp, earlier } = planFor(docs, date)
for (const item of stamp) console.log(`Would set ${item.id} ${item.field} = ${date}`)
if (earlier.length) {
  console.log(`\nAlready dated before ${date}; check each was really public then, and correct it in Studio if not:`)
  for (const item of earlier) console.log(`  ${item.id} (${item.type}): ${item.publishedAt}`)
}
console.log(`\nPreview: ${stamp.length} published document(s) would get ${date}. No changes made.`)
