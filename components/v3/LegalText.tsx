import type { LegalDocument } from '@/content'

type Block = { kind: 'h2' | 'h3' | 'p'; text: string; marker?: string; depth?: number }

/**
 * Renders the app's plain-text legal documents. Numbered clauses become headings, lettered and
 * roman sub-clauses keep their markers, and short lines without closing punctuation become
 * subheadings. The words are never changed.
 */
function blocks(text: string): Block[] {
  return text.split('\n').map(line => line.trim()).filter(Boolean).flatMap((line, index): Block[] => {
    if (index === 0 && !/[.:;]$/.test(line)) return []
    const clause = line.match(/^(\d+)\.\t(.+)$/)
    if (clause) return [{ kind: 'h2', text: `${clause[1]}. ${clause[2]}` }]
    const lettered = line.match(/^([a-z])\)\t(.+)$/)
    if (lettered) return [{ kind: 'p', marker: `${lettered[1]})`, text: lettered[2], depth: 1 }]
    const roman = line.match(/^([ivx]+)\.\t(.+)$/)
    if (roman) return [{ kind: 'p', marker: `${roman[1]}.`, text: roman[2], depth: 2 }]
    const bullet = line.match(/^•\t(.+)$/)
    if (bullet) return [{ kind: 'p', marker: '•', text: bullet[1], depth: 1 }]
    if (line.length < 70 && !/[.:;,)]$/.test(line)) return [{ kind: 'h3', text: line }]
    return [{ kind: 'p', text: line }]
  })
}

export function LegalText({ document }: { document: LegalDocument }) {
  return <div className="space-y-3 text-sm leading-[1.8] text-subtle">
    <p className="text-xs">Last changed <time dateTime={document.changed}>{new Date(document.changed).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time>.</p>
    {blocks(document.text).map((block, i) => block.kind === 'h2'
      ? <h2 key={i} className="pt-6 text-lg font-bold text-body">{block.text}</h2>
      : block.kind === 'h3'
        ? <h3 key={i} className="pt-3 text-sm font-bold text-body">{block.text}</h3>
        : <p key={i} className={block.depth === 2 ? 'flex gap-3 pl-12' : block.depth === 1 ? 'flex gap-3 pl-5' : ''}>{block.marker && <span className="shrink-0 tabular text-body">{block.marker}</span>}<span>{block.text}</span></p>)}
  </div>
}
