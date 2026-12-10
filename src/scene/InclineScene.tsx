import { Environment, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { ComponentRef } from 'react'
import { MathUtils, PerspectiveCamera, Plane, Raycaster, Vector3 } from 'three'
import type { Camera } from 'three'
import { Apparatus, handleZ, hingeX, hingeY } from './Apparatus'
import type { SceneForces, SceneHiddenQuantities } from './Apparatus'
import { Laboratory } from './Laboratory'
import { WorkshopLights } from './WorkshopLights'
import { workshopEnvironment } from './materials'
import './scene.css'

export type InclineSceneProps = {
  angleDeg: number
  distanceM: number
  showForces: boolean
  forces: SceneForces
  onAngleChange: (angle: number) => void
  cameraReset: number
  hidden?: SceneHiddenQuantities
}

const cameraStart: [number, number, number] = [2.68, 4.95, 9.00]
const cameraTarget: [number, number, number] = [0, 1.63, 0.03]

type CaptureTarget = {
  setPointerCapture: (pointerId: number) => void
  releasePointerCapture: (pointerId: number) => void
  hasPointerCapture: (pointerId: number) => boolean
}

function Workshop({ angleDeg, distanceM, showForces, forces, onAngleChange, cameraReset, hidden }: InclineSceneProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const drag = useRef<{ pointerId: number; originAngle: number; originRayAngle: number; camera: Camera } | null>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const dragPlane = useMemo(() => new Plane(new Vector3(0, 0, 1), -handleZ), [])
  const dragPoint = useMemo(() => new Vector3(), [])
  const raycaster = useMemo(() => new Raycaster(), [])

  useLayoutEffect(() => {
    const orbit = controls.current
    const damping = orbit?.enableDamping
    if (orbit) {
      // Consume any remaining motion before restoring the saved composition.
      orbit.enableDamping = false
      orbit.update()
    }
    camera.position.set(...cameraStart)
    if (orbit) {
      orbit.target.set(...cameraTarget)
      orbit.update()
      orbit.enableDamping = damping ?? true
    } else {
      camera.lookAt(...cameraTarget)
    }
    invalidate()
  }, [camera, cameraReset, invalidate])

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const aspect = size.width / Math.max(size.height, 1)
    // In a tall viewport the ramp is constrained by the available width.
    const compactFit = MathUtils.clamp(aspect / 1.5, 0.22, 1)
    const steepFit = 1 - 0.015 * Math.max(0, angleDeg - 33)
    camera.zoom = compactFit * steepFit
    camera.updateProjectionMatrix()
    invalidate()
  }, [angleDeg, camera, invalidate, size.height, size.width])

  const pointerAngle = useCallback((event: ThreeEvent<PointerEvent>, view: Camera) => {
    raycaster.setFromCamera(event.pointer, view)
    const point = raycaster.ray.intersectPlane(dragPlane, dragPoint)
    return point ? MathUtils.radToDeg(Math.atan2(point.y - hingeY, point.x - hingeX)) : null
  }, [dragPlane, dragPoint, raycaster])

  const startDrag = useCallback((event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0 || drag.current) return
    const view = camera.clone()
    const originRayAngle = pointerAngle(event, view)
    if (originRayAngle === null) return
    event.stopPropagation()
    drag.current = { pointerId: event.pointerId, originAngle: angleDeg, originRayAngle, camera: view }
    const target = event.target as unknown as CaptureTarget
    target.setPointerCapture(event.pointerId)
    if (controls.current) controls.current.enabled = false
    gl.domElement.style.cursor = 'grabbing'
  }, [angleDeg, camera, gl, pointerAngle])

  const moveDrag = useCallback((event: ThreeEvent<PointerEvent>) => {
    const session = drag.current
    if (!session || session.pointerId !== event.pointerId) return
    const currentRayAngle = pointerAngle(event, session.camera)
    if (currentRayAngle === null) return
    event.stopPropagation()
    const nextAngle = MathUtils.clamp(session.originAngle + (currentRayAngle - session.originRayAngle) * 1.35, 0, 55)
    onAngleChange(Math.round(nextAngle * 10) / 10)
  }, [onAngleChange, pointerAngle])

  const restoreOrbit = useCallback((pointerId: number) => {
    if (drag.current?.pointerId !== pointerId) return
    drag.current = null
    if (controls.current) controls.current.enabled = true
    gl.domElement.style.cursor = ''
  }, [gl])

  useEffect(() => {
    if (!hidden?.angleDeg) return
    const pointerId = drag.current?.pointerId
    if (pointerId !== undefined) restoreOrbit(pointerId)
    gl.domElement.style.cursor = ''
  }, [gl, hidden?.angleDeg, restoreOrbit])

  const endDrag = useCallback((event: ThreeEvent<PointerEvent>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return
    event.stopPropagation()
    restoreOrbit(event.pointerId)
    const target = event.target as unknown as CaptureTarget
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId)
  }, [restoreOrbit])

  useEffect(() => {
    const canvas = gl.domElement
    const handleLostPointer = (event: PointerEvent) => restoreOrbit(event.pointerId)
    canvas.addEventListener('lostpointercapture', handleLostPointer)
    canvas.addEventListener('pointercancel', handleLostPointer)
    window.addEventListener('pointerup', handleLostPointer)
    return () => {
      canvas.removeEventListener('lostpointercapture', handleLostPointer)
      canvas.removeEventListener('pointercancel', handleLostPointer)
      window.removeEventListener('pointerup', handleLostPointer)
    }
  }, [gl, restoreOrbit])

  const actions = useMemo(() => ({
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onPointerOver: () => { if (!drag.current) gl.domElement.style.cursor = 'ns-resize' },
    onPointerOut: () => { if (!drag.current) gl.domElement.style.cursor = '' },
  }), [endDrag, gl, moveDrag, startDrag])

  return (
    <>
      <color attach="background" args={['#171c21']} />
      <fog attach="fog" args={['#252926', 11.6, 21]} />
      <Environment files={workshopEnvironment} environmentIntensity={0.89} environmentRotation={[0, 0.64, 0]} />
      <WorkshopLights />
      <Laboratory />
      <Apparatus angleDeg={angleDeg} distanceM={distanceM} showForces={showForces} forces={forces} actions={actions} hidden={hidden} />
      <OrbitControls
        ref={controls} makeDefault enablePan={false} enableDamping dampingFactor={0.12}
        minDistance={5.7} maxDistance={15} minPolarAngle={0.38} maxPolarAngle={1.45}
        minAzimuthAngle={-Math.PI * 0.27} maxAzimuthAngle={Math.PI * 0.35}
        rotateSpeed={0.48} zoomSpeed={0.61} target={cameraTarget}
      />
    </>
  )
}

function SceneFallback() {
  return <div className="scene-fallback" role="status">Die 3D-Ansicht benötigt WebGL 2.</div>
}

export default function InclineScene(props: InclineSceneProps) {
  return (
    <div className="incline-scene" aria-label="Interaktive 3D-Ansicht der schiefen Ebene">
      <Canvas
        shadows="soft" frameloop="demand" dpr={[1, 1.6]}
        camera={{ position: cameraStart, fov: 32, near: 0.08, far: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        fallback={<SceneFallback />}
      >
        <Suspense fallback={null}>
          <Workshop {...props} />
        </Suspense>
      </Canvas>
    </div>
  )
}
