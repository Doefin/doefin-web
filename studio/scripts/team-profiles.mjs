import { getCliClient } from 'sanity/cli'
import { fileURLToPath } from 'node:url'
const client = getCliClient({ apiVersion: '2025-02-19' })
const root = fileURLToPath(new URL('../..', import.meta.url))
process.chdir(root)
const { desiredProfiles, planFor } = await import('../../scripts/lib/team-profile-plan.mjs')
const apply = process.argv.includes('--apply')
// Raw perspective: published profiles and their drafts, so an open draft cannot publish over the seeded fields.
const docs = await client.withConfig({ perspective: 'raw' }).fetch('*[_type == "authorProfile" && kind == "person"]{_id,_rev,slug,kind,jobTitle,shortBio,portrait,order,showOnTeam,sameAs}')
const plan = planFor(docs, desiredProfiles(root))
let applied = 0
const skipped = []
for (const item of plan) {
  console.log(`${apply ? 'Setting' : 'Would set'} on ${item.id}: ${Object.keys(item.set).join(', ')}`)
  if (!apply) continue
  try {
    await client.patch(item.id).ifRevisionId(item.rev).setIfMissing(item.set).commit()
    applied++
  } catch (error) { skipped.push(`${item.id}: ${error.message}`) }
}
console.log(JSON.stringify({ project: 'yzvr33lo', dataset: 'production', documents: plan.length, applied, skipped }, null, 2))
