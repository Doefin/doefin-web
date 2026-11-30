/**
 * Runtime fixture checks need pages rendered from their fixture, but the build prerenders
 * CMS pages from the real dataset. Each check therefore starts `next start` on a disposable
 * copy of the build (work/fixture-build-<port>, without .next/cache) and asks Next to render
 * every requested page again (on-demand revalidation). Fixture output lands in the copy,
 * never in .next, so a later `next start` serves the real build.
 */
import { cp, mkdir, readFile, rm, symlink } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'

export async function fixtureBuild(port) {
  const dir = resolve(`work/fixture-build-${port}`)
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  const cache = resolve('.next', 'cache')
  await cp(resolve('.next'), join(dir, '.next'), { recursive: true, filter: src => src !== cache && !src.startsWith(cache + sep) })
  for (const name of ['node_modules', 'public', 'package.json', 'next.config.mjs']) await symlink(resolve(name), join(dir, name))
  const { preview } = JSON.parse(await readFile(join(dir, '.next', 'prerender-manifest.json'), 'utf8'))
  return {
    /** spawn(process.execPath, [build.next, 'start', ...], { cwd: build.dir }) */
    dir,
    next: resolve('node_modules/next/dist/bin/next'),
    /** Request headers that make Next render the page from the fixture, not the build's copy. */
    fresh: { 'x-prerender-revalidate': preview.previewModeId },
  }
}
