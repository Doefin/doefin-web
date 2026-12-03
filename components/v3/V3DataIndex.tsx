import Link from '@/components/routing/SiteLink'
import { adjustmentFacts, blockNumber, citation, DATA_CATALOG_PATH, DATA_REPO, DATASET_PAGES, datasetFiles, difficultyText, doiUrl, hashrateFacts, hashrateText, longDate, longDateTime, signedPercent } from '@/lib/datasets'
import { getAdjustments, getDailyHashrate, getDataPackage, getManifest, getPackageSchemaOrg, type DatasetName } from '@/lib/server/datasets'
import { jsonLd, pageNodeId, publisherRef, seo } from '@/lib/seo'
import { site } from '@/lib/site'
import { CopyButton } from './data/CopyButton'
import { catalogId, DataDelayed, DatasetShell, KeyFacts, LICENCE_SENTENCE, ListedOn, packageId, researchNode, Section, SignpostLinks, dataCopy, dataLink } from './data/DatasetParts'

export const metadata = seo({
  title: 'Bitcoin difficulty and hashrate data: free CSV downloads',
  description: 'Free datasets on Bitcoin mining difficulty and network hashrate since 2009, rebuilt from the Bitcoin network every day. CSV and JSON under CC BY 4.0, with a DOI.',
  path: DATA_CATALOG_PATH,
})

const ROW_LABELS: Record<DatasetName, { row: string; coverage: (until: string) => string }> = {
  'difficulty-adjustments': { row: 'Difficulty period of 2,016 blocks', coverage: () => 'January 2009 to the period in progress' },
  'hashrate-daily': { row: 'UTC day with at least one block', coverage: until => `3 January 2009 to ${until}` },
}

export default async function V3DataIndex() {
  const [pkg, manifest, adjustments, daily, packageSchema] = await Promise.all([getDataPackage(), getManifest(), getAdjustments(), getDailyHashrate(), getPackageSchemaOrg()])
  const crumbs = [{ name: 'Data', href: DATA_CATALOG_PATH }]
  const title = 'Bitcoin difficulty and network data'
  if (!pkg || !manifest) {
    return <DatasetShell eyebrow="Open data" title={title} crumbs={crumbs} lead={<p>Free datasets on Bitcoin mining difficulty and network hashrate since January 2009, under CC BY 4.0.</p>}>
      <DataDelayed what="The dataset catalogue" />
    </DatasetShell>
  }
  const asOf = manifest.as_of_block
  const difficulty = adjustments ? adjustmentFacts(adjustments.rows) : null
  const hashrate = daily ? hashrateFacts(daily.rows) : null
  const cite = citation(pkg)
  const tables = pkg.resources.map(resource => ({ '@type': 'Dataset', '@id': pageNodeId(DATASET_PAGES[resource.name], 'dataset'), name: resource.title, description: resource.description, url: `${site.url}${DATASET_PAGES[resource.name]}`, license: pkg.license.path }))
  // The whole package, from the repository's generated file once it publishes one: the DOI and
  // the Wikidata item describe the package, and each table is a part of it.
  const packageNode = packageSchema ? {
    ...packageSchema,
    '@id': packageId,
    mainEntityOfPage: `${site.url}${DATA_CATALOG_PATH}`,
    includedInDataCatalog: { '@id': catalogId },
    creator: researchNode(),
    publisher: publisherRef,
    dateModified: asOf.time.slice(0, 10),
    hasPart: tables.map(table => ({ '@id': table['@id'], '@type': 'Dataset', name: table.name, url: table.url })),
  } : null

  return <DatasetShell
    eyebrow="Open data"
    title={title}
    crumbs={crumbs}
    lead={<>
      <p>Free datasets on Bitcoin mining difficulty and network hashrate, from the genesis block in January 2009 to block {blockNumber(asOf.height)}. Doefin Research rebuilds them every day from block headers on the Bitcoin network.</p>
      <p>Download them as CSV or JSON under CC BY 4.0, and cite them with a DOI. They are free, for research, and need no key or sign-up.</p>
    </>}
  >
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      '@context': 'https://schema.org',
      '@type': 'DataCatalog',
      '@id': catalogId,
      name: title,
      description: pkg.description,
      url: `${site.url}${DATA_CATALOG_PATH}`,
      creator: researchNode(),
      publisher: publisherRef,
      // The package, with its parts; until the repository publishes it, the two tables. Each
      // table's full node is on its own page, under the same @id.
      dataset: packageNode ? [packageNode] : tables,
    })} />
    <SignpostLinks pkg={pkg} names={pkg.resources.map(resource => resource.name)} />

    {difficulty && hashrate && <Section id="latest" title="Latest readings" intro={<>From the datasets, as of block {blockNumber(asOf.height)}, {longDateTime(asOf.time)}.</>}>
      <KeyFacts items={[
        { label: 'Difficulty', value: difficultyText(difficulty.current.difficulty), note: `Since block ${blockNumber(difficulty.current.start_height)}, ${longDate(difficulty.current.start_time)}.` },
        { label: 'Latest adjustment', value: difficulty.current.change_pct === null ? 'None' : signedPercent(difficulty.current.change_pct), note: `At block ${blockNumber(difficulty.current.start_height)}, ${longDate(difficulty.current.start_time)}.` },
        { label: 'Estimated hashrate over 2,016 blocks', value: hashrateText(hashrate.latest.hashrate_2016_hs), note: `To block ${blockNumber(hashrate.latest.height)}, ${longDate(hashrate.latest.date)}.` },
        { label: 'Difficulty periods recorded', value: blockNumber(difficulty.periods), note: `${blockNumber(difficulty.adjustments)} adjustments since January 2009.` },
      ]} />
    </Section>}

    <Section id="datasets" title="Datasets" intro="Each dataset has its own page with a chart, key figures, every field and its method.">
      <div className="overflow-x-auto rounded-panel border border-white/10">
        <table className="tabular w-full text-left text-sm">
          <caption className="sr-only">Open datasets published by Doefin Research</caption>
          <thead className="bg-ink/25 text-xs text-subtle"><tr>
            <th scope="col" className="px-4 py-3">Dataset</th>
            <th scope="col" className="px-4 py-3">One row per</th>
            <th scope="col" className="px-4 py-3">Coverage</th>
            <th scope="col" className="px-4 py-3">Rows</th>
            <th scope="col" className="px-4 py-3">Files</th>
          </tr></thead>
          <tbody>{pkg.resources.map(resource => {
            const until = resource.name === 'hashrate-daily' && hashrate ? longDate(hashrate.latest144.date) : longDate(asOf.time)
            return <tr key={resource.name} className="border-t border-white/10 align-top">
              <th scope="row" className="px-4 py-3"><Link className={dataLink} href={DATASET_PAGES[resource.name]}>{resource.title}</Link></th>
              <td className="px-4 py-3 text-subtle">{ROW_LABELS[resource.name].row}</td>
              <td className="px-4 py-3 text-subtle">{ROW_LABELS[resource.name].coverage(until)}</td>
              <td className="px-4 py-3">{blockNumber(manifest.datasets[resource.name].rows)}</td>
              <td className="px-4 py-3">{datasetFiles(resource.name).map((file, i) => <span key={file.file}>{i > 0 && ' · '}<a className={dataLink} href={file.url}>{file.format}</a></span>)}</td>
            </tr>
          })}</tbody>
        </table>
      </div>
    </Section>

    <Section id="use" title="Use the data">
      <div className="grid gap-5 lg:grid-cols-2">
        <ul className={'space-y-4 ' + dataCopy}>
          <li><strong className="font-semibold text-body">Files.</strong> Every file is on GitHub at <a className={dataLink} href={DATA_REPO.url}>{DATA_REPO.slug}</a>, with a field schema and a <a className={dataLink} href={DATA_REPO.datasheet}>datasheet</a> on how the data were made.</li>
          <li><strong className="font-semibold text-body">No key.</strong> The raw file URLs work as a free API. <Link className={dataLink} href="/data/api">See the URLs and examples</Link>.</li>
          <li><strong className="font-semibold text-body">Method.</strong> Every number is computed from block headers alone, so anyone can rebuild it. <Link className={dataLink} href="/methodology">Read the methodology</Link>.</li>
          <li><strong className="font-semibold text-body">Versions.</strong> Each difficulty adjustment is a <a className={dataLink} href={DATA_REPO.releases}>release on GitHub</a> and a new version on Zenodo, with its own DOI.</li>
          <li><strong className="font-semibold text-body">Licence.</strong> <a className={dataLink} href={pkg.license.path}>{pkg.license.title}</a>. {LICENCE_SENTENCE}</li>
        </ul>
        <div className="rounded-panel border border-white/10 bg-surface/20 p-5 sm:p-6">
          <h3 className="text-sm font-bold">Cite the datasets</h3>
          <p className="mt-2 text-sm leading-relaxed text-body">{cite.text}</p>
          <div className="mt-3"><CopyButton text={cite.text} label="Copy the citation" /></div>
          <p className={'mt-4 ' + dataCopy}>The DOI <a className={dataLink} href={doiUrl(pkg.conceptDoi)}>{pkg.conceptDoi}</a> always points to the latest version.</p>
          <ListedOn pkg={pkg} />
        </div>
      </div>
    </Section>
  </DatasetShell>
}
