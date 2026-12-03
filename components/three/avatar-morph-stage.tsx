'use client'

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

type PointerState = {
  x: number
  y: number
  hovered: boolean
  origin: THREE.Vector3
  hasSurfaceHit: boolean
}

/**
 * Keeps an orthographic isometric camera properly aimed at the origin and
 * scaled cleanly regardless of container pixel dimensions.
 */
function IsometricCameraRig({ viewSize }: { viewSize: number }) {
  const get = useThree((s) => s.get)
  const size = useThree((s) => s.size)

  useEffect(() => {
    const { camera } = get()
    camera.position.set(4.2, 3.0, 4.2)
    camera.lookAt(0, 0, 0)
    if ((camera as THREE.OrthographicCamera).isOrthographicCamera) {
      const ortho = camera as THREE.OrthographicCamera
      ortho.zoom = Math.min(size.width, size.height) / viewSize
      ortho.updateProjectionMatrix()
    }
  }, [get, size.width, size.height, viewSize])

  return null
}

function ClayMorphMesh({
  modelUrl,
  pointerRef,
  morphRef,
  alwaysColorRef,
  externalHoveredRef,
  interactiveOrbit,
  modelPosition,
  baseRotationX,
  baseRotationY,
}: {
  modelUrl: string
  pointerRef: React.MutableRefObject<PointerState>
  morphRef: React.MutableRefObject<number>
  alwaysColorRef: React.MutableRefObject<boolean>
  externalHoveredRef: React.MutableRefObject<boolean>
  interactiveOrbit: boolean
  modelPosition: [number, number, number]
  baseRotationX: number
  baseRotationY: number
}) {
  const { scene } = useGLTF(modelUrl)
  const groupRef = useRef<THREE.Group>(null)
  const morphUniformRef = useRef<{ value: number }>({ value: 0 })
  const originUniformRef = useRef<{ value: THREE.Vector3 }>({
    value: new THREE.Vector3(0.4, 0.2, 0.6),
  })
  const tmpLocalRef = useRef(new THREE.Vector3())

  const { clonedScene, materials } = useMemo(() => {
    const clone = scene.clone(true)
    const mats: THREE.MeshStandardMaterial[] = []

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const origMats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material]

        const patchedMats = origMats.map((m) => {
          const std =
            m instanceof THREE.MeshStandardMaterial
              ? m.clone()
              : new THREE.MeshStandardMaterial({ color: '#d4d4d8' })

          std.roughness = 0.92
          std.metalness = 0.0
          std.envMapIntensity = 0.35

          std.onBeforeCompile = (shader) => {
            shader.uniforms.uMorph = morphUniformRef.current
            shader.uniforms.uOrigin = originUniformRef.current

            shader.vertexShader =
              'varying vec3 vLocalPos;\n' +
              shader.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                vLocalPos = transformed;`,
              )

            shader.fragmentShader =
              'uniform float uMorph;\nuniform vec3 uOrigin;\nvarying vec3 vLocalPos;\n' +
              shader.fragmentShader

            // Radial 3D wavefront expanding from the cursor point (uOrigin):
            // untextured matte clay (0) -> full color textured sculpt (1)
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              `#include <map_fragment>
              float mDist = distance( vLocalPos, uOrigin );
              float mBand = 0.44;
              float mMaxReach = 2.85;
              float mWaveFront = uMorph * ( mMaxReach + mBand ) - mBand * 0.5;
              float localReveal = 1.0 - smoothstep( mWaveFront - mBand * 0.5, mWaveFront + mBand * 0.5, mDist );
              localReveal *= smoothstep( 0.0, 0.04, uMorph );
              localReveal = max( localReveal, smoothstep( 0.96, 1.0, uMorph ) );
              vec3 clayColor = vec3( 0.42, 0.42, 0.435 );
              diffuseColor.rgb = mix( clayColor, diffuseColor.rgb, localReveal );`,
            )

            // Transition roughness right along the exact same 3D wavefront
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <roughnessmap_fragment>',
              `#include <roughnessmap_fragment>
              roughnessFactor = mix( 0.92, 0.54, localReveal );`,
            )
          }

          std.customProgramCacheKey = () => 'clay-radial-morph-v4'
          std.needsUpdate = true
          mats.push(std)
          return std
        })

        mesh.material = Array.isArray(mesh.material)
          ? patchedMats
          : patchedMats[0]

        if (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0) {
          mesh.morphTargetInfluences[0] = 0
        }
      }
    })

    clone.userData.morphMaterials = mats
    return { clonedScene: clone, materials: mats }
  }, [scene])

  useEffect(() => {
    morphUniformRef.current.value = morphRef.current
  }, [morphRef])

  useEffect(() => {
    return () => {
      for (const mat of materials) {
        mat.dispose()
      }
    }
  }, [materials])

  const handleSurfacePointer = (e: ThreeEvent<PointerEvent>) => {
    const g = groupRef.current
    if (!g) return
    const localPt = tmpLocalRef.current.copy(e.point)
    g.worldToLocal(localPt)
    pointerRef.current.origin.copy(localPt)
    pointerRef.current.hasSurfaceHit = true
    if (morphRef.current < 0.08) {
      originUniformRef.current.value.copy(localPt)
    }
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const isActive =
      alwaysColorRef.current ||
      pointerRef.current.hovered ||
      externalHoveredRef.current
    const targetMorph = isActive ? 1 : 0
    const morphSpeed = targetMorph > morphRef.current ? 3.4 : 3.0
    morphRef.current = THREE.MathUtils.lerp(
      morphRef.current,
      targetMorph,
      Math.min(1, dt * morphSpeed),
    )

    const m = morphRef.current
    morphUniformRef.current.value = m

    // Snap origin on fresh entry from clay so the wave starts right at the cursor; smoothly track after
    if (pointerRef.current.hovered || externalHoveredRef.current) {
      if (m < 0.08) {
        originUniformRef.current.value.copy(pointerRef.current.origin)
      } else {
        originUniformRef.current.value.lerp(
          pointerRef.current.origin,
          Math.min(1, dt * 10),
        )
      }
    }

    const g = groupRef.current
    const mats = g?.children[0]?.userData.morphMaterials as
      | THREE.MeshStandardMaterial[]
      | undefined
    if (mats) {
      for (const mat of mats) {
        mat.metalness = THREE.MathUtils.lerp(0.0, 0.08, m)
        mat.envMapIntensity = THREE.MathUtils.lerp(0.35, 1.25, m)
      }
    }

    // Completely still at rest; gentle cursor-following tilt on hover (skipped when OrbitControls owns rotation)
    if (g && !interactiveOrbit) {
      const rotSpeed = Math.min(1, dt * 6.0)
      const targetRotY =
        baseRotationY +
        (pointerRef.current.hovered
          ? pointerRef.current.x * 0.44
          : externalHoveredRef.current
            ? -0.14
            : 0)
      const targetRotX =
        baseRotationX +
        (pointerRef.current.hovered
          ? pointerRef.current.y * 0.22
          : externalHoveredRef.current
            ? -0.05
            : 0)
      const targetPosY =
        pointerRef.current.hovered || externalHoveredRef.current
          ? modelPosition[1] + 0.03
          : modelPosition[1]

      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, rotSpeed)
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, rotSpeed)
      g.position.y = THREE.MathUtils.lerp(g.position.y, targetPosY, rotSpeed)
    }
  })

  return (
    <group
      ref={groupRef}
      position={modelPosition}
      rotation={[baseRotationX, baseRotationY, 0]}
    >
      <primitive
        object={clonedScene}
        onPointerOver={handleSurfacePointer}
        onPointerMove={handleSurfacePointer}
      />
    </group>
  )
}

/**
 * Right-side key lighting: stark monochrome gallery clay lighting at rest (morph = 0),
 * crossfading into rich multi-color studio lighting on hover (morph = 1).
 */
function DynamicStudioLights({
  morphRef,
  rimColors,
}: {
  morphRef: React.MutableRefObject<number>
  rimColors: [string, string]
}) {
  const monoKeyRef = useRef<THREE.DirectionalLight>(null)
  const monoRimRef = useRef<THREE.DirectionalLight>(null)
  const colorKeyRef = useRef<THREE.DirectionalLight>(null)
  const leftRimRef = useRef<THREE.SpotLight>(null)
  const rightRimRef = useRef<THREE.SpotLight>(null)
  const topFillRef = useRef<THREE.PointLight>(null)
  const ambientRef = useRef<THREE.AmbientLight>(null)

  useFrame(() => {
    const m = morphRef.current
    const inv = 1 - m

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(0.24, 0.48, m)
    }
    if (monoKeyRef.current) {
      monoKeyRef.current.intensity = 2.8 * inv
    }
    if (monoRimRef.current) {
      monoRimRef.current.intensity = 1.2 * inv
    }
    if (colorKeyRef.current) {
      colorKeyRef.current.intensity = 3.0 * m
    }
    if (leftRimRef.current) {
      leftRimRef.current.intensity = 26 * m
    }
    if (rightRimRef.current) {
      rightRimRef.current.intensity = 24 * m
    }
    if (topFillRef.current) {
      topFillRef.current.intensity = 5.5 * m
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.24} color="#ffffff" />

      {/* Stark monochrome gallery lights — key light on the right (+X) */}
      <directionalLight
        ref={monoKeyRef}
        position={[3.2, 2.8, 3.2]}
        intensity={2.8}
        color="#ffffff"
      />
      <directionalLight
        ref={monoRimRef}
        position={[-3.2, 1.6, -2.2]}
        intensity={1.2}
        color="#e4e4e7"
      />

      {/* Rich colored studio lighting (blooms on hover) — warm key on the right (+X) */}
      <directionalLight
        ref={colorKeyRef}
        position={[3.2, 2.8, 3.6]}
        intensity={0}
        color="#fff1e0"
      />
      <spotLight
        ref={leftRimRef}
        position={[-3.4, 1.4, -1.6]}
        angle={0.75}
        penumbra={0.85}
        intensity={0}
        distance={12}
        color={rimColors[0]}
      />
      <spotLight
        ref={rightRimRef}
        position={[3.4, 0.8, -1.4]}
        angle={0.75}
        penumbra={0.85}
        intensity={0}
        distance={12}
        color={rimColors[1]}
      />
      <pointLight
        ref={topFillRef}
        position={[0.6, 3.2, 1.4]}
        intensity={0}
        distance={9}
        color="#fde68a"
      />

      {/* Crisp studio softbox reflections skewed to the right (+X) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#ffffff"
          position={[3.5, 3, 2.5]}
          rotation={[Math.PI / 4, -Math.PI / 3, 0]}
          scale={[5, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#e4e4e7"
          position={[-4, 1.2, -1]}
          rotation={[0, Math.PI / 1.8, 0]}
          scale={[4, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#f4f4f5"
          position={[0, 4.5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 3, 1]}
        />
      </Environment>
    </>
  )
}

export type AvatarMorphStageProps = {
  modelUrl?: string
  className?: string
  cameraZ?: number
  isometric?: boolean
  viewSize?: number
  baseRotationX?: number
  baseRotationY?: number
  externalHovered?: boolean
  interactiveOrbit?: boolean
  alwaysColor?: boolean
  rimColors?: [string, string]
  modelPosition?: [number, number, number]
  ariaLabel?: string
}

export function AvatarMorphStage({
  modelUrl = '/models/avatar.glb',
  className = 'h-[320px] w-[320px]',
  cameraZ = 4.2,
  isometric = false,
  viewSize = 2.9,
  baseRotationX = 0,
  baseRotationY = 0,
  externalHovered = false,
  interactiveOrbit = false,
  alwaysColor = false,
  rimColors = ['#38bdf8', '#fb7185'],
  modelPosition = [0, -0.04, 0],
  ariaLabel = 'Interactive 3D sculpture',
}: AvatarMorphStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<PointerState>({
    x: 0,
    y: 0,
    hovered: false,
    origin: new THREE.Vector3(0.5, 0.1, 0.55),
    hasSurfaceHit: false,
  })
  const initialNoHover =
    alwaysColor ||
    (typeof window !== 'undefined' &&
      window.matchMedia('(hover: none), (pointer: coarse)').matches)
  const alwaysColorRef = useRef(initialNoHover)
  const externalHoveredRef = useRef(externalHovered)
  const morphRef = useRef(initialNoHover ? 1 : 0)
  const [inView, setInView] = useState(true)
  const [webglReady, setWebglReady] = useState(true)

  useEffect(() => {
    const wasHovered = externalHoveredRef.current
    externalHoveredRef.current = externalHovered
    // When triggered from the text half of a card, start the reveal wave from the right edge nearest the text
    if (externalHovered && !wasHovered && !pointerRef.current.hovered) {
      pointerRef.current.origin.set(0.85, 0.15, 0.65)
    }
  }, [externalHovered])

  useEffect(() => {
    if (alwaysColor) {
      alwaysColorRef.current = true
      morphRef.current = 1
      return
    }
    const media = window.matchMedia('(hover: none), (pointer: coarse)')
    const sync = (matches: boolean) => {
      alwaysColorRef.current = matches
      if (matches) morphRef.current = 1
    }
    sync(media.matches)
    const onChange = (e: MediaQueryListEvent) => sync(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [alwaysColor])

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

  const updateFallbackOrigin = (x: number, y: number) => {
    if (!pointerRef.current.hasSurfaceHit) {
      pointerRef.current.origin.set(x * 0.7, -y * 0.9, 0.55)
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1
    pointerRef.current.x = x
    pointerRef.current.y = y
    pointerRef.current.hovered = true
    updateFallbackOrigin(x, y)
  }

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1
    pointerRef.current.x = x
    pointerRef.current.y = y
    pointerRef.current.hasSurfaceHit = false
    pointerRef.current.origin.set(x * 0.7, -y * 0.9, 0.55)
    pointerRef.current.hovered = true
  }

  const handlePointerLeave = () => {
    pointerRef.current.hovered = false
    pointerRef.current.hasSurfaceHit = false
    pointerRef.current.x = 0
    pointerRef.current.y = 0
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`relative shrink-0 overflow-hidden bg-transparent ${className}`}
      aria-label={ariaLabel}
    >
      {webglReady ? (
        <Canvas
          dpr={[1, 2]}
          frameloop={inView ? 'always' : 'demand'}
          orthographic={isometric}
          camera={
            isometric
              ? { position: [4.2, 3.0, 4.2], zoom: 68, near: 0.1, far: 50 }
              : { position: [0, 0.06, cameraZ], fov: 34 }
          }
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            gl.domElement.addEventListener('webglcontextlost', (ev) => {
              ev.preventDefault()
              setWebglReady(false)
            })
          }}
        >
          {isometric && <IsometricCameraRig viewSize={viewSize} />}
          <DynamicStudioLights morphRef={morphRef} rimColors={rimColors} />
          <Suspense fallback={null}>
            <ClayMorphMesh
              modelUrl={modelUrl}
              pointerRef={pointerRef}
              morphRef={morphRef}
              alwaysColorRef={alwaysColorRef}
              externalHoveredRef={externalHoveredRef}
              interactiveOrbit={interactiveOrbit}
              modelPosition={modelPosition}
              baseRotationX={baseRotationX}
              baseRotationY={baseRotationY}
            />
          </Suspense>
          {interactiveOrbit && (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              dampingFactor={0.07}
              rotateSpeed={0.8}
            />
          )}
        </Canvas>
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-transparent" />
      )}
    </div>
  )
}

useGLTF.preload('/models/avatar.glb')
useGLTF.preload('/models/tinytown.glb')
useGLTF.preload('/models/gmail.glb')
useGLTF.preload('/models/nest.glb')
useGLTF.preload('/models/keep.glb')
