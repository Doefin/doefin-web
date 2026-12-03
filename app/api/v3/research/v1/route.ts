import { isLive, outOfScopeResponse } from '@/lib/launch-scope'
import { researchManifest } from '@/lib/research-data'
export const dynamic = 'force-static'
export function GET() {
  // Switched off for launch (lib/launch-scope.ts).
  if (!isLive('/api/v3/research/v1')) return outOfScopeResponse()
  return Response.json(researchManifest(), { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }) }
