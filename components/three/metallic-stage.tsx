'use client'

import React, { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import {
  GlbSculpture,
  GmailSculpture,
  KeepSculpture,
  NestSculpture,
  SculptureKind,
  TinytownSculpture,
} from './sculptures'

type LightRig = {
  colors: [string, string, string, string]
}

const PROJECT_LIGHT_RIGS: Record<SculptureKind, LightRig> = {
  tinytown: {
    colors: ['#38BDF8', '#FB7185', '#FFFFFF', '#0284C7'],
  },
  gmail: {
    colors: ['#EF4444', '#3B82F6', '#FACC15', '#22C55E'],
  },
  nest: {
    colors: ['#FB923C', '#38BDF8', '#F4F4F5', '#EA580C'],
  },
  keep: {
    colors: ['#FDE047', '#F97316', '#C084FC', '#FEF9C3'],
  },
}

/**
 * Stays completely still by default; smoothly responds to pointer tilt and subtle lift
 * only while hovered (or orbits when interactiveOrbit + autoOrbit is explicitly enabled).
 */
function HoverRig({
  children,
  pointerRef,
  autoOrbit,
  interactiveOrbit,
}: {
  children: React.ReactNode
  pointerRef: React.MutableRefObject<{ x: number; y: number; hovered: boolean }>
  autoOrbit: boolean
  interactiveOrbit: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    const g = groupRef.current
    if (!g) return
    const speed = Math.min(1, delta * 5.5)

    if (!interactiveOrbit) {
      const targetY = pointerRef.current.hovered
        ? pointerRef.current.x * 0.6
        : 0
      const targetX = pointerRef.current.hovered
        ? -pointerRef.current.y * 0.42
        : 0
      const targetPosY = pointerRef.current.hovered ? 0.06 : 0

      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, speed)
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, speed)
      g.position.y = THREE.MathUtils.lerp(g.position.y, targetPosY, speed)
    } else if (autoOrbit && pointerRef.current.hovered) {
      g.rotation.y += delta * 0.35
    }
  })

  return <group ref={groupRef}>{children}</group>
}

export type MetallicStageProps = {
  sculpture: SculptureKind
  modelUrl?: string
  className?: string
  interactiveOrbit?: boolean
  autoOrbit?: boolean
  metalness?: number
  roughness?: number
  rimIntensity?: number
  cameraZ?: number
}

export function MetallicStage({
  sculpture,
  modelUrl,
  className = 'h-[200px] w-[200px]',
  interactiveOrbit = false,
  autoOrbit = false,
  metalness = 0.96,
  roughness = 0.12,
  rimIntensity = 2.4,
  cameraZ = 5.5,
}: MetallicStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ x: 0, y: 0, hovered: false })
  const [inView, setInView] = useState(true)
  const [webglReady, setWebglReady] = useState(true)

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const rig = PROJECT_LIGHT_RIGS[sculpture]
  const envIntensity = Math.max(1.2, rimIntensity * 1.15)

  const renderSculpture = () => {
    if (modelUrl) {
      return (
        <GlbSculpture
          url={modelUrl}
          metalness={metalness}
          roughness={roughness}
          envMapIntensity={envIntensity}
        />
      )
    }
    switch (sculpture) {
      case 'tinytown':
        return (
          <TinytownSculpture
            metalness={metalness}
            roughness={roughness}
            envMapIntensity={envIntensity}
          />
        )
      case 'gmail':
        return (
          <GmailSculpture
            metalness={metalness}
            roughness={roughness}
            envMapIntensity={envIntensity}
          />
        )
      case 'nest':
        return (
          <NestSculpture
            metalness={metalness}
            roughness={roughness}
            envMapIntensity={envIntensity}
          />
        )
      case 'keep':
        return (
          <KeepSculpture
            metalness={metalness}
            roughness={roughness}
            envMapIntensity={envIntensity}
          />
        )
    }
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      }}
      onPointerEnter={() => {
        pointerRef.current.hovered = true
      }}
      onPointerLeave={() => {
        pointerRef.current.hovered = false
        pointerRef.current.x = 0
        pointerRef.current.y = 0
      }}
      className={`relative overflow-hidden bg-[#050507] ${className}`}
    >
      {webglReady ? (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, cameraZ], fov: 36 }}
          frameloop={inView ? 'always' : 'never'}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.4,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', () =>
              setWebglReady(false),
            )
          }}
        >
          <color attach="background" args={['#050507']} />

          {/* High-contrast studio key + dual colored rim lights */}
          <ambientLight intensity={0.18} />
          <directionalLight position={[2.5, 4.5, 5]} intensity={2.2} color="#ffffff" />
          <directionalLight position={[-4, 1.5, 3]} intensity={rimIntensity * 1.4} color={rig.colors[0]} />
          <directionalLight position={[4, -1.5, 2.5]} intensity={rimIntensity * 1.3} color={rig.colors[1]} />
          <pointLight position={[0, 3.5, 2.5]} intensity={rimIntensity * 1.6} color={rig.colors[2]} />
          <pointLight position={[0, -3, 3]} intensity={rimIntensity * 1.2} color={rig.colors[3]} />

          {/* High-resolution procedural studio softbox reflections */}
          <Environment resolution={512} frames={1}>
            {/* Crisp white overhead key strip */}
            <Lightformer
              form="rect"
              intensity={4.5}
              color="#ffffff"
              scale={[8, 1.4, 1]}
              position={[0, 4.5, 3]}
              target={[0, 0, 0]}
            />
            {/* Strong left colored rim strip */}
            <Lightformer
              form="rect"
              intensity={rimIntensity * 3.4}
              color={rig.colors[0]}
              scale={[3.5, 7, 1]}
              position={[-4.2, 1.2, 2.4]}
              target={[0, 0, 0]}
            />
            {/* Strong right colored rim strip */}
            <Lightformer
              form="rect"
              intensity={rimIntensity * 3.2}
              color={rig.colors[1]}
              scale={[3.5, 7, 1]}
              position={[4.2, -0.8, 2.4]}
              target={[0, 0, 0]}
            />
            {/* Top-back halo ring for bright chamfer edges */}
            <Lightformer
              form="ring"
              intensity={rimIntensity * 2.4}
              color={rig.colors[2]}
              scale={[5.5, 5.5, 1]}
              position={[0, 2.2, -3.5]}
              target={[0, 0, 0]}
            />
            {/* Under-fill colored bounce strip */}
            <Lightformer
              form="rect"
              intensity={rimIntensity * 2.6}
              color={rig.colors[3]}
              scale={[7, 2.2, 1]}
              position={[0.5, -3.8, 2.2]}
              target={[0, 0, 0]}
            />
            {/* Subtle front-side specular catch strip */}
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#f4f4f5"
              scale={[1.2, 5, 1]}
              position={[-1.8, 1.5, 5]}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <HoverRig
              pointerRef={pointerRef}
              autoOrbit={autoOrbit}
              interactiveOrbit={interactiveOrbit}
            >
              {renderSculpture()}
            </HoverRig>
          </Suspense>

          {interactiveOrbit && (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              rotateSpeed={0.75}
              dampingFactor={0.08}
            />
          )}
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center text-mono-label text-ink-muted">
          3D STAGE UNAVAILABLE
        </div>
      )}
    </div>
  )
}
