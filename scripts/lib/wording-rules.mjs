/**
 * Settlement and block wording, as the contract settles and as decided on 1 Dec 2026:
 * Yes wins only above the threshold (a reading equal to it is a No win), and the block a
 * market asks about is the "specified block". The settlement block is a different block,
 * six later, where the market resolves. Exact phrases only, applied in order; ids and slugs
 * are never touched, so anchor links keep working.
 */
export const RULES = [
  ['will be at or above a stated threshold', 'will be above a stated threshold'],
  ['Yes wins at or above the threshold, including equality; No wins below it.', 'Yes wins above the threshold; No wins at or below it.'],
  // An earlier version of the line above kept "including equality", which check-settlement-wording rejects.
  ['No wins at or below it, including equality.', 'No wins at or below it.'],
  ['Yes wins if the difficulty at that block is at or above the threshold; No wins if it is below.', 'Yes wins if the difficulty at that block is above the threshold; No wins if it is at or below it.'],
  ['references a specified threshold and observation block', 'references a threshold and a specified block'],
  ['Each market specifies a difficulty threshold and an observation block.', 'Each market sets a difficulty threshold and a specified block.'],
  ['specified observation block', 'specified block'],
  ['an observation block', 'a specified block'],
  ['observation block', 'specified block'],
  ['Observation block', 'Specified block'],
]

/** Keys whose values are identifiers, not reading text. */
const SKIP = key => key.startsWith('_') || key === 'id' || key === 'slug' || key === 'href'

export function rewrite(text) {
  let out = text
  for (const [from, to] of RULES) out = out.split(from).join(to)
  return out
}

/** Every string field in a document that the rules would change, with its patch path. */
export function changesFor(doc) {
  const changes = []
  const walk = (value, path) => {
    if (typeof value === 'string') {
      const next = rewrite(value)
      if (next !== value) changes.push({ path, before: value, after: next })
    } else if (Array.isArray(value)) value.forEach((item, i) => walk(item, `${path}[${i}]`))
    else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) if (!SKIP(key)) walk(item, path ? `${path}.${key}` : key)
  }
  walk(doc, '')
  return changes
}

/** Text that check-settlement-wording rejects, or the retired block name: the patch must not leave any. */
export const LEFTOVER = /at[ -]or[ -]above|\bor higher\b|including equality|observation block/i
