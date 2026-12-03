import Link from '@/components/routing/SiteLink'
import { blockNumber, DATA_REPO, DATASET_PAGES, datasetFiles, doiUrl, longDateTime, rawUrl } from '@/lib/datasets'
import { getDataPackage, getManifest } from '@/lib/server/datasets'
import { seo } from '@/lib/seo'
import { DataDelayed, DatasetShell, LICENCE_SENTENCE, Section, dataCopy, dataLink } from './DatasetParts'

const PATH = '/data/api'

export const metadata = seo({
  title: 'Free Bitcoin difficulty and hashrate data API, no key',
  description: 'Stable URLs for every Bitcoin difficulty adjustment and daily hashrate estimate since 2009, as CSV and JSON. No key, no sign-up, updated daily, CC BY 4.0.',
  path: PATH,
})

const code = 'overflow-x-auto rounded-panel border border-white/10 bg-ink/60 p-4 text-xs leading-relaxed text-body'

export default async function DataApiPage() {
  const [pkg, manifest] = await Promise.all([getDataPackage(), getManifest()])
  const crumbs = [{ name: 'Data', href: '/data' }, { name: 'Data API', href: PATH }]
  const title = 'Free Bitcoin difficulty data, no key'
  if (!pkg || !manifest) {
    return <DatasetShell eyebrow="Open data" title={title} crumbs={crumbs} lead={<p>The open datasets are plain files on GitHub, so their URLs work as a free API with no key.</p>}>
      <DataDelayed what="The file list" />
    </DatasetShell>
  }
  const csv = rawUrl('data/difficulty-adjustments.csv')
  const json = rawUrl('data/hashrate-daily.json')

  return <DatasetShell
    eyebrow="Open data"
    title={title}
    crumbs={crumbs}
    lead={<>
      <p>The open datasets are plain files on GitHub, so their URLs work as a free API, with no key and no sign-up. They hold every Bitcoin difficulty adjustment and a daily hashrate estimate since January 2009.</p>
      <p>The files update once a day, shortly after 00:20 UTC. The current files were built at block {blockNumber(manifest.as_of_block.height)}, {longDateTime(manifest.as_of_block.time)}.</p>
    </>}
  >
    <Section id="urls" title="File URLs" intro="These URLs do not change. Each JSON file also states the block it was built at, the licence and the source.">
      <div className="overflow-x-auto rounded-panel border border-white/10">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Stable URLs of the open dataset files</caption>
          <thead className="bg-ink/25 text-xs text-subtle"><tr><th scope="col" className="px-4 py-3">Dataset</th><th scope="col" className="px-4 py-3">Format</th><th scope="col" className="px-4 py-3">URL</th></tr></thead>
          <tbody>
            {pkg.resources.flatMap(resource => datasetFiles(resource.name).map(file => <tr key={file.url} className="border-t border-white/10 align-top">
              <th scope="row" className="px-4 py-3 font-semibold"><Link className={dataLink} href={DATASET_PAGES[resource.name]}>{resource.title}</Link></th>
              <td className="px-4 py-3 text-subtle">{file.format}</td>
              <td className="px-4 py-3"><code className="break-all text-xs">{file.url}</code></td>
            </tr>))}
            <tr className="border-t border-white/10 align-top">
              <th scope="row" className="px-4 py-3 font-semibold">Manifest</th>
              <td className="px-4 py-3 text-subtle">JSON</td>
              <td className="px-4 py-3"><code className="break-all text-xs">{rawUrl('data/manifest.json')}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
    </Section>

    <Section id="examples" title="Examples">
      <div className="grid gap-4">
        <div><h3 className="mb-2 text-sm font-bold">curl</h3><pre className={code}><code>{`curl -sO ${csv}`}</code></pre></div>
        <div><h3 className="mb-2 text-sm font-bold">Python, with pandas</h3><pre className={code}><code>{`import pandas as pd\n\nadjustments = pd.read_csv("${csv}", parse_dates=["start_time", "end_time"])\nprint(adjustments.tail())`}</code></pre></div>
        <div><h3 className="mb-2 text-sm font-bold">JavaScript</h3><pre className={code}><code>{`const response = await fetch("${json}")\nconst { as_of_block, rows } = await response.json()\nconsole.log(as_of_block.height, rows.at(-1))`}</code></pre></div>
      </div>
    </Section>

    <Section id="check" title="Check what you downloaded">
      <div className={'max-w-3xl space-y-3 ' + dataCopy}>
        <p>The <a className={dataLink} href={rawUrl('data/manifest.json')}>manifest</a> gives the block the files were built at, the number of rows in each dataset and the SHA-256 hash of each file. Compare the hash of your download with it.</p>
        <p>To check the data themselves, clone <a className={dataLink} href={DATA_REPO.url}>the repository</a> and run its scripts. They rebuild every file from block headers downloaded from the Bitcoin network, with the Python standard library only.</p>
      </div>
    </Section>

    <Section id="versions" title="Use a fixed version">
      <div className={'max-w-3xl space-y-3 ' + dataCopy}>
        <p>The URLs above always serve the latest files. For a fixed version, use a release. Each difficulty adjustment is tagged as <code>epoch-&lt;n&gt;</code>, for example:</p>
        <pre className={code}><code>{`${DATA_REPO.raw.replace('/main', '/epoch-485')}/data/difficulty-adjustments.csv`}</code></pre>
        <p>Each release is also a version on Zenodo with its own DOI. The DOI <a className={dataLink} href={doiUrl(pkg.conceptDoi)}>{pkg.conceptDoi}</a> always points to the latest one. <a className={dataLink} href={DATA_REPO.releases}>See every release</a>.</p>
      </div>
    </Section>

    <Section id="limits" title="Limits">
      <div className={'max-w-3xl space-y-3 ' + dataCopy}>
        <p>GitHub serves the files, so its usage limits apply. For frequent automated use, clone the repository or download a release instead of fetching the files many times a day. They change only once a day.</p>
        <p>The files do not cover the next adjustment or intraday hashrate. For those, see the live estimate on <Link className={dataLink} href="/data/difficulty#next-adjustment">Bitcoin difficulty history</Link>.</p>
      </div>
    </Section>

    <Section id="licence" title="Licence">
      <p className={'max-w-3xl ' + dataCopy}><a className={dataLink} href={pkg.license.path}>{pkg.license.title}</a>. {LICENCE_SENTENCE}</p>
    </Section>
  </DatasetShell>
}
