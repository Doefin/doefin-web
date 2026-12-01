/**
 * Fills the team-page fields on each person's Sanity author profile (content/team-contract.ts)
 * from the approved homepage copy and scripts/fixtures/team-profiles.json.
 *
 *   node scripts/seed-team-profiles.mjs            preview from the public dataset; no token, no writes
 *   node scripts/seed-team-profiles.mjs --plan     the same, authenticated, drafts included
 *   node scripts/seed-team-profiles.mjs --apply    write, with your Sanity login (`npx sanity login` in studio/)
 *
 * Only missing fields are filled; each write is guarded by the document's revision.
 */
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { desiredProfiles, planFor } from './lib/team-profile-plan.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const studio = resolve(root, 'studio')
const args = process.argv.slice(2)
if (args.includes('--plan') || args.includes('--apply')) {
  let cli
  try {
    cli = resolve(dirname(createRequire(resolve(studio, 'package.json')).resolve('sanity/package.json')), 'bin/sanity')
  } catch {
    console.error(`The Sanity CLI is not installed. Run "npm ci" in ${root}, then "npx sanity login" in ${studio} if you have not logged in on this machine.`)
    process.exit(1)
  }
  const result = spawnSync(process.execPath, [cli, 'exec', './scripts/team-profiles.mjs', '--with-user-token', '--', ...args], { cwd: studio, stdio: 'inherit' })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}

const query = '*[_type == "authorProfile" && kind == "person" && !(_id in path("drafts.**"))]{_id,_rev,slug,kind,jobTitle,shortBio,portrait,order,showOnTeam,sameAs}'
const url = `https://yzvr33lo.api.sanity.io/v2025-02-19/data/query/production?query=${encodeURIComponent(query)}`
const { result: docs } = await (await fetch(url, { signal: AbortSignal.timeout(30_000) })).json()
const plan = planFor(docs, desiredProfiles(root))
for (const item of plan) console.log(`Would set on ${item.id}: ${Object.entries(item.set).map(([key, value]) => `${key}=${JSON.stringify(value)}`).join(', ')}`)
console.log(`\nPreview: ${plan.length} profile(s) would change. No changes made.`)
