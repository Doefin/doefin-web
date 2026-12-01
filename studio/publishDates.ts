import type { SanityClient } from 'sanity'

/**
 * The dated content types (lib/content-dates.ts) and where their dates live: guides keep
 * them on the `article` object, everything else at the top level.
 */
export const datedTypes: Record<string, '' | 'article.'> = {
  editorialArticle: '', docPage: '', researchReport: '', researchMethodology: '', toolGuide: 'article.',
}

type DateRow = { _id: string; _type: string; _rev?: string; publishedAt?: string; updatedAt?: string; article?: { publishedAt?: string; updatedAt?: string } }

/**
 * Called before Sanity's built-in publish, after the slug is stamped. The first publish of
 * a document records its publication date if the editor has not set one; "Publish as
 * update" also records today as the last substantive update. A normal publish of an
 * existing document changes no date, so a typo fix never looks like an update.
 */
export async function stampPublishDates(client: SanityClient, documentId: string, { asUpdate }: { asUpdate: boolean }): Promise<void> {
  const id = documentId.replace(/^drafts\./, '')
  const rows = await client.withConfig({ perspective: 'raw', useCdn: false }).fetch<DateRow[]>(
    '*[_id in $ids]{_id,_type,_rev,publishedAt,updatedAt,article{publishedAt,updatedAt}}', { ids: [id, `drafts.${id}`] },
  )
  const draft = rows.find(row => row._id === `drafts.${id}`)
  if (!draft?._rev) throw new Error('Wait for the draft to finish saving before publishing.')
  const prefix = datedTypes[draft._type]
  if (prefix === undefined) return
  const published = rows.find(row => row._id === id)
  const dates = prefix ? draft.article ?? {} : draft
  const today = new Date().toISOString().slice(0, 10)
  const set: Record<string, string> = {}
  if (!published && !dates.publishedAt) set[`${prefix}publishedAt`] = today
  if (asUpdate) set[`${prefix}updatedAt`] = today
  if (!Object.keys(set).length) return
  await client.patch(draft._id).ifRevisionId(draft._rev).set(set).commit()
}
