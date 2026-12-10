import { Environment, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useLayoutEffect, useRef } from 'react'
import type { ComponentRef, ReactNode } from 'react'
import { MathUtils, PerspectiveCamera } from 'three'
import { Laboratory } from './Laboratory'
import { WorkshopLights } from './WorkshopLights'
import { workshopEnvironment } from './materials'
import './scene.css'

type Point = [number, number, number]
const defaultPosition: Point = [3.2, 4.45, 9.4]
const defaultTarget: Point = [0, 1.15, 0]

function BenchCamera({ position, target, reset, preview, dragging }: {
  position: Point; target: Point; reset: number; preview: boolean; dragging: boolean
}) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const invalidate = useThree((state) => state.invalidate)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)

  useLayoutEffect(() => {
    const orbit = controls.current
    if (orbit) {
      orbit.enableDamping = false
      orbit.update()
    }
    camera.position.set(...position)
    camera.lookAt(...target)
    if (orbit) {
      orbit.target.set(...target)
      orbit.update()
      orbit.enableDamping = true
    }
    invalidate()
  }, [camera, position, target, reset, invalidate])

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const aspect = size.width / Math.max(1, size.height)
    camera.zoom = MathUtils.clamp(aspect / 1.52, 0.20, 1)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, invalidate])

  return preview ? null : (
    <OrbitControls ref={controls} makeDefault enabled={!dragging} target={target}
      enableDamping dampingFactor={0.12} enablePan={false} minDistance={3.7} maxDistance={16}
      minPolarAngle={0.29} maxPolarAngle={1.48} minAzimuthAngle={-1.0} maxAzimuthAngle={1.15} />
  )
}

interface BenchStageProps {
  children: ReactNode
  camera?: { position?: Point; target?: Point; fov?: number }
  reset?: number
  preview?: boolean
  dragging?: boolean
}

export function BenchStage({ children, camera, reset = 0, preview = false, dragging = false }: BenchStageProps) {
  const position = camera?.position ?? defaultPosition
  const target = camera?.target ?? defaultTarget

  return (
    <div className="bench-stage" aria-hidden={preview || undefined}>
      <Canvas shadows="soft" frameloop="demand" dpr={preview ? 1 : [1, 1.6]}
        camera={{ position, fov: camera?.fov ?? 34, near: 0.08, far: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: preview ? 'low-power' : 'high-performance' }}
        fallback={preview ? <span /> : <p className="scene-fallback">Die 3D-Ansicht benötigt WebGL 2.</p>}>
        <color attach="background" args={['#171c21']} />
        <fog attach="fog" args={['#252926', 11.6, 21]} />
        <Suspense fallback={null}>
          <Environment files={workshopEnvironment} environmentIntensity={0.89} environmentRotation={[0, 0.64, 0]} />
          <WorkshopLights preview={preview} />
          <Laboratory />
          {children}
        </Suspense>
        <BenchCamera position={position} target={target} reset={reset} preview={preview} dragging={dragging} />
      </Canvas>
    </div>
  )
}
