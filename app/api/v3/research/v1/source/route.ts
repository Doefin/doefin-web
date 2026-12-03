import { isLive, outOfScopeResponse } from '@/lib/launch-scope'
import { researchCapture } from '@/lib/research-data'
export const dynamic = 'force-static'
export function GET() {
  // Switched off for launch (lib/launch-scope.ts).
  if (!isLive('/api/v3/research/v1/source')) return outOfScopeResponse()
  return new Response(researchCapture.sourceRaw, { headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-SHA256': researchCapture.sourceSha256 } }) }
