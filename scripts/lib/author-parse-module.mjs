import { loadTypescript } from './load-typescript.mjs'

/** content/sanity/author-parse.ts with its real dependencies, for checks that load a content parser. */
export function authorParseModule() {
  const editorialContract = loadTypescript('content/editorial-contract.ts')
  return loadTypescript('content/sanity/author-parse.ts', {
    '../docs-contract': loadTypescript('content/docs-contract.ts', { './editorial-contract': editorialContract }),
    '../team-contract': loadTypescript('content/team-contract.ts'),
  })
}
