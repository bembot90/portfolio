'use client'

import { useEffect, useState } from 'react'
import type { TocHeading } from '@/lib/content'

export function StickyToc({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '')

  useEffect(() => {
    if (headings.length === 0) return
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible?.target.id) {
          setActiveId(visible.target.id)
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 },
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <nav aria-label="Table of contents" className="flex flex-col gap-3.5">
      <span className="text-mono-label text-ink-muted">ON THIS PAGE</span>
      <ul className="flex flex-col gap-3">
        {headings.map((h, i) => {
          const isActive = activeId === h.id
          const num = String(i + 1).padStart(2, '0')
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className="group flex items-center gap-2.5 text-mono-meta transition-colors"
              >
                <span
                  className={`h-3.5 w-[2px] shrink-0 transition-colors ${
                    isActive
                      ? 'bg-hairline-strong'
                      : 'bg-hairline group-hover:bg-ink-muted'
                  }`}
                />
                <span
                  className={
                    isActive
                      ? 'text-ink'
                      : 'text-ink-muted group-hover:text-ink-secondary'
                  }
                >
                  {num} {h.text}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
