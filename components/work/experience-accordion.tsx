'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { WORK_EXPERIENCE } from '@/lib/constants'

export function ExperienceAccordion() {
  const [openId, setOpenId] = useState<string | null>(
    WORK_EXPERIENCE[0]?.id ?? null,
  )

  return (
    <div className="border border-hairline">
      {WORK_EXPERIENCE.map((item, idx) => {
        const isOpen = openId === item.id
        return (
          <div
            key={item.id}
            className={`${
              idx < WORK_EXPERIENCE.length - 1 ? 'border-b border-hairline' : ''
            } ${isOpen ? 'bg-surface' : 'bg-canvas'} transition-colors`}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer flex-col gap-2 px-6 py-6 text-left sm:flex-row sm:items-center sm:gap-6"
            >
              <span className="w-40 shrink-0 text-mono-meta text-ink-muted">
                {item.period}
              </span>
              <span className="w-64 shrink-0 text-[18px] font-medium tracking-tight text-ink">
                {item.company}
              </span>
              <span className="flex-1 text-[15px] text-ink-secondary">
                {item.role}
              </span>
              <span
                aria-hidden="true"
                className="ml-auto flex h-7 w-7 shrink-0 items-center justify-center border border-hairline bg-canvas text-mono-meta text-ink"
              >
                {isOpen ? '−' : '+'}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-4 px-6 pb-6 sm:pl-[208px]">
                    <p className="max-w-[740px] text-[15px] leading-6 text-ink-secondary">
                      {item.details}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="border border-hairline bg-canvas px-2 py-1 text-mono-label text-ink-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
