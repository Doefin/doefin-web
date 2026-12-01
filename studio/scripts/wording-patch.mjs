import { getCliClient } from 'sanity/cli'
import { fileURLToPath } from 'node:url'
const client = getCliClient({ apiVersion: '2025-02-19' })
process.chdir(fileURLToPath(new URL('../..', import.meta.url)))
const { changesFor, LEFTOVER } = await import('../../scripts/lib/wording-rules.mjs')
const apply = process.argv.includes('--apply')
const types = ['docPage', 'editorialArticle', 'faqItem', 'toolGuide', 'glossaryTerm', 'researchReport', 'researchMethodology', 'aboutPage']
// Raw perspective: published documents and their drafts, so an open draft does not bring the old wording back on its next publish.
const docs = await client.withConfig({ perspective: 'raw' }).fetch('*[_type in $types]', { types })
const plan = docs.map(doc => ({ doc, changes: changesFor(doc) })).filter(item => item.changes.length)
const leftovers = plan.flatMap(({ doc, changes }) => changes.filter(change => LEFTOVER.test(change.after)).map(change => `${doc._id} ${change.path}`))
if (leftovers.length) { console.error('Refusing: the rules would leave old wording in', leftovers); process.exit(1) }
let applied = 0, skipped = []
for (const { doc, changes } of plan) {
  console.log(`${apply ? 'Patching' : 'Would patch'} ${doc._id}: ${changes.map(change => change.path).join(', ')}`)
  if (!apply) continue
  try {
    await client.patch(doc._id).ifRevisionId(doc._rev).set(Object.fromEntries(changes.map(change => [change.path, change.after]))).commit()
    applied++
  } catch (error) { skipped.push(`${doc._id}: ${error.message}`) }
}
console.log(JSON.stringify({ project: 'yzvr33lo', dataset: 'production', documents: plan.length, fields: plan.reduce((n, item) => n + item.changes.length, 0), applied, skipped }, null, 2))
