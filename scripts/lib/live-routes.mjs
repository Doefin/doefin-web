import { readFileSync } from 'node:fs'
import { loadTypescript } from './load-typescript.mjs'

const { outOfScopeEntry } = loadTypescript('lib/launch-scope.ts')

/**
 * The V3 route inventory (scripts/fixtures/v3-routes.json) without the pages switched off for
 * launch (lib/launch-scope.ts). check-launch-scope holds those to 404 instead.
 */
export const liveRoutes = () => JSON.parse(readFileSync('scripts/fixtures/v3-routes.json', 'utf8')).filter(path => !outOfScopeEntry(path))
export { outOfScopeEntry }
