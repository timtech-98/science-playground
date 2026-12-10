import { Html, RoundedBox } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { memo, useEffect, useMemo, useState } from 'react'
import { DoubleSide, MathUtils, Quaternion, Shape, Vector2, Vector3 } from 'three'
import { TRAVEL_M } from '../physics/incline'
import type { InclineRun } from '../physics/incline'
import { paintedTexture, useBrushedSteel, useOak } from './materials'

export const hingeX = -2.68
export const hingeY = 0.32
export const handleZ = 0.885
const deckLength = 5.35
const blockStart = 3.70
const blockEnd = 0.63
const blockCenterY = 0.495
const up = new Vector3(0, 1, 0)
const metal = '#5c6266'

type Point = [number, number, number]

export type SceneForces = InclineRun['forces']
export type SceneHiddenQuantities = Partial<Record<keyof SceneForces | 'angleDeg' | 'distanceM', boolean>>

type DragActions = {
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void
  onPointerUp: (event: ThreeEvent<PointerEvent>) => void
  onPointerCancel: (event: ThreeEvent<PointerEvent>) => void
  onPointerOver: () => void
  onPointerOut: () => void
}

function localX(distanceM: number) {
  return MathUtils.lerp(blockStart, blockEnd, MathUtils.clamp(distanceM / TRAVEL_M, 0, 1))
}

function Bolt({ position, radius = 0.065 }: { position: Point; radius?: number }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[radius * 1.17, radius * 1.17, 0.022, 22]} />
        <meshStandardMaterial color="#31373a" roughness={0.37} metalness={0.81} />
      </mesh>
      <mesh position={[0, 0.019, 0]}>
        <cylinderGeometry args={[radius * 0.79, radius, 0.034, 18]} />
        <meshStandardMaterial color="#a4a4a0" roughness={0.37} metalness={0.86} />
      </mesh>
      <mesh position={[0, 0.0365, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 6]}>
        <circleGeometry args={[radius * 0.38, 6]} />
        <meshStandardMaterial color="#282b2d" roughness={0.61} metalness={0.24} />
      </mesh>
    </group>
  )
}

const Base = memo(function Base() {
  const plate = useMemo(() => paintedTexture(420, 80, (context) => {
    context.fillStyle = '#1e292e'
    context.fillRect(0, 0, 420, 80)
    context.strokeStyle = '#99afad'
    context.lineWidth = 2
    context.strokeRect(6, 7, 408, 65)
    context.fillStyle = '#c3d1ca'
    context.font = '600 29px monospace'
    context.fillText('INCLINE / SP–01', 21, 48)
  }), [])
  useEffect(() => () => plate.dispose(), [plate])

  return (
    <group>
      <RoundedBox castShadow receiveShadow args={[5.77, 0.135, 1.96]} position={[0.03, 0.133, 0]} radius={0.047} smoothness={4}>
        <meshStandardMaterial color="#2a2c2c" roughness={0.44} metalness={0.57} />
      </RoundedBox>
      <RoundedBox receiveShadow args={[5.48, 0.053, 1.78]} position={[0.02, 0.212, 0]} radius={0.019} smoothness={3}>
        <meshStandardMaterial color="#70716a" roughness={0.41} metalness={0.78} />
      </RoundedBox>
      {[-2.55, 2.6].flatMap((x) => [-0.73, 0.73].map((z) => (
        <mesh castShadow key={`${x}-${z}`} position={[x, 0.051, z]}>
          <cylinderGeometry args={[0.151, 0.175, 0.10, 24]} />
          <meshStandardMaterial color="#1b201e" roughness={0.82} />
        </mesh>
      )))}
      <mesh position={[1.46, 0.134, 0.981]}>
        <planeGeometry args={[0.55, 0.104]} />
        <meshStandardMaterial map={plate} roughness={0.67} />
      </mesh>
      <mesh castShadow receiveShadow position={[hingeX, hingeY - 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.138, 0.138, 1.73, 28]} />
        <meshStandardMaterial color="#353c3e" roughness={0.33} metalness={0.78} />
      </mesh>
      <Bolt position={[hingeX, hingeY, 1.04]} radius={0.107} />
    </group>
  )
})

const gaugeEdge = { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 30 }

const Gauge = memo(function Gauge({ angle, showReading }: { angle: number; showReading: boolean }) {
  const gauge = useMemo(() => {
    const shape = new Shape()
    const start = MathUtils.degToRad(-3)
    const end = MathUtils.degToRad(59)
    const outer = 1.90
    const inner = 1.27
    shape.moveTo(outer * Math.cos(start), outer * Math.sin(start))
    shape.absarc(0, 0, outer, start, end, false)
    shape.lineTo(inner * Math.cos(end), inner * Math.sin(end))
    shape.absarc(0, 0, inner, end, start, true)
    shape.closePath()
    return shape
  }, [])

  const scale = useMemo(() => paintedTexture(640, 640, (context) => {
    const gridScale = 640 / 2.15
    const xOffset = 28
    const yOffset = 590
    for (let degree = 0; degree <= 55; degree += 5) {
      const radians = MathUtils.degToRad(degree)
      const emphasized = degree % 15 === 0 || degree === 55
      const inner = emphasized ? 1.60 : 1.70
      context.strokeStyle = emphasized ? '#c9d3cd' : '#8c9a98'
      context.lineWidth = emphasized ? 3.5 : 2.3
      context.beginPath()
      context.moveTo(xOffset + inner * Math.cos(radians) * gridScale, yOffset - inner * Math.sin(radians) * gridScale)
      context.lineTo(xOffset + 1.824 * Math.cos(radians) * gridScale, yOffset - 1.824 * Math.sin(radians) * gridScale)
      context.stroke()
      if (emphasized) {
        context.fillStyle = '#d8dfd7'
        context.font = '500 31px monospace'
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(`${degree}°`, xOffset + 1.445 * Math.cos(radians) * gridScale, yOffset - 1.445 * Math.sin(radians) * gridScale)
      }
    }
  }), [])
  useEffect(() => () => scale.dispose(), [scale])

  return (
    <group position={[hingeX, hingeY, 0.994]}>
      <mesh castShadow receiveShadow>
        <extrudeGeometry args={[gauge, gaugeEdge]} />
        <meshStandardMaterial color="#33393b" roughness={0.45} metalness={0.7} />
      </mesh>
      <mesh visible={showReading} position={[1.075 - (28 / 640) * 2.15, (590 / 640) * 2.15 - 1.075, 0.043]}>
        <planeGeometry args={[2.15, 2.15]} />
        <meshBasicMaterial map={scale} transparent depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <group visible={showReading} rotation={[0, 0, angle]}>
        <RoundedBox castShadow receiveShadow args={[1.38, 0.049, 0.037]} position={[0.83, 0, 0.069]} radius={0.012} smoothness={3}>
          <meshStandardMaterial color="#6b858b" metalness={0.74} roughness={0.34} />
        </RoundedBox>
        <mesh position={[1.56, 0, 0.091]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.042, 0.135, 3]} />
          <meshBasicMaterial color="#a0dcf5" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
})

const Support = memo(function Support({ angle }: { angle: number }) {
  const start = useMemo(() => new Vector3(1.66, 0.235, 0), [])
  const end = useMemo(() => new Vector3(
    hingeX + 4.50 * Math.cos(angle) + 0.12 * Math.sin(angle),
    hingeY + 4.50 * Math.sin(angle) - 0.12 * Math.cos(angle),
    0,
  ), [angle])
  const direction = end.clone().sub(start)
  const length = direction.length()
  const rotation = new Quaternion().setFromUnitVectors(up, direction.normalize())
  const outerLength = Math.min(length * 0.67, 1.63)

  return (
    <>
      {[-0.61, 0.61].map((z) => (
        <group key={z} position={[start.x, start.y, z]}>
          <group quaternion={rotation}>
            <RoundedBox castShadow receiveShadow args={[0.196, outerLength, 0.214]} radius={0.025} smoothness={3} position={[0, outerLength / 2, 0]}>
              <meshStandardMaterial color="#525554" roughness={0.42} metalness={0.8} />
            </RoundedBox>
            <RoundedBox castShadow receiveShadow args={[0.139, length, 0.138]} radius={0.021} smoothness={3} position={[0, length / 2, 0]}>
              <meshStandardMaterial color="#8c908c" roughness={0.33} metalness={0.82} />
            </RoundedBox>
          </group>
          <Bolt position={[0, 0.032, 0.126]} radius={0.079} />
          <Bolt position={[end.x - start.x, end.y - start.y, 0.126]} radius={0.071} />
        </group>
      ))}
    </>
  )
})

const Deck = memo(function Deck({ showRuler }: { showRuler: boolean }) {
  const wood = useOak(0.63, 1.52)
  const normalScale = useMemo(() => new Vector2(0.62, 0.62), [])
  const ruler = useMemo(() => paintedTexture(1536, 72, (context) => {
    const length = deckLength - 0.24
    const lastMark = Math.round(TRAVEL_M * 10)
    for (let mark = 0; mark <= lastMark; mark += 1) {
      const x = (localX(mark / 10) - 0.12) * 1536 / length
      const major = mark % 6 === 0 || mark === lastMark
      context.fillStyle = major ? '#c9d9da' : '#8e9e9b'
      context.fillRect(x, 11, major ? 3 : 2, major ? 24 : 13)
      if (major) {
        context.textAlign = 'center'
        context.font = '500 23px monospace'
        context.fillText(`${(mark / 10).toFixed(1).replace('.', ',')}`, x, 60)
      }
    }
    context.fillStyle = '#a4bbbd'
    context.fillRect(57, 9, 1424, 2)
  }), [])
  useEffect(() => () => ruler.dispose(), [ruler])

  return (
    <group>
      <RoundedBox castShadow receiveShadow args={[deckLength, 0.225, 1.61]} radius={0.052} smoothness={4} position={[deckLength / 2, 0, 0]}>
        <meshPhysicalMaterial color="#97613c" roughness={0.49} clearcoat={0.21} clearcoatRoughness={0.44} />
      </RoundedBox>
      <mesh receiveShadow position={[deckLength / 2, 0.114, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[deckLength - 0.08, 1.53]} />
        <meshPhysicalMaterial {...wood} color="#e7bc86" roughness={0.5} normalScale={normalScale} clearcoat={0.31} clearcoatRoughness={0.34} />
      </mesh>
      {[-0.799, 0.799].map((z) => (
        <group key={z}>
          <RoundedBox castShadow receiveShadow args={[deckLength + 0.035, 0.135, 0.105]} radius={0.026} smoothness={4} position={[deckLength / 2, -0.018, z]}>
            <meshPhysicalMaterial color={metal} roughness={0.35} metalness={0.79} clearcoat={0.23} />
          </RoundedBox>
          <RoundedBox receiveShadow args={[deckLength - 0.025, 0.019, 0.043]} radius={0.009} smoothness={2} position={[deckLength / 2, 0.055, z]}>
            <meshStandardMaterial color="#a4a29a" roughness={0.30} metalness={0.83} />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox castShadow receiveShadow args={[deckLength - 0.21, 0.045, 0.195]} radius={0.014} smoothness={3} position={[deckLength / 2, 0.114, 0.709]}>
        <meshStandardMaterial color="#3e4949" roughness={0.39} metalness={0.72} />
      </RoundedBox>
      <mesh visible={showRuler} position={[deckLength / 2, 0.138, 0.709]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[deckLength - 0.24, 0.18]} />
        <meshBasicMaterial map={ruler} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {[0.17, 1.34, 2.65, 4.0, 5.15].map((x) => (
        <Bolt key={x} position={[x, -0.013, 0.846]} radius={0.029} />
      ))}
    </group>
  )
})

function TestBlock({ x }: { x: number }) {
  const brushed = useBrushedSteel()

  return (
    <group position={[x, blockCenterY, 0]}>
      <RoundedBox castShadow receiveShadow args={[0.915, 0.692, 0.882]} radius={0.061} smoothness={5}>
        <meshPhysicalMaterial map={brushed} color="#b6bcc2" metalness={0.83} roughness={0.32} clearcoat={0.29} clearcoatRoughness={0.23} anisotropy={0.29} />
      </RoundedBox>
      <RoundedBox castShadow receiveShadow args={[0.827, 0.048, 0.792]} radius={0.017} smoothness={3} position={[0, -0.351, 0]}>
        <meshStandardMaterial color="#373635" roughness={0.82} />
      </RoundedBox>
      <mesh position={[0, 0.347, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.125, 36]} />
        <meshStandardMaterial color="#747a7c" metalness={0.83} roughness={0.37} />
      </mesh>
      <mesh position={[0, 0.349, 0]} rotation={[-Math.PI / 2, 0, 0.42]}>
        <circleGeometry args={[0.053, 6]} />
        <meshStandardMaterial color="#424d52" metalness={0.76} roughness={0.45} />
      </mesh>
    </group>
  )
}

const AdjustmentHandle = memo(function AdjustmentHandle({ angleDeg, actions }: { angleDeg: number; actions?: DragActions }) {
  const [hover, setHover] = useState(false)
  const ringColor = actions ? '#76a9c2' : '#65767e'
  return (
    <group position={[deckLength - 0.23, 0.005, handleZ]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.153, 0.165, 0.134, 36]} />
          <meshStandardMaterial color="#353e43" roughness={0.36} metalness={0.79} />
        </mesh>
        <mesh position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.116, 0.146, 36]} />
          <meshBasicMaterial color={hover ? '#b2eaf9' : ringColor} side={DoubleSide} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.086, 0]}>
          <cylinderGeometry args={[0.052, 0.068, 0.033, 12]} />
          <meshStandardMaterial color="#a4adb2" roughness={0.35} metalness={0.76} />
        </mesh>
      </group>
      {actions && (
        <mesh {...actions} onPointerOver={(event) => { event.stopPropagation(); actions.onPointerOver(); setHover(true) }} onPointerOut={() => { actions.onPointerOut(); setHover(false) }}>
          <sphereGeometry args={[0.255, 16, 12]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      {actions && hover && (
        <Html position={[0.25, -0.17, 0.14]} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
          <span className="scene-angle-value">{angleDeg.toLocaleString('de-DE', { maximumFractionDigits: 1 })}°</span>
        </Html>
      )}
    </group>
  )
})

function Arrow({ direction, length, color, subscript, offset }: {
  direction: Vector3; length: number; color: string; subscript: string; offset: Point;
}) {
  if (length < 0.015) return null
  const head = Math.min(length * 0.40, 0.195)
  const shaft = length - head * 0.88
  const tip = direction.clone().multiplyScalar(length).add(new Vector3(...offset))
  const rotation = new Quaternion().setFromUnitVectors(up, direction)

  return (
    <>
      <group quaternion={rotation}>
        <mesh position={[0, shaft / 2, 0]} renderOrder={12}>
          <cylinderGeometry args={[0.023, 0.023, shaft, 13]} />
          <meshBasicMaterial color={color} toneMapped={false} depthTest={false} depthWrite={false} />
        </mesh>
        <mesh position={[0, length - head / 2, 0]} renderOrder={12}>
          <coneGeometry args={[head * 0.35, head, 16]} />
          <meshBasicMaterial color={color} toneMapped={false} depthTest={false} depthWrite={false} />
        </mesh>
      </group>
      <Html position={tip} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
        <span className="scene-force-label" style={{ color }}>F<sub>{subscript}</sub></span>
      </Html>
    </>
  )
}

function ForceVectors({ angle, x, forces, hidden }: { angle: number; x: number; forces: SceneForces; hidden?: SceneHiddenQuantities }) {
  if (hidden?.gravity && hidden.normal && hidden.parallel && hidden.friction) return null

  const scale = Math.min(0.139, 1.46 / forces.gravity)
  const position: Point = [
    hingeX + x * Math.cos(angle) - blockCenterY * Math.sin(angle),
    hingeY + x * Math.sin(angle) + blockCenterY * Math.cos(angle),
    0.485,
  ]

  return (
    <group position={position}>
      <mesh renderOrder={13}>
        <sphereGeometry args={[0.041, 14, 10]} />
        <meshBasicMaterial color="#f0f1e9" toneMapped={false} depthTest={false} depthWrite={false} />
      </mesh>
      {!hidden?.gravity && <Arrow direction={new Vector3(0, -1, 0)} length={forces.gravity * scale} color="#ae93ff" subscript="G" offset={[0.17, -0.055, 0]} />}
      {!hidden?.normal && <Arrow direction={new Vector3(-Math.sin(angle), Math.cos(angle), 0)} length={forces.normal * scale} color="#61ddf0" subscript="N" offset={[0.13, 0.105, 0]} />}
      {!hidden?.parallel && <Arrow direction={new Vector3(-Math.cos(angle), -Math.sin(angle), 0)} length={forces.parallel * scale} color="#ff797f" subscript="H" offset={[-0.14, 0.13, 0]} />}
      {!hidden?.friction && <Arrow direction={new Vector3(Math.cos(angle), Math.sin(angle), 0)} length={forces.friction * scale} color="#ffb366" subscript="R" offset={[0.20, 0.13, 0]} />}
    </group>
  )
}

export function Apparatus({ angleDeg, distanceM, showForces, forces, actions, hidden }: {
  angleDeg: number
  distanceM: number
  showForces: boolean
  forces: SceneForces
  actions: DragActions
  hidden?: SceneHiddenQuantities
}) {
  const angle = MathUtils.degToRad(angleDeg)
  const x = localX(distanceM)

  return (
    <group>
      <Base />
      <Support angle={angle} />
      <Gauge angle={angle} showReading={!hidden?.angleDeg} />
      <group position={[hingeX, hingeY, 0]} rotation={[0, 0, angle]}>
        <Deck showRuler={!hidden?.distanceM} />
        <TestBlock x={x} />
        <AdjustmentHandle key={hidden?.angleDeg ? 'locked' : 'adjustable'} angleDeg={angleDeg} actions={hidden?.angleDeg ? undefined : actions} />
      </group>
      {showForces && <ForceVectors angle={angle} x={x} forces={forces} hidden={hidden} />}
    </group>
  )
}
