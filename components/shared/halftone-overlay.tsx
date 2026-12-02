'use client'

import { useEffect, useRef, useState } from 'react'

const SIZE = 200
const CELL = 4
const ANGLE = Math.PI / 4

interface Dot {
  x: number
  y: number
  distFromCenter: number // 0..1 normalized radial distance from center
  baseR: number
}

interface HalftoneOverlayProps {
  src: string
  revealed: boolean
}

/**
 * Renders a Retina-sharp 45° circular Swiss halftone screen of `src`.
 * When `revealed` becomes true, the halftone dots smoothly shrink away radially
 * to unveil whatever sits underneath (e.g. a live Three.js 3D sculpture).
 */
export function HalftoneOverlay({ src, revealed }: HalftoneOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  const stateRef = useRef({
    dots: [] as Dot[],
    target: 0, // 0 = halftone visible, 1 = fully revealed
    progress: 0,
    rafId: 0,
    reducedMotion: false,
    render: null as (() => void) | null,
    startLoop: null as (() => void) | null,
  })

  useEffect(() => {
    const state = stateRef.current
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    state.reducedMotion = media.matches
    const onMediaChange = (e: MediaQueryListEvent) => {
      state.reducedMotion = e.matches
    }
    media.addEventListener('change', onMediaChange)

    const canvas = canvasRef.current
    if (!canvas) return () => media.removeEventListener('change', onMediaChange)
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => media.removeEventListener('change', onMediaChange)

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(SIZE * dpr)
    canvas.height = Math.round(SIZE * dpr)

    const renderFrame = () => {
      const dots = state.dots
      if (dots.length === 0) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, SIZE, SIZE)

      const p = state.progress
      if (p >= 0.998) return

      // 1. Dark matte backdrop matching card stage (#050507)
      ctx.fillStyle = '#050507'
      ctx.fillRect(0, 0, SIZE, SIZE)

      // 2. Smooth radial punch-out from center as reveal progresses
      if (p > 0.002) {
        const outerR = p * 1.35 * (SIZE * 0.72)
        const innerR = Math.max(0, outerR - SIZE * 0.36)
        ctx.globalCompositeOperation = 'destination-out'
        const grad = ctx.createRadialGradient(
          SIZE / 2,
          SIZE / 2,
          innerR,
          SIZE / 2,
          SIZE / 2,
          Math.max(0.01, outerR),
        )
        grad.addColorStop(0, 'rgba(0,0,0,1)')
        grad.addColorStop(0.65, 'rgba(0,0,0,0.88)')
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, SIZE, SIZE)
      }

      // 3. Draw 45° circular Swiss halftone dots; each dot shrinks away as the reveal front passes
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#F4F4F5'
      ctx.beginPath()

      const front = p * 1.45
      const band = 0.45

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        let shrink = 0
        if (p > 0.002) {
          const t = (front - dot.distFromCenter) / band
          if (t >= 1) {
            shrink = 1
          } else if (t > 0) {
            shrink = t * t * (3 - 2 * t)
          }
        }

        const r = dot.baseR * (1 - shrink)
        if (r < 0.2) continue

        ctx.moveTo(dot.x + r, dot.y)
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2)
      }

      ctx.fill()
    }

    const tick = () => {
      state.rafId = 0
      const speed = state.target > state.progress ? 0.16 : 0.14
      state.progress += (state.target - state.progress) * speed

      if (Math.abs(state.target - state.progress) < 0.003) {
        state.progress = state.target
        renderFrame()
        return
      }

      renderFrame()
      state.rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (state.reducedMotion) return
      if (!state.rafId && state.dots.length > 0) {
        state.rafId = window.requestAnimationFrame(tick)
      }
    }

    state.render = renderFrame
    state.startLoop = startLoop

    // Sample square center crop of `src` and precompute 45° halftone dot grid
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => {
      const sampleCanvas = document.createElement('canvas')
      sampleCanvas.width = SIZE
      sampleCanvas.height = SIZE
      const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true })
      if (!sctx) return

      const cropSize = Math.min(img.naturalWidth, img.naturalHeight)
      const sx = (img.naturalWidth - cropSize) / 2
      const sy = (img.naturalHeight - cropSize) / 2
      sctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, SIZE, SIZE)

      const srcData = sctx.getImageData(0, 0, SIZE, SIZE).data

      const cosA = Math.cos(ANGLE)
      const sinA = Math.sin(ANGLE)
      const half = SIZE / 2
      const maxCenterDist = Math.hypot(half, half)
      const extent = Math.ceil((SIZE * Math.SQRT2) / 2 / CELL) + 1
      const maxR = CELL * 0.52
      const dots: Dot[] = []

      for (let gy = -extent; gy <= extent; gy++) {
        for (let gx = -extent; gx <= extent; gx++) {
          const u = gx * CELL
          const v = gy * CELL
          const x = half + u * cosA - v * sinA
          const y = half + u * sinA + v * cosA

          if (x < -CELL || x > SIZE + CELL || y < -CELL || y > SIZE + CELL) {
            continue
          }

          const ix = Math.min(SIZE - 1, Math.max(0, Math.round(x)))
          const iy = Math.min(SIZE - 1, Math.max(0, Math.round(y)))
          let sum = 0
          let count = 0
          for (let oy = -1; oy <= 1; oy++) {
            const sy2 = iy + oy
            if (sy2 < 0 || sy2 >= SIZE) continue
            for (let ox = -1; ox <= 1; ox++) {
              const sx2 = ix + ox
              if (sx2 < 0 || sx2 >= SIZE) continue
              const p = (sy2 * SIZE + sx2) << 2
              sum +=
                0.2126 * srcData[p] +
                0.7152 * srcData[p + 1] +
                0.0722 * srcData[p + 2]
              count++
            }
          }

          const luma = sum / (count * 255)
          const tuned = Math.min(1, Math.max(0, (luma - 0.5) * 1.18 + 0.5))
          const baseR = Math.sqrt(tuned) * maxR
          if (baseR < 0.22) continue

          dots.push({
            x,
            y,
            distFromCenter: Math.hypot(x - half, y - half) / maxCenterDist,
            baseR,
          })
        }
      }

      state.dots = dots
      renderFrame()
      setReady(true)
      if (state.target !== state.progress) {
        startLoop()
      }
    }
    img.src = src

    return () => {
      if (state.rafId) window.cancelAnimationFrame(state.rafId)
      media.removeEventListener('change', onMediaChange)
    }
  }, [src])

  useEffect(() => {
    const state = stateRef.current
    state.target = revealed ? 1 : 0
    state.startLoop?.()
  }, [revealed])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-cover transition-opacity duration-200 ${
        ready ? 'bg-transparent' : 'bg-[#050507]'
      } ${revealed ? 'motion-reduce:opacity-0' : ''}`}
    />
  )
}
