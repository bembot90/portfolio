import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getAllPosts, getPostBySlug } from '@/lib/content'
import { ScrollProgress } from '@/components/layout/scroll-progress'
import { CopyUrlButton } from '@/components/shared/copy-url-button'
import { StickyToc } from '@/components/shared/sticky-toc'
import { MdxRenderer } from '@/components/mdx/mdx-renderer'
import {
  BlueskyDiscussion,
  BlueskyRailWidget,
} from '@/components/blog/bluesky-thread'

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const entry = getPostBySlug(slug)
  if (!entry) return {}
  return {
    title: entry.meta.title,
    description: entry.meta.excerpt,
    openGraph: {
      title: entry.meta.title,
      description: entry.meta.excerpt,
      type: 'article',
      publishedTime: entry.meta.date,
      images: [
        `/og?title=${encodeURIComponent(entry.meta.title)}&subtitle=${encodeURIComponent(`${entry.meta.displayDate} · ${entry.meta.readingTime}`)}`,
      ],
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const entry = getPostBySlug(slug)
  if (!entry) notFound()

  const { meta, content, headings } = entry

  const tocWithDiscussion = [
    ...headings,
    { id: 'bluesky-discussion', text: 'Bluesky Discussion', level: 2 as const },
  ]

  return (
    <article className="w-full">
      <ScrollProgress />

      {/* Post Header */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 pb-14 pt-12 sm:px-12 lg:px-32">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/blog"
              className="text-mono-label text-ink-muted transition-colors hover:text-ink"
            >
              ← ALL WRITING
            </Link>
            <CopyUrlButton />
          </div>

          <div className="flex flex-col gap-3.5">
            <span className="text-mono-label text-ink-muted">
              {meta.displayDate} · {meta.readingTime} · BY ALBERTO VILDOSOLA
            </span>
            <h1 className="text-display-hero max-w-[920px] text-ink">
              {meta.title}
            </h1>
            <p className="max-w-[780px] text-[18px] leading-7 text-ink-secondary">
              {meta.excerpt}
            </p>

            {meta.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {meta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-hairline bg-surface px-2.5 py-1 text-mono-label text-ink-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Editorial Reading Layout */}
      <section>
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-12 px-6 pb-22 sm:px-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:px-32">
          <aside className="hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-9">
              <StickyToc headings={tocWithDiscussion} />
              <Suspense
                fallback={
                  <div className="border border-hairline bg-surface p-4 text-mono-label text-ink-muted">
                    LOADING BLUESKY…
                  </div>
                }
              >
                <BlueskyRailWidget bskyPostUrl={meta.bskyPostUrl} />
              </Suspense>
            </div>
          </aside>

          <div className="min-w-0 max-w-[840px]">
            <MdxRenderer source={content} />

            <Suspense
              fallback={
                <div className="mt-12 border-t border-hairline pt-10 text-mono-label text-ink-muted">
                  LOADING BLUESKY DISCUSSION…
                </div>
              }
            >
              <BlueskyDiscussion bskyPostUrl={meta.bskyPostUrl} />
            </Suspense>
          </div>
        </div>
      </section>
    </article>
  )
}
