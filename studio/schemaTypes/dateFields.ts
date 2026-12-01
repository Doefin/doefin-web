import { defineField } from 'sanity'

/**
 * The publication and update dates shared by every dated content type (lib/content-dates.ts).
 * Studio fills both: publishing a document for the first time stamps `publishedAt`, and
 * "Publish as update" stamps `updatedAt`. Editors can correct either by hand.
 */
export const publishedAtField = (name = 'publishedAt') => defineField({
  name,
  title: 'First publication date',
  type: 'date',
  description: 'The day this first became public on doefin.com. Set on the first publish. Never copy the review date into it.',
})

export const updatedAtField = (name = 'updatedAt') => defineField({
  name,
  title: 'Last substantive update (optional)',
  type: 'date',
  description: 'Set by "Publish as update". Change it only when the substance changed: a typo fix or a review is not an update.',
})
