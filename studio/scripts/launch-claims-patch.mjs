import { getCliClient } from 'sanity/cli'
import { fileURLToPath } from 'node:url'
const client = getCliClient({ apiVersion: '2025-02-19' })
process.chdir(fileURLToPath(new URL('../..', import.meta.url)))
const { PATCHES, stateOf, valueAt } = await import('../../scripts/lib/launch-claims.mjs')
const apply = process.argv.includes('--apply')
const ids = [...new Set(PATCHES.map(patch => patch.id))]
// Raw perspective: published documents and their drafts, so an open draft does not bring the old text back on its next publish.
const docs = await client.withConfig({ perspective: 'raw' }).fetch('*[_id in $ids || _id in $drafts]', { ids, drafts: ids.map(id => `drafts.${id}`) })
const report = { project: 'yzvr33lo', dataset: 'production', patched: [], alreadyDone: [], leftAlone: [], skipped: [] }
for (const doc of docs) {
  const own = PATCHES.filter(patch => doc._id === patch.id || doc._id === `drafts.${patch.id}`)
  const pending = own.filter(patch => stateOf(doc, patch) === 'pending')
  for (const patch of own) {
    const state = stateOf(doc, patch)
    if (state === 'done') report.alreadyDone.push(`${doc._id} ${patch.path}`)
    if (state === 'changed') report.leftAlone.push(`${doc._id} ${patch.path}`)
  }
  if (!pending.length) continue
  console.log(`${apply ? 'Patching' : 'Would patch'} ${doc._id}: ${pending.map(patch => patch.path).join(', ')}`)
  if (!apply) continue
  // Objects keep their _key and _type; only the fields the patch names change.
  const inserts = pending.filter(patch => patch.items)
  const set = Object.fromEntries(pending.filter(patch => !patch.items && patch.after !== null).map(patch => {
    const current = valueAt(doc, patch.path)
    return [patch.path, typeof patch.after === 'string' ? patch.after : { ...current, ...patch.after }]
  }))
  const unset = pending.filter(patch => !patch.items && patch.after === null).map(patch => patch.path)
  // A patch holds one insert at most (a second .insert() replaces the first), so each insert gets
  // its own patch. They run in one transaction; the first carries the revision check.
  const ops = []
  if (Object.keys(set).length) ops.push(change => change.set(set))
  if (unset.length) ops.push(change => change.unset(unset))
  for (const patch of inserts) ops.push(change => change.insert('after', `${patch.path}[_key=="${patch.insertAfter}"]`, patch.items))
  try {
    let transaction = client.transaction()
    ops.forEach((op, index) => {
      const change = client.patch(doc._id)
      transaction = transaction.patch(op(index === 0 ? change.ifRevisionId(doc._rev) : change))
    })
    await transaction.commit()
    report.patched.push(...pending.map(patch => `${doc._id} ${patch.path}`))
  } catch (error) { report.skipped.push(`${doc._id}: ${error.message}`) }
}
console.log(JSON.stringify(report, null, 2))
if (report.skipped.length) process.exit(1)
