'use client'

import dynamic from 'next/dynamic'
import type { MetallicStageProps } from './metallic-stage'

const DynamicMetallicStage = dynamic(
  () => import('./metallic-stage').then((m) => m.MetallicStage),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#050507] text-mono-label text-ink-muted">
        LOADING 3D…
      </div>
    ),
  },
)

export function MetallicStageClient(props: MetallicStageProps) {
  return <DynamicMetallicStage {...props} />
}
