'use client'

import { useState } from 'react'

/** Copies text that is already on the page as text. The button adds nothing a crawler needs. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return <button
    type="button"
    onClick={() => { void navigator.clipboard?.writeText(text).then(() => setCopied(true)) }}
    className="inline-flex min-h-10 items-center rounded-lg border border-white/15 px-3 text-xs font-semibold text-highlight hover:border-brand/40"
  >{copied ? 'Copied' : label}</button>
}
