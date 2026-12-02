import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAllWork, getWorkBySlug } from '@/lib/content'
import { ScrollProgress } from '@/components/layout/scroll-progress'
import { CopyUrlButton } from '@/components/shared/copy-url-button'
import { StickyToc } from '@/components/shared/sticky-toc'
import { MdxRenderer } from '@/components/mdx/mdx-renderer'
import { MetallicStageClient } from '@/components/three/metallic-stage-client'

export function generateStaticParams() {
  return getAllWork().map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const entry = getWorkBySlug(slug)
  if (!entry) return {}
  return {
    title: entry.meta.title,
    description: entry.meta.summary,
    openGraph: {
      title: entry.meta.title,
      description: entry.meta.summary,
      images: [
        `/og?title=${encodeURIComponent(entry.meta.title)}&subtitle=${encodeURIComponent(entry.meta.summary)}`,
      ],
    },
  }
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const entry = getWorkBySlug(slug)
  if (!entry) notFound()

  const allWork = getAllWork()
  const currentIdx = allWork.findIndex((w) => w.slug === slug)
  const prevWork =
    allWork[(currentIdx - 1 + allWork.length) % allWork.length] ?? null
  const nextWork = allWork[(currentIdx + 1) % allWork.length] ?? null

  const { meta, content, headings } = entry

  return (
    <article className="w-full">
      <ScrollProgress />

      {/* Case Study Hero */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pb-16 pt-12 sm:px-12 lg:px-32">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/work"
              className="text-mono-label text-ink-muted transition-colors hover:text-ink"
            >
              ← BACK TO WORK
            </Link>

            <div className="flex items-center gap-2.5">
              <CopyUrlButton />
              {meta.liveUrl && (
                <a
                  href={meta.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-hairline bg-canvas px-5 py-3 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-surface"
                >
                  {meta.liveLabel ?? 'See live'} ↗
                </a>
              )}
            </div>
          </div>

          {meta.sculpture ? (
            <div className="flex flex-col gap-8 lg:flex-row lg:items-stretch">
              <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div className="flex flex-col gap-3">
                  <h1 className="text-display-hero text-ink">{meta.title}</h1>
                  <p className="text-[18px] leading-7 text-ink-secondary">
                    {meta.summary}
                  </p>
                </div>

                {/* Vertical Stacked Metadata Strip */}
                <div className="flex w-full flex-col border border-hairline bg-surface">
                  {[
                    { label: 'ROLE', value: meta.role },
                    { label: 'TIMELINE', value: meta.period },
                    { label: 'STACK', value: meta.stack },
                    { label: 'DISCIPLINE', value: meta.discipline },
                  ].map((spec, idx) => (
                    <div
                      key={spec.label}
                      className={`flex flex-col gap-1.5 px-6 py-3 ${
                        idx < 3 ? 'border-b border-hairline' : ''
                      }`}
                    >
                      <span className="text-mono-label text-ink-muted">
                        {spec.label}
                      </span>
                      <span className="text-[13px] leading-5 text-ink">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive 3D Hero Stage */}
              <div className="relative h-[360px] w-full shrink-0 overflow-hidden border border-hairline bg-[#050507] sm:h-[420px] lg:h-auto lg:min-h-[420px] lg:w-[48%] lg:max-w-[570px] lg:self-stretch">
                <MetallicStageClient
                  sculpture={meta.sculpture}
                  modelUrl={meta.modelUrl}
                  interactiveOrbit
                  cameraZ={4.3}
                  className="h-full w-full"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h1 className="text-display-hero text-ink">{meta.title}</h1>
                <p className="max-w-[780px] text-[18px] leading-7 text-ink-secondary">
                  {meta.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 border border-hairline bg-surface sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'ROLE', value: meta.role },
                  { label: 'TIMELINE', value: meta.period },
                  { label: 'STACK', value: meta.stack },
                  { label: 'DISCIPLINE', value: meta.discipline },
                ].map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`flex flex-col gap-1.5 px-6 py-4 ${
                      idx < 3
                        ? 'border-b border-hairline lg:border-b-0 lg:border-r'
                        : ''
                    }`}
                  >
                    <span className="text-mono-label text-ink-muted">
                      {spec.label}
                    </span>
                    <span className="text-[13px] leading-5 text-ink">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Two-Column Editorial Body + Sticky TOC */}
      <section>
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-12 px-6 pb-18 sm:px-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:px-32">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <StickyToc headings={headings} />
            </div>
          </aside>

          <div className="min-w-0 max-w-[860px]">
            <MdxRenderer source={content} />
          </div>
        </div>
      </section>

      {/* Prev / Next Case Study Navigation */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-12 sm:px-12 lg:px-32">
          <div className="grid grid-cols-1 border border-hairline sm:grid-cols-2">
            {prevWork && (
              <Link
                href={`/work/${prevWork.slug}`}
                className="flex flex-col gap-1.5 border-b border-hairline bg-surface px-7 py-6 transition-colors hover:bg-elevated sm:border-b-0 sm:border-r"
              >
                <span className="text-mono-label text-ink-muted">
                  ← PREVIOUS PROJECT
                </span>
                <span className="text-display-card text-ink">
                  {prevWork.title}
                </span>
              </Link>
            )}
            {nextWork && (
              <Link
                href={`/work/${nextWork.slug}`}
                className="flex flex-col items-start gap-1.5 bg-canvas px-7 py-6 transition-colors hover:bg-surface sm:items-end"
              >
                <span className="text-mono-label text-ink-muted">
                  NEXT CASE STUDY →
                </span>
                <span className="text-display-card text-ink">
                  {nextWork.title}
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </article>
  )
}
