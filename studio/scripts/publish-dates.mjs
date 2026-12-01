import { getCliClient } from 'sanity/cli'
import { fileURLToPath } from 'node:url'
const client = getCliClient({ apiVersion: '2025-02-19' })
process.chdir(fileURLToPath(new URL('../..', import.meta.url)))
const { cutoverDate, datedTypes, planFor } = await import('../../scripts/lib/publish-date-plan.mjs')
const apply = process.argv.includes('--apply')
const date = cutoverDate(process.argv)
// Raw perspective: published documents and their drafts, so an open draft cannot publish over the stamped date.
const docs = await client.withConfig({ perspective: 'raw' }).fetch('*[_type in $types]{_id,_type,_rev,publishedAt,article{publishedAt}}', { types: Object.keys(datedTypes) })
const { stamp, earlier } = planFor(docs, date)
let applied = 0
const skipped = []
for (const item of stamp) {
  console.log(`${apply ? 'Setting' : 'Would set'} ${item.id} ${item.field} = ${date}`)
  if (!apply) continue
  try {
    await client.patch(item.id).ifRevisionId(item.rev).setIfMissing({ [item.field]: date }).commit()
    applied++
  } catch (error) { skipped.push(`${item.id}: ${error.message}`) }
}
console.log(JSON.stringify({ project: 'yzvr33lo', dataset: 'production', date, documents: stamp.length, applied, skipped, alreadyDatedEarlier: earlier }, null, 2))
