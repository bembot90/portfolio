'use client'

import { useRef, useState } from 'react'

export function BeforeAfter({
  beforeSrc,
  afterSrc,
  beforeLabel = 'BEFORE',
  afterLabel = 'AFTER',
  caption,
}: {
  beforeSrc: string
  afterSrc: string
  beforeLabel?: string
  afterLabel?: string
  caption?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [pct, setPct] = useState(50)
  const [dragging, setDragging] = useState(false)

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const next = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    setPct(next)
  }

  return (
    <figure className="not-prose my-8">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-mono-label text-ink-muted">
          INTERACTIVE COMPARE
        </span>
        <span className="text-mono-label text-ink-muted">
          DRAG HANDLE TO COMPARE
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerDown={(e) => {
          setDragging(true)
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromClientX(e.clientX)
        }}
        onPointerMove={(e) => {
          if (!dragging) return
          updateFromClientX(e.clientX)
        }}
        onPointerUp={() => setDragging(false)}
        className="relative aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden border border-hairline bg-elevated"
      >
        {/* After (full background) */}
        <img
          src={afterSrc}
          alt={afterLabel}
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Before (clipped overlay) */}
        <div
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
          className="absolute inset-0"
        >
          <img
            src={beforeSrc}
            alt={beforeLabel}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Vertical hairline divider & handle */}
        <div
          style={{ left: `${pct}%` }}
          className="pointer-events-none absolute bottom-0 top-0 -ml-[1px] w-[2px] bg-white shadow"
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-black text-mono-meta text-white">
            ‹ ›
          </div>
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 border border-white/20 bg-black/80 px-2 py-1 text-mono-label text-white">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 border border-white/20 bg-black/80 px-2 py-1 text-mono-label text-white">
          {afterLabel}
        </span>
      </div>

      {caption && (
        <figcaption className="mt-2.5 text-mono-label text-ink-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
