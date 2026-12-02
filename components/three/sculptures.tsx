'use client'

import React, { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { createKnurledTexture, createPerforatedTexture } from './materials'

export type SculptureKind = 'tinytown' | 'gmail' | 'nest' | 'keep'

export type SculptureMaterialProps = {
  metalness?: number
  roughness?: number
  envMapIntensity?: number
}

/**
 * Tinytown: Machined dark chrome map-pin fused into a micro-perforated obsidian speech bubble.
 */
export function TinytownSculpture({
  metalness = 0.96,
  roughness = 0.12,
  envMapIntensity = 2.8,
}: SculptureMaterialProps) {
  const perfTex = useMemo(() => createPerforatedTexture(5), [])

  const { pinGeo, bubbleGeo } = useMemo(() => {
    const pin = new THREE.Shape()
    pin.moveTo(0, -1.05)
    pin.bezierCurveTo(0.85, -0.35, 0.92, 0.35, 0.92, 0.65)
    pin.absarc(0, 0.65, 0.92, 0, Math.PI, false)
    pin.bezierCurveTo(-0.92, 0.35, -0.85, -0.35, 0, -1.05)

    const hole = new THREE.Path()
    hole.absarc(0, 0.65, 0.38, 0, Math.PI * 2, true)
    pin.holes.push(hole)

    const pGeo = new THREE.ExtrudeGeometry(pin, {
      depth: 0.44,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.1,
      bevelThickness: 0.1,
    })
    pGeo.center()

    const bubble = new THREE.Shape()
    const w = 1.18
    const h = 0.78
    const r = 0.38
    bubble.moveTo(-w + r, -h)
    bubble.lineTo(0.32, -h)
    bubble.lineTo(0.95, -h - 0.32)
    bubble.lineTo(0.72, -h + 0.05)
    bubble.quadraticCurveTo(w, -h + 0.08, w, -h + r)
    bubble.lineTo(w, h - r)
    bubble.quadraticCurveTo(w, h, w - r, h)
    bubble.lineTo(-w + r, h)
    bubble.quadraticCurveTo(-w, h, -w, h - r)
    bubble.lineTo(-w, -h + r)
    bubble.quadraticCurveTo(-w, -h, -w + r, -h)

    const bGeo = new THREE.ExtrudeGeometry(bubble, {
      depth: 0.38,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.1,
      bevelThickness: 0.1,
    })
    bGeo.center()

    return { pinGeo: pGeo, bubbleGeo: bGeo }
  }, [])

  return (
    <group rotation={[0.16, -0.4, -0.06]} scale={0.96}>
      {/* Perforated dark titanium speech bubble base */}
      <mesh geometry={bubbleGeo} position={[0.08, -0.28, -0.26]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#32323a"
          metalness={Math.max(0.75, metalness - 0.1)}
          roughness={Math.min(0.55, roughness + 0.2)}
          envMapIntensity={envMapIntensity * 0.85}
          bumpMap={perfTex ?? undefined}
          bumpScale={0.04}
          clearcoat={0.8}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* High-polish obsidian chrome map pin */}
      <mesh geometry={pinGeo} position={[-0.14, 0.36, 0.22]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#5c5c66"
          metalness={metalness}
          roughness={roughness}
          envMapIntensity={envMapIntensity}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
    </group>
  )
}

/**
 * Gmail: Sculpted architectural folded geometric envelope prism with micro-perforated side facets.
 */
export function GmailSculpture({
  metalness = 0.96,
  roughness = 0.12,
  envMapIntensity = 2.8,
}: SculptureMaterialProps) {
  const perfTex = useMemo(() => createPerforatedTexture(6), [])

  const { bodyGeo, topFlapGeo, leftFacetGeo, rightFacetGeo } = useMemo(() => {
    const rect = new THREE.Shape()
    const w = 1.48
    const h = 0.96
    const r = 0.14
    rect.moveTo(-w + r, -h)
    rect.lineTo(w - r, -h)
    rect.quadraticCurveTo(w, -h, w, -h + r)
    rect.lineTo(w, h - r)
    rect.quadraticCurveTo(w, h, w - r, h)
    rect.lineTo(-w + r, h)
    rect.quadraticCurveTo(-w, h, -w, h - r)
    rect.lineTo(-w, -h + r)
    rect.quadraticCurveTo(-w, -h, -w + r, -h)

    const bGeo = new THREE.ExtrudeGeometry(rect, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    })
    bGeo.center()

    const flap = new THREE.Shape()
    flap.moveTo(-1.38, 0.88)
    flap.lineTo(1.38, 0.88)
    flap.lineTo(0, -0.14)
    flap.closePath()
    const fGeo = new THREE.ExtrudeGeometry(flap, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    })

    const leftTri = new THREE.Shape()
    leftTri.moveTo(-1.38, 0.78)
    leftTri.lineTo(-0.18, -0.05)
    leftTri.lineTo(-1.38, -0.86)
    leftTri.closePath()
    const lGeo = new THREE.ExtrudeGeometry(leftTri, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    })

    const rightTri = new THREE.Shape()
    rightTri.moveTo(1.38, 0.78)
    rightTri.lineTo(1.38, -0.86)
    rightTri.lineTo(0.18, -0.05)
    rightTri.closePath()
    const rGeo = new THREE.ExtrudeGeometry(rightTri, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    })

    return {
      bodyGeo: bGeo,
      topFlapGeo: fGeo,
      leftFacetGeo: lGeo,
      rightFacetGeo: rGeo,
    }
  }, [])

  return (
    <group rotation={[0.24, -0.36, 0.14]} scale={0.93}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#565660"
          metalness={metalness}
          roughness={roughness}
          envMapIntensity={envMapIntensity}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
      <mesh geometry={topFlapGeo} position={[0, 0, 0.19]} castShadow>
        <meshPhysicalMaterial
          color="#686874"
          metalness={metalness}
          roughness={Math.max(0.05, roughness - 0.04)}
          envMapIntensity={envMapIntensity * 1.1}
          clearcoat={1}
          clearcoatRoughness={0.03}
        />
      </mesh>
      <mesh geometry={leftFacetGeo} position={[0, 0, 0.16]}>
        <meshPhysicalMaterial
          color="#303038"
          metalness={Math.max(0.75, metalness - 0.12)}
          roughness={Math.min(0.55, roughness + 0.22)}
          envMapIntensity={envMapIntensity * 0.8}
          bumpMap={perfTex ?? undefined}
          bumpScale={0.035}
        />
      </mesh>
      <mesh geometry={rightFacetGeo} position={[0, 0, 0.16]}>
        <meshPhysicalMaterial
          color="#303038"
          metalness={Math.max(0.75, metalness - 0.12)}
          roughness={Math.min(0.55, roughness + 0.22)}
          envMapIntensity={envMapIntensity * 0.8}
          bumpMap={perfTex ?? undefined}
          bumpScale={0.035}
        />
      </mesh>
    </group>
  )
}

/**
 * Nest: Precision knurled titanium thermostat dial with chamfered bezel and smoked obsidian lens.
 */
export function NestSculpture({
  metalness = 0.96,
  roughness = 0.12,
  envMapIntensity = 2.8,
}: SculptureMaterialProps) {
  const knurlTex = useMemo(() => createKnurledTexture(18, 4), [])

  return (
    <group rotation={[0.32, -0.46, 0.08]} scale={0.98}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.28, 1.28, 0.74, 72, 1, false]} />
        <meshPhysicalMaterial
          color="#4c4c56"
          metalness={metalness}
          roughness={Math.min(0.4, roughness + 0.1)}
          envMapIntensity={envMapIntensity}
          bumpMap={knurlTex ?? undefined}
          bumpScale={0.045}
          clearcoat={0.75}
        />
      </mesh>

      <mesh position={[0, 0, 0.35]} castShadow>
        <torusGeometry args={[1.08, 0.21, 36, 72]} />
        <meshPhysicalMaterial
          color="#70707c"
          metalness={metalness}
          roughness={Math.max(0.04, roughness - 0.05)}
          envMapIntensity={envMapIntensity * 1.15}
          clearcoat={1}
          clearcoatRoughness={0.03}
        />
      </mesh>

      <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.16, 64]} />
        <meshStandardMaterial color="#09090d" metalness={0.6} roughness={0.45} />
      </mesh>

      <mesh position={[0, 0, 0.25]} scale={[1, 1, 0.38]}>
        <sphereGeometry args={[0.9, 48, 32]} />
        <meshPhysicalMaterial
          color="#101016"
          metalness={0.35}
          roughness={0.03}
          envMapIntensity={envMapIntensity * 1.25}
          clearcoat={1}
          clearcoatRoughness={0.015}
          reflectivity={1}
        />
      </mesh>
    </group>
  )
}

/**
 * Google Keep: Faceted dark obsidian geometric lightbulb resting on a machined threaded metallic base.
 */
export function KeepSculpture({
  metalness = 0.96,
  roughness = 0.12,
  envMapIntensity = 2.8,
}: SculptureMaterialProps) {
  return (
    <group rotation={[0.16, -0.35, -0.26]} scale={0.95}>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.94, 1]} />
        <meshPhysicalMaterial
          color="#5a5a66"
          metalness={metalness}
          roughness={roughness}
          envMapIntensity={envMapIntensity * 1.1}
          flatShading
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>

      <mesh position={[0, -0.28, 0]} castShadow>
        <cylinderGeometry args={[0.64, 0.42, 0.5, 10]} />
        <meshPhysicalMaterial
          color="#464650"
          metalness={metalness}
          roughness={roughness + 0.04}
          envMapIntensity={envMapIntensity}
          flatShading
          clearcoat={0.9}
        />
      </mesh>

      {[-0.6, -0.78, -0.96, -1.14].map((y, idx) => (
        <mesh
          key={y}
          position={[0, y, 0]}
          rotation={[Math.PI / 2 + 0.06, 0, 0]}
          castShadow
        >
          <torusGeometry args={[0.37 - idx * 0.02, 0.075, 18, 36]} />
          <meshPhysicalMaterial
            color="#686874"
            metalness={metalness}
            roughness={Math.max(0.06, roughness - 0.03)}
            envMapIntensity={envMapIntensity * 1.1}
            clearcoat={1}
          />
        </mesh>
      ))}

      <mesh position={[0, -1.28, 0]}>
        <sphereGeometry args={[0.2, 20, 16]} />
        <meshPhysicalMaterial
          color="#3a3a44"
          metalness={metalness}
          roughness={roughness + 0.06}
          envMapIntensity={envMapIntensity}
        />
      </mesh>
    </group>
  )
}

/**
 * Drop-in GLB sculpture loader — lets you export custom Cinema4D/Blender models
 * into /public/models/<slug>.glb and inherit the exact same PBR studio rig.
 */
export function GlbSculpture({
  url,
  metalness = 0.96,
  roughness = 0.12,
  envMapIntensity = 2.8,
}: SculptureMaterialProps & { url: string }) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => {
    const copy = scene.clone(true)
    const box = new THREE.Box3().setFromObject(copy)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const scale = 2.4 / maxDim
    copy.scale.setScalar(scale)
    copy.position.sub(center.multiplyScalar(scale))

    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: '#5a5a66',
          metalness,
          roughness,
          envMapIntensity,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
        })
      }
    })
    return copy
  }, [scene, metalness, roughness, envMapIntensity])

  return <primitive object={cloned} />
}
