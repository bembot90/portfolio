'use client'

import { useState } from 'react'

export function CopyUrlButton() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="cursor-pointer border border-hairline bg-canvas px-4 py-2 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-surface"
    >
      {copied ? 'Copied ✓' : 'Copy URL'}
    </button>
  )
}
