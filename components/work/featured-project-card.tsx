'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { WorkMeta } from '@/lib/content'
import { MetallicStageClient } from '@/components/three/metallic-stage-client'
import { AvatarMorphStageClient } from '@/components/three/avatar-morph-stage-client'
import { HalftoneOverlay } from '@/components/shared/halftone-overlay'
import { WORK_MODEL_CONFIG } from '@/lib/work-models'

export function FeaturedProjectCard({ project }: { project: WorkMeta }) {
  const [hovered, setHovered] = useState(false)
  const hasClayModel = Boolean(project.modelUrl)
  const modelConfig = WORK_MODEL_CONFIG[project.slug]

  return (
    <Link
      href={`/work/${project.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group flex flex-col overflow-hidden border border-hairline bg-surface transition-colors hover:border-hairline-hover sm:h-[202px] sm:flex-row"
    >
      <div
        className={`relative h-[200px] w-full shrink-0 overflow-hidden border-b border-hairline sm:h-[200px] sm:w-[200px] sm:border-b-0 sm:border-r ${
          hasClayModel ? 'bg-canvas' : 'bg-[#050507]'
        }`}
      >
        {project.modelUrl ? (
          <AvatarMorphStageClient
            modelUrl={project.modelUrl}
            isometric
            viewSize={modelConfig?.viewSize ?? 2.9}
            baseRotationX={modelConfig?.baseRotationX ?? 0}
            baseRotationY={modelConfig?.baseRotationY ?? 0}
            externalHovered={hovered}
            modelPosition={[0, 0, 0]}
            rimColors={modelConfig?.rimColors ?? ['#38bdf8', '#fb7185']}
            ariaLabel={`Interactive 3D sculpture for ${project.title}`}
            className="h-[200px] w-full sm:w-[200px]"
          />
        ) : project.sculpture ? (
          <>
            <MetallicStageClient
              sculpture={project.sculpture}
              className="h-[200px] w-full sm:w-[200px]"
            />
            {project.cardImage && (
              <HalftoneOverlay src={project.cardImage} revealed={hovered} />
            )}
          </>
        ) : project.coverImage ? (
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-[200px] w-full object-cover sm:w-[200px]"
          />
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 px-6 py-5">
        <h3 className="text-display-card truncate text-ink transition-opacity group-hover:opacity-85">
          {project.title}
        </h3>

        <span className="truncate text-mono-label text-ink-muted">
          {project.period} · {project.role}
        </span>

        <p className="line-clamp-3 text-[15px] leading-6 text-ink-secondary">
          {project.summary}
        </p>
      </div>
    </Link>
  )
}
