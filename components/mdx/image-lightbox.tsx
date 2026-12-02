'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

export function ImageLightbox({
  src,
  alt,
  caption,
}: {
  src: string
  alt: string
  caption?: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <figure className="not-prose my-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block w-full cursor-zoom-in overflow-hidden border border-hairline bg-elevated text-left"
        >
          <img
            src={src}
            alt={alt}
            className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <span className="absolute bottom-3 right-3 border border-white/20 bg-black/80 px-2 py-1 text-mono-label text-white opacity-90 transition-opacity group-hover:opacity-100">
            EXPAND ⤢
          </span>
        </button>
        {caption && (
          <figcaption className="mt-2.5 text-mono-label text-ink-muted">
            {caption}
          </figcaption>
        )}
      </figure>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close image preview"
            className="fixed right-6 top-6 flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-black text-white transition-colors hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
          <img
            src={src}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] border border-white/15 object-contain"
          />
        </div>
      )}
    </>
  )
}
