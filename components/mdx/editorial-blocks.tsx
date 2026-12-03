import React from 'react'
import { ImageLightbox } from './image-lightbox'

export function Callout({
  title = 'NOTE',
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <aside className="not-prose my-8 flex border border-hairline bg-surface">
      <div className="w-[3px] shrink-0 bg-hairline-strong" />
      <div className="flex flex-col gap-1.5 px-5 py-4">
        <span className="text-mono-label text-ink">{title}</span>
        <div className="text-[15px] leading-6 text-ink-prose">{children}</div>
      </div>
    </aside>
  )
}

export function ArchitectureDiagram({
  nodes,
}: {
  nodes: { label: string; value: string }[]
}) {
  return (
    <div className="not-prose my-8 flex flex-col items-stretch gap-3 border border-hairline bg-surface p-6 sm:flex-row sm:items-center">
      {nodes.map((node, idx) => (
        <React.Fragment key={node.label}>
          <div className="flex flex-1 flex-col gap-1 border border-hairline bg-canvas px-4 py-3.5">
            <span className="text-mono-label text-ink-muted">{node.label}</span>
            <span className="text-[13px] text-ink">{node.value}</span>
          </div>
          {idx < nodes.length - 1 && (
            <span className="text-center text-lg text-ink-muted">→</span>
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

export function TwoColumnImage({
  src,
  alt,
  title,
  description,
  side = 'left',
}: {
  src: string
  alt: string
  title: string
  description: string
  side?: 'left' | 'right'
}) {
  const isVideo = /\.(mp4|webm)$/i.test(src)

  return (
    <div
      className={`not-prose my-10 grid grid-cols-1 items-center gap-8 border border-hairline bg-surface p-6 md:grid-cols-2 ${
        side === 'right' ? 'md:[&>*:first-child]:order-2' : ''
      }`}
    >
      {isVideo ? (
        <div className="flex items-center justify-center border border-hairline bg-elevated px-6 py-8">
          <div className="w-full max-w-[260px] rounded-[36px] bg-[#161B24] p-[7px] shadow-[0_24px_48px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
            <div className="overflow-hidden rounded-[30px] bg-white">
              <video
                src={src}
                aria-label={alt}
                autoPlay
                loop
                muted
                playsInline
                className="block w-full object-cover"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden border border-hairline bg-elevated">
          <img src={src} alt={alt} className="w-full object-cover" />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <h3 className="text-display-sub text-ink">{title}</h3>
        <p className="text-[17px] leading-7 text-ink-prose">{description}</p>
      </div>
    </div>
  )
}

export function GalleryGrid({
  items,
}: {
  items: { src: string; alt: string; caption?: string }[]
}) {
  return (
    <div className="not-prose my-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.src} className="[&>figure]:my-0">
          <ImageLightbox src={item.src} alt={item.alt} caption={item.caption} />
        </div>
      ))}
    </div>
  )
}

export function YouTubeEmbed({
  src,
  title = 'Video preview',
  caption,
}: {
  src: string
  title?: string
  caption?: string
}) {
  return (
    <figure className="not-prose my-8">
      <div className="aspect-video w-full overflow-hidden border border-hairline bg-black">
        <iframe
          src={src}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-mono-label text-ink-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
