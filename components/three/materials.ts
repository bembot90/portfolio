import * as THREE from 'three'

/**
 * Generates a procedural micro-perforated grille bump & roughness texture
 * matching the dark machined hardware aesthetic of the portfolio reference.
 */
export function createPerforatedTexture(repeat = 8): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#e5e5e5'
  ctx.fillRect(0, 0, size, size)

  const cols = 12
  const step = size / cols
  const radius = step * 0.28

  ctx.fillStyle = '#18181b'
  for (let y = 0; y < cols; y++) {
    for (let x = 0; x < cols; x++) {
      const offsetX = y % 2 === 0 ? 0 : step * 0.5
      ctx.beginPath()
      ctx.arc(
        (x * step + offsetX + step * 0.5) % size,
        y * step + step * 0.5,
        radius,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = 4
  return tex
}

/**
 * Generates a precision knurled diamond-hatch bump texture for hardware rings.
 */
export function createKnurledTexture(repeatX = 14, repeatY = 3): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#999999'
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 5
  const spacing = 16
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + size, size)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(i + size, 0)
    ctx.lineTo(i, size)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 4
  return tex
}
