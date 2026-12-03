'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { NAV_ITEMS } from '@/lib/constants'

const emptySubscribe = () => () => {}

export function NavBar() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-hairline bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] w-full max-w-[1440px] items-center justify-between px-6 sm:px-12 lg:px-32">
        <nav aria-label="Primary" className="flex items-center gap-6 sm:gap-9">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex flex-col items-center gap-1 py-1 text-[13px] transition-colors"
              >
                <span
                  className={
                    active
                      ? 'font-medium text-ink'
                      : 'text-ink-secondary group-hover:text-ink'
                  }
                >
                  {item.label}
                </span>
                <span
                  className={`h-[1.5px] w-6 bg-hairline-strong transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
                  }`}
                />
              </Link>
            )
          })}
        </nav>

        <div
          role="group"
          aria-label="Theme switcher"
          className="flex items-center gap-0.5 border border-hairline bg-surface p-[3px]"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-label="Switch to light theme"
            className={`flex h-6 w-6 cursor-pointer items-center justify-center transition-colors ${
              mounted && resolvedTheme === 'light'
                ? 'bg-inverse text-ink-inverse'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-label="Switch to dark theme"
            className={`flex h-6 w-6 cursor-pointer items-center justify-center transition-colors ${
              !mounted || resolvedTheme === 'dark'
                ? 'bg-inverse text-ink-inverse'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  )
}
