'use client'

import dynamic from 'next/dynamic'
import type { AvatarMorphStageProps } from './avatar-morph-stage'

const AvatarMorphStageInner = dynamic(
  () => import('./avatar-morph-stage').then((m) => m.AvatarMorphStage),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-transparent" />,
  },
)

export function AvatarMorphStageClient({
  className = 'h-[320px] w-[320px]',
  ...rest
}: AvatarMorphStageProps) {
  return (
    <div className={`shrink-0 ${className}`}>
      <AvatarMorphStageInner {...rest} className="h-full w-full" />
    </div>
  )
}
