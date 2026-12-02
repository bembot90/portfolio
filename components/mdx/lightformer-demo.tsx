'use client'

import { useState } from 'react'
import { MetallicStageClient } from '@/components/three/metallic-stage-client'
import type { SculptureKind } from '@/components/three/sculptures'

export function LightformerDemo({
  sculpture = 'gmail',
}: {
  sculpture?: SculptureKind
}) {
  const [metalness, setMetalness] = useState(0.96)
  const [roughness, setRoughness] = useState(0.12)
  const [rimIntensity, setRimIntensity] = useState(2.4)
  const [autoOrbit, setAutoOrbit] = useState(false)

  const handleReset = () => {
    setMetalness(0.96)
    setRoughness(0.12)
    setRimIntensity(2.4)
    setAutoOrbit(false)
  }

  return (
    <div className="not-prose my-8 border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3">
        <span className="text-mono-label text-ink">
          INTERACTIVE DEMO · PBR LIGHTFORMER RIG
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer text-mono-label text-ink-muted transition-colors hover:text-ink"
        >
          DRAG OBJECT · RESET ↺
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]">
        <div className="h-[300px] border-b border-hairline md:border-b-0 md:border-r">
          <MetallicStageClient
            sculpture={sculpture}
            interactiveOrbit
            autoOrbit={autoOrbit}
            metalness={metalness}
            roughness={roughness}
            rimIntensity={rimIntensity}
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-col justify-between gap-5 p-6">
          <div className="flex flex-col gap-5">
            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-mono-label text-ink-muted">METALNESS</span>
                <span className="text-mono-meta text-ink">
                  {metalness.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.02}
                value={metalness}
                onChange={(e) => setMetalness(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none bg-hairline accent-ink"
              />
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-mono-label text-ink-muted">ROUGHNESS</span>
                <span className="text-mono-meta text-ink">
                  {roughness.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.75}
                step={0.02}
                value={roughness}
                onChange={(e) => setRoughness(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none bg-hairline accent-ink"
              />
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-mono-label text-ink-muted">
                  RIM LIGHT INTENSITY
                </span>
                <span className="text-mono-meta text-ink">
                  {rimIntensity.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.5}
                step={0.1}
                value={rimIntensity}
                onChange={(e) => setRimIntensity(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none bg-hairline accent-ink"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAutoOrbit((v) => !v)}
              className={`cursor-pointer border border-hairline px-2.5 py-1.5 text-mono-label transition-colors ${
                autoOrbit
                  ? 'bg-inverse text-ink-inverse'
                  : 'bg-canvas text-ink-secondary hover:text-ink'
              }`}
            >
              {autoOrbit ? 'HOVER ORBIT ON' : 'HOVER ORBIT OFF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
