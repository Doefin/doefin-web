/**
 * Removes the forecast claims and wrong facts the launch content audit found in published Sanity
 * content (scripts/lib/launch-claims.mjs).
 *
 *   node scripts/patch-launch-claims.mjs            preview from the public dataset; no token, no writes
 *   node scripts/patch-launch-claims.mjs --plan     the same preview, authenticated, drafts included
 *   node scripts/patch-launch-claims.mjs --apply    write the patches with your Sanity login
 *
 * --plan and --apply run inside the official Sanity CLI with --with-user-token, like the other
 * migrations. A patch applies only while its field still holds the audited text, and each write is
 * guarded by the document's revision, so an edit made in Studio is never overwritten.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PATCHES, stateOf, valueAt } from './lib/launch-claims.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const studio = resolve(root, 'studio')
const args = process.argv.slice(2)
if (args.includes('--plan') || args.includes('--apply')) {
  // studio is an npm workspace, so its packages are usually hoisted to the root node_modules.
  let cli
  try {
    cli = resolve(dirname(createRequire(resolve(studio, 'package.json')).resolve('sanity/package.json')), 'bin/sanity')
  } catch {
    console.error(`The Sanity CLI is not installed. Run "npm ci" in ${root}, then "npx sanity login" in ${studio} if you have not logged in on this machine.`)
    process.exit(1)
  }
  const result = spawnSync(process.execPath, [cli, 'exec', './scripts/launch-claims-patch.mjs', '--with-user-token', '--', ...args], { cwd: studio, stdio: 'inherit' })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}

const ids = [...new Set(PATCHES.map(patch => patch.id))]
const query = `*[_id in ${JSON.stringify(ids)}]`
const url = `https://yzvr33lo.api.sanity.io/v2025-02-19/data/query/production?query=${encodeURIComponent(query)}`
const { result: docs } = await (await fetch(url, { signal: AbortSignal.timeout(30_000) })).json()
const show = value => (typeof value === 'string' ? value : JSON.stringify(value))
const counts = { pending: 0, done: 0, changed: 0, missing: 0 }
for (const patch of PATCHES) {
  const doc = docs.find(item => item._id === patch.id)
  const state = doc ? stateOf(doc, patch) : 'missing'
  counts[state]++
  console.log(`\n${patch.id} ${patch.path}: ${state}\n  ${patch.why}`)
  if (state === 'pending' && patch.items) console.log(`    + after ${patch.insertAfter}: ${show(patch.items)}`)
  else if (state === 'pending') console.log(`    - ${show(patch.before)}\n    + ${patch.after === null ? '(removed)' : show(patch.after)}`)
  if (state === 'changed') console.log(`    now: ${show(valueAt(doc, patch.path))}\n    Edited since the audit: left alone. Check it by hand.`)
}
console.log(`\nPreview: ${counts.pending} to patch, ${counts.done} already done, ${counts.changed} edited since, ${counts.missing} missing. No changes made.`)
