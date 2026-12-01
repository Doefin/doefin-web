import { useState } from 'react'
import { useToast } from '@sanity/ui/toast'
import type { DocumentActionComponent, DocumentActionsContext } from 'sanity'
import { stampPermanentSlug } from './glossaryIdentity'
import { datedTypes, stampPublishDates } from './publishDates'

/**
 * Retain Sanity's validation, permission and sync checks; stamp identity and dates first.
 * With `asUpdate` it is the separate "Publish as update" action: offered only once the
 * document has been published, it also records today as the last substantive update.
 */
export function permanentSlugPublishAction(original: DocumentActionComponent, context: DocumentActionsContext, { asUpdate = false }: { asUpdate?: boolean } = {}): DocumentActionComponent {
  const client = context.getClient({ apiVersion: '2025-02-19' })
  const action: DocumentActionComponent = props => {
    const result = original(props)
    const [busy, setBusy] = useState(false)
    const toast = useToast()
    if (!result || (asUpdate && !props.published)) return null
    return { ...result, ...(asUpdate ? { label: 'Publish as update', title: 'Publish and record today as the last substantive update' } : {}), disabled: result.disabled || busy, onHandle: async () => {
      if (result.disabled || busy) return
      setBusy(true)
      try {
        await stampPermanentSlug(client, props.id)
        if (context.schemaType in datedTypes) await stampPublishDates(client, props.id, { asUpdate })
        result.onHandle?.()
      } catch (error) {
        toast.push({ status: 'error', title: 'Could not publish content', description: error instanceof Error ? error.message : 'Please retry after the draft has saved.' })
      } finally { setBusy(false) }
    } }
  }
  // Only the plain publish replaces Sanity's built-in action; the update variant sits beside it.
  if (!asUpdate) action.action = 'publish'
  return action
}
