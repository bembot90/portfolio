'use client'

import { useMemo, useState } from 'react'
import { BOOKMARKS, type BookmarkCategory } from '@/lib/constants'

const CATEGORIES: Array<'ALL' | BookmarkCategory> = [
  'ALL',
  'Typography',
  'Interaction',
  '3D / WebGL',
  'Engineering',
]

export function BookmarksClient() {
  const [active, setActive] = useState<'ALL' | BookmarkCategory>('ALL')

  const filtered = useMemo(() => {
    if (active === 'ALL') return BOOKMARKS
    return BOOKMARKS.filter((b) => b.category === active)
  }, [active])

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-display-section text-ink">BOOKMARKS</h2>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const isAct = active === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActive(cat)}
                className={`cursor-pointer border border-hairline px-3 py-1.5 text-mono-label transition-colors ${
                  isAct
                    ? 'bg-inverse text-ink-inverse'
                    : 'bg-surface text-ink-secondary hover:border-hairline-strong hover:text-ink'
                }`}
              >
                {cat.toUpperCase()}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border border-hairline">
        {filtered.map((item, idx) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex flex-col gap-2 bg-canvas px-5 py-4.5 transition-colors hover:bg-surface md:flex-row md:items-center md:gap-5 ${
              idx < filtered.length - 1 ? 'border-b border-hairline' : ''
            }`}
          >
            <span className="w-70 shrink-0 text-[18px] font-medium tracking-tight text-ink">
              {item.name}
            </span>
            <span className="flex-1 text-[13px] leading-5 text-ink-secondary">
              {item.note}
            </span>
            <span className="w-40 shrink-0 text-mono-meta text-ink-muted">
              {item.domain}
            </span>
            <div className="flex w-[124px] shrink-0 items-center md:justify-end">
              <span className="border border-hairline bg-surface px-2 py-1 text-mono-label text-ink-secondary">
                {item.category.toUpperCase()}
              </span>
            </div>
            <span className="text-ink-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink">
              ↗
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
