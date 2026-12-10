import { useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { MathUtils, Plane, Vector3 } from 'three'
import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { radiansToDegrees, sumForces } from '../../physics/mechanics'
import { paintedTexture } from '../../scene/materials'
import { amber, BasePlate, blue, green, LabelPlate, Rod, VectorArrow } from './Hardware'
import type { Point } from './Hardware'

const forceScale = 0.115
const handleHeight = 0.31
const workPlane = new Plane(new Vector3(0, 1, 0), -handleHeight)
const colors = { a: blue, b: amber }

type ForceSample = ReturnType<typeof sumForces>
type ForceName = 'a' | 'b'
type CaptureTarget = {
  setPointerCapture: (pointerId: number) => void
  hasPointerCapture: (pointerId: number) => boolean
  releasePointerCapture: (pointerId: number) => void
}

function ForceDial() {
  const dial = useMemo(() => paintedTexture(768, 768, (context) => {
    context.fillStyle = '#242e32'
    context.fillRect(0, 0, 768, 768)
    const middle = 384
    const scale = 768 / 4.74 * forceScale
    for (const force of [5, 10, 15, 20]) {
      context.beginPath()
      context.strokeStyle = force === 20 ? '#687982' : '#41535b'
      context.lineWidth = force === 20 ? 2 : 1.5
      context.arc(middle, middle, force * scale, 0, 2 * Math.PI)
      context.stroke()
      context.fillStyle = '#aebbc1'
      context.font = '19px sans-serif'
      context.fillText(`${force}`, middle + force * scale - 28, middle + 20)
    }
    context.strokeStyle = '#93a2a5'
    context.lineWidth = 2
    context.beginPath()
    context.moveTo(0, middle)
    context.lineTo(768, middle)
    context.moveTo(middle, 0)
    context.lineTo(middle, 768)
    context.stroke()
    for (let degree = 0; degree < 360; degree += 15) {
      const angle = degree * Math.PI / 180
      const inner = degree % 45 === 0 ? 351 : 362
      context.beginPath()
      context.moveTo(middle + inner * Math.cos(angle), middle + inner * Math.sin(angle))
      context.lineTo(middle + 373 * Math.cos(angle), middle + 373 * Math.sin(angle))
      context.stroke()
    }
    context.font = '600 22px sans-serif'
    context.fillStyle = '#dde9e8'
    context.fillText('x', 738, 370)
    context.fillText('y', 399, 30)
    context.fillText('N', 707, 421)
  }), [])
  useEffect(() => () => dial.dispose(), [dial])

  return (
    <mesh position={[0, 0.194, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[4.74, 4.74]} />
      <meshStandardMaterial map={dial} metalness={0.19} roughness={0.71} />
    </mesh>
  )
}

function ForceScene({ sample, setValue, preview, setDragging }: BenchSceneProps<ForceSample>) {
  const active = useRef<{ name: ForceName; pointerId: number; offsetX: number; offsetZ: number } | null>(null)
  const projected = useMemo(() => new Vector3(), [])
  const element = useThree((state) => state.gl.domElement)
  const origin: Point = [0, handleHeight, 0]
  const tips: Record<ForceName, Point> = {
    a: [sample.forceA.x * forceScale, handleHeight, -sample.forceA.y * forceScale],
    b: [sample.forceB.x * forceScale, handleHeight, -sample.forceB.y * forceScale],
  }
  const resultant: Point = [sample.x * forceScale, handleHeight + 0.075, -sample.y * forceScale]

  function start(event: ThreeEvent<PointerEvent>, name: ForceName) {
    if (event.button !== 0 || active.current || !event.ray.intersectPlane(workPlane, projected)) return
    event.stopPropagation()
    active.current = {
      name,
      pointerId: event.pointerId,
      offsetX: tips[name][0] - projected.x,
      offsetZ: tips[name][2] - projected.z,
    }
    setDragging(true)
    element.style.cursor = 'grabbing'
    const target = event.target as unknown as CaptureTarget
    target.setPointerCapture(event.pointerId)
  }

  function move(event: ThreeEvent<PointerEvent>) {
    const drag = active.current
    if (!drag || drag.pointerId !== event.pointerId || !event.ray.intersectPlane(workPlane, projected)) return
    event.stopPropagation()
    const x = projected.x + drag.offsetX
    const z = projected.z + drag.offsetZ
    const magnitude = Math.min(10, Math.hypot(x, z) / forceScale)
    const direction = radiansToDegrees(Math.atan2(-z, x))
    setValue(`${drag.name}Force`, Math.round(magnitude * 10) / 10)
    if (magnitude >= 0.1) setValue(`${drag.name}Angle`, MathUtils.clamp(Math.round(direction), -180, 180))
  }

  const restoreOrbit = useCallback((pointerId: number) => {
    if (active.current?.pointerId !== pointerId) return
    active.current = null
    element.style.cursor = ''
    setDragging(false)
  }, [element, setDragging])

  function end(event: ThreeEvent<PointerEvent>) {
    if (active.current?.pointerId !== event.pointerId) return
    event.stopPropagation()
    restoreOrbit(event.pointerId)
    const target = event.target as unknown as CaptureTarget
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId)
  }

  useEffect(() => {
    if (preview) return
    const finish = (event: PointerEvent) => restoreOrbit(event.pointerId)
    element.addEventListener('lostpointercapture', finish)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
    return () => {
      element.style.cursor = ''
      element.removeEventListener('lostpointercapture', finish)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
    }
  }, [element, preview, restoreOrbit])

  return (
    <group>
      <BasePlate width={5.15} depth={5.02} />
      <ForceDial />
      <mesh position={[0, 0.23, 0]} castShadow>
        <cylinderGeometry args={[0.129, 0.162, 0.08, 28]} />
        <meshStandardMaterial color="#bac7c8" metalness={0.82} roughness={0.34} />
      </mesh>
      {(['a', 'b'] as const).map((name) => (
        <group key={name}>
          <VectorArrow from={origin} to={tips[name]} color={colors[name]} />
          <mesh position={tips[name]}>
            <sphereGeometry args={[0.061, 18, 12]} />
            <meshStandardMaterial color={colors[name]} metalness={0.48} roughness={0.34} />
          </mesh>
          {!preview && <mesh
            position={tips[name]}
            onPointerDown={(event) => start(event, name)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onPointerOver={() => { if (!active.current) element.style.cursor = 'grab' }}
            onPointerOut={() => { if (!active.current) element.style.cursor = '' }}
          >
            <sphereGeometry args={[0.21, 12, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>}
        </group>
      ))}
      {!sample.balanced && <>
        <Rod from={[resultant[0], 0.245, 0]} to={[resultant[0], 0.245, resultant[2]]} radius={0.012} color={green} metalness={0.08} />
        <Rod from={[0, 0.245, resultant[2]]} to={[resultant[0], 0.245, resultant[2]]} radius={0.012} color={green} metalness={0.08} />
        <VectorArrow from={[0, resultant[1], 0]} to={resultant} color={green} />
      </>}
      <LabelPlate text="F₁" color={blue} position={[-1.89, 0.199, 2.09]} size={[0.42, 0.18]} flat />
      <LabelPlate text="F₂" color={amber} position={[-1.39, 0.199, 2.09]} size={[0.42, 0.18]} flat />
      <LabelPlate text="Σ F" color={green} position={[-0.89, 0.199, 2.09]} size={[0.42, 0.18]} flat />
    </group>
  )
}

export const forcesDefinition: BenchDefinition<ForceSample> = {
  parameters: [
    { key: 'aForce', label: 'Kraft 1 · Betrag', symbol: 'F₁', initial: 8, min: 0, max: 10, step: 0.1, unit: 'N' },
    { key: 'aAngle', label: 'Kraft 1 · Winkel', symbol: 'α₁', initial: 29, min: -180, max: 180, step: 1, unit: '°' },
    { key: 'bForce', label: 'Kraft 2 · Betrag', symbol: 'F₂', initial: 7, min: 0, max: 10, step: 0.1, unit: 'N' },
    { key: 'bAngle', label: 'Kraft 2 · Winkel', symbol: 'α₂', initial: -104, min: -180, max: 180, step: 1, unit: '°' },
  ],
  sample: (p) => sumForces(p.aForce, p.aAngle, p.bForce, p.bAngle),
  readings: (sample) => [
    { label: 'Resultierende', value: sample.magnitude, unit: 'N' },
    { label: 'Σ Fₓ', value: sample.x, unit: 'N' },
    { label: 'Σ Fᵧ', value: sample.y, unit: 'N' },
    { label: 'Richtung', value: sample.balanced ? 'Gleichgewicht' : sample.angleDeg, unit: sample.balanced ? undefined : '°', digits: 1 },
  ],
  Scene: ForceScene,
  notes: [
    'Ziehe die farbigen Pfeilspitzen auf dem Messfeld oder stelle Betrag und Winkel mit den Reglern ein. Die blaue und orange Kraft ergeben gemeinsam den grünen Pfeil.',
    'Die x-Achse ist die Nullrichtung. Fₓ = F · cos(α) und Fᵧ = F · sin(α). Addiere die Komponenten, um die Resultierende zu bestimmen.',
    'Gleichgewicht liegt vor, wenn sich die beiden Kraftvektoren aufheben. Gegenkräfte wirken dann mit gleichem Betrag in entgegengesetzte Richtungen.',
  ],
  camera: { position: [3.7, 6.8, 7.9], target: [0, 0.15, 0], fov: 35 },
}
