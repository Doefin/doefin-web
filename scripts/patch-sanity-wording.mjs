/**
 * Corrects settlement and block wording in published Sanity content (scripts/lib/wording-rules.mjs).
 *
 *   node scripts/patch-sanity-wording.mjs            preview from the public dataset; no token, no writes
 *                                                    (reads the API, not the CDN, so a write shows at once)
 *   node scripts/patch-sanity-wording.mjs --plan     the same preview, authenticated, drafts included
 *   node scripts/patch-sanity-wording.mjs --apply    write the patches with your Sanity login
 *
 * --plan and --apply run inside the official Sanity CLI with --with-user-token, like the other
 * migrations. Each patch is guarded by the document's revision, so a document edited since the
 * read is skipped, not overwritten.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { changesFor, LEFTOVER } from './lib/wording-rules.mjs'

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
  const result = spawnSync(process.execPath, [cli, 'exec', './scripts/wording-patch.mjs', '--with-user-token', '--', ...args], { cwd: studio, stdio: 'inherit' })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}

const types = ['docPage', 'editorialArticle', 'faqItem', 'toolGuide', 'glossaryTerm', 'researchReport', 'researchMethodology', 'aboutPage']
const query = `*[!(_id in path("drafts.**")) && _type in ${JSON.stringify(types)}]`
const url = `https://yzvr33lo.api.sanity.io/v2025-02-19/data/query/production?query=${encodeURIComponent(query)}`
const { result: docs } = await (await fetch(url, { signal: AbortSignal.timeout(30_000) })).json()
let total = 0
for (const doc of docs) {
  const changes = changesFor(doc)
  if (!changes.length) continue
  total += changes.length
  console.log(`\n${doc._id} (${doc._type})`)
  for (const change of changes) {
    console.log(`  ${change.path}\n    - ${change.before}\n    + ${change.after}`)
    if (LEFTOVER.test(change.after)) console.log('    ! still contains old wording after the rules')
  }
}
console.log(`\nPreview: ${total} field(s) in ${docs.filter(doc => changesFor(doc).length).length} published document(s). No changes made.`)
