'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const SIZE = 320 // Logical CSS coordinate space (square)
const CELL = 4 // Halftone dot spacing in logical CSS px
const ANGLE = Math.PI / 4 // Classic 45° Swiss print screen angle

interface Dot {
  x: number // 0..SIZE
  y: number // 0..SIZE
  nx: number // 0..1 normalized x
  ny: number // 0..1 normalized y
  baseR: number // base dot radius in CSS px
}

interface DitherPortraitProps {
  src: string
  alt: string
  className?: string
}

export function DitherPortrait({
  src,
  alt,
  className = '',
}: DitherPortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  const stateRef = useRef({
    dots: [] as Dot[],
    targetX: 0.5,
    targetY: 0.5,
    currX: 0.5,
    currY: 0.5,
    hoverTarget: 0,
    hoverStrength: 0,
    rippleX: 0.5,
    rippleY: 0.5,
    rippleProgress: -1,
    rafId: 0,
    reducedMotion: false,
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

      // 1. Solid dark matte ground for the halftone print
      ctx.fillStyle = '#09090B'
      ctx.fillRect(0, 0, SIZE, SIZE)

      const hs = state.hoverStrength
      const cx = state.currX
      const cy = state.currY
      const hasHover = hs > 0.002
      const innerR = 0.22 * hs
      const outerR = 0.5 * hs
      const invSpan = outerR > innerR ? 1 / (outerR - innerR) : 0

      const rp = state.rippleProgress
      const hasRipple = rp >= 0 && rp <= 1
      const rippleR = rp * 1.45
      const rippleBand = 0.2
      const rippleFade = hasRipple ? Math.sin(rp * Math.PI) : 0
      const rx = state.rippleX
      const ry = state.rippleY

      // 2. Punch out soft aperture(s) from the dark ground to unveil the Retina photo underneath
      if (hasHover) {
        ctx.globalCompositeOperation = 'destination-out'
        const grad = ctx.createRadialGradient(
          cx * SIZE,
          cy * SIZE,
          innerR * SIZE * 0.85,
          cx * SIZE,
          cy * SIZE,
          outerR * SIZE,
        )
        grad.addColorStop(0, 'rgba(0,0,0,1)')
        grad.addColorStop(0.55, 'rgba(0,0,0,0.85)')
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, SIZE, SIZE)
      }

      if (hasRipple && rippleFade > 0.01) {
        ctx.globalCompositeOperation = 'destination-out'
        const rInner = Math.max(0, (rippleR - rippleBand) * SIZE)
        const rMid = Math.max(0.001, rippleR * SIZE)
        const rOuter = (rippleR + rippleBand) * SIZE
        const rGrad = ctx.createRadialGradient(
          rx * SIZE,
          ry * SIZE,
          rInner,
          rx * SIZE,
          ry * SIZE,
          rOuter,
        )
        const midStop = Math.min(
          0.99,
          Math.max(0.01, (rMid - rInner) / Math.max(1, rOuter - rInner)),
        )
        rGrad.addColorStop(0, 'rgba(0,0,0,0)')
        rGrad.addColorStop(midStop, `rgba(0,0,0,${(0.92 * rippleFade).toFixed(3)})`)
        rGrad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = rGrad
        ctx.fillRect(0, 0, SIZE, SIZE)
      }

      // 3. Draw crisp 45° circular Swiss halftone dots; dots shrink away smoothly across the reveal rim
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#F4F4F5'
      ctx.beginPath()

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        let reveal = 0

        if (hasHover) {
          const dist = Math.hypot(dot.nx - cx, dot.ny - cy)
          if (dist <= innerR) {
            reveal = 1
          } else if (dist < outerR) {
            const t = 1 - (dist - innerR) * invSpan
            reveal = t * t * (3 - 2 * t)
          }
        }

        if (hasRipple && reveal < 1) {
          const rdist = Math.hypot(dot.nx - rx, dot.ny - ry)
          const waveDelta = Math.abs(rdist - rippleR)
          if (waveDelta < rippleBand) {
            const w = (1 - waveDelta / rippleBand) * rippleFade
            if (w > reveal) reveal = w
          }
        }

        const r = dot.baseR * (1 - reveal)
        if (r < 0.22) continue

        ctx.moveTo(dot.x + r, dot.y)
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2)
      }

      ctx.fill()
    }

    const tick = () => {
      state.rafId = 0

      const speed = state.hoverTarget > state.hoverStrength ? 0.16 : 0.1
      state.hoverStrength += (state.hoverTarget - state.hoverStrength) * speed
      state.currX += (state.targetX - state.currX) * 0.2
      state.currY += (state.targetY - state.currY) * 0.2

      if (state.rippleProgress >= 0) {
        state.rippleProgress += 0.024
        if (state.rippleProgress > 1) {
          state.rippleProgress = -1
        }
      }

      renderFrame()

      const hoverMoving =
        Math.abs(state.hoverTarget - state.hoverStrength) > 0.002
      const cursorMoving =
        state.hoverStrength > 0.002 &&
        (Math.abs(state.targetX - state.currX) > 0.001 ||
          Math.abs(state.targetY - state.currY) > 0.001)
      const rippleActive = state.rippleProgress >= 0

      if (hoverMoving || cursorMoving || rippleActive) {
        state.rafId = window.requestAnimationFrame(tick)
      } else {
        state.hoverStrength = state.hoverTarget
        renderFrame()
      }
    }

    const startLoop = () => {
      if (!state.rafId && state.dots.length > 0) {
        state.rafId = window.requestAnimationFrame(tick)
      }
    }

    // Sample portrait matching CSS object-cover object-bottom and build 45° halftone dot table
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
      const sy = img.naturalHeight - cropSize
      sctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, SIZE, SIZE)

      const srcData = sctx.getImageData(0, 0, SIZE, SIZE).data

      const cosA = Math.cos(ANGLE)
      const sinA = Math.sin(ANGLE)
      const half = SIZE / 2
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

          // Average a tiny 3x3 neighborhood around (x, y) for clean anti-aliased halftone sampling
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
          // Gentle tonal contrast curve + perceptual area scaling (sqrt)
          const tuned = Math.min(1, Math.max(0, (luma - 0.5) * 1.15 + 0.52))
          const baseR = Math.sqrt(tuned) * maxR

          if (baseR < 0.25) continue

          dots.push({
            x,
            y,
            nx: x / SIZE,
            ny: y / SIZE,
            baseR,
          })
        }
      }

      state.dots = dots
      renderFrame()
      setReady(true)
    }
    img.src = src

    const el = containerRef.current
    if (!el) return () => media.removeEventListener('change', onMediaChange)

    const updatePointer = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      state.targetX = Math.min(
        1,
        Math.max(0, (e.clientX - rect.left) / rect.width),
      )
      state.targetY = Math.min(
        1,
        Math.max(0, (e.clientY - rect.top) / rect.height),
      )
    }

    const onEnter = (e: PointerEvent) => {
      if (state.reducedMotion) return
      updatePointer(e)
      if (state.hoverStrength < 0.02) {
        state.currX = state.targetX
        state.currY = state.targetY
      }
      state.hoverTarget = 1
      startLoop()
    }

    const onMove = (e: PointerEvent) => {
      if (state.reducedMotion) return
      updatePointer(e)
      state.hoverTarget = 1
      startLoop()
    }

    const onLeave = () => {
      if (state.reducedMotion) return
      state.hoverTarget = 0
      startLoop()
    }

    const onDown = (e: PointerEvent) => {
      if (state.reducedMotion) return
      updatePointer(e)
      state.rippleX = state.targetX
      state.rippleY = state.targetY
      state.rippleProgress = 0
      startLoop()
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)

    return () => {
      if (state.rafId) window.cancelAnimationFrame(state.rafId)
      media.removeEventListener('change', onMediaChange)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
    }
  }, [src])

  return (
    <div
      ref={containerRef}
      className={`group relative shrink-0 cursor-crosshair select-none overflow-hidden border border-hairline bg-surface transition-colors hover:border-hairline-hover ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="(min-width: 1024px) 320px, 260px"
        className="pointer-events-none object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200 motion-reduce:group-hover:opacity-0 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
