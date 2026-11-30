import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { parseBody } from 'next-sanity/webhook'
import { sanityCacheTag } from '@/content'

/**
 * Sanity's publish webhook (one per environment, its Secret in SANITY_REVALIDATE_SECRET).
 * A verified call expires the 'sanity' tag that every published read carries, so each
 * page built from Sanity refreshes on its next visit, which is served the previous copy
 * while the new one builds. One tag for all content keeps a change to an author or topic
 * from leaving an article stale.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) return Response.json({ revalidated: false, error: 'Revalidation is not configured' }, { status: 503 })

  // Without a secret parseBody skips the check and returns null, so only true passes.
  const { isValidSignature, body } = await parseBody<{ _id?: string; _type?: string }>(request, secret)
  if (isValidSignature !== true) return Response.json({ revalidated: false, error: 'Invalid signature' }, { status: 401 })

  revalidateTag(sanityCacheTag, 'max')
  return Response.json({ revalidated: true, tag: sanityCacheTag, type: body?._type ?? null })
}
