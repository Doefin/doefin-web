import { isLive, outOfScopeResponse } from '@/lib/launch-scope'
import { researchForecasts } from '@/lib/research-data'
import { evaluateForecasts } from '@/lib/research-archive'
export const dynamic = 'force-static'
export function GET() {
  // Switched off for launch (lib/launch-scope.ts).
  if (!isLive('/api/v3/research/v1/forecasts')) return outOfScopeResponse()
  return Response.json({ schemaVersion: '1.0.0', status: 'No prospective forecasts published', records: researchForecasts, evaluation: evaluateForecasts(researchForecasts, []), marketListingPrecedence: 'Unverified; no original publication or listing receipts supplied', guidance: 'No forecasts are published yet. A local hash chain is not proof of publication or immutable hosting.' }, { headers: { 'X-Robots-Tag': 'noindex, nofollow' } }) }
