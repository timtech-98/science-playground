import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { Quaternion, Vector3 } from 'three'
import { paintedTexture } from '../../scene/materials'

export type Point = [number, number, number]

const up = new Vector3(0, 1, 0)
export const brass = '#bc945a'
export const steel = '#adb7bc'
export const blue = '#78bee7'
export const amber = '#e5ad69'
export const green = '#98d8b1'

export function Bolt({ position, radius = 0.075 }: { position: Point; radius?: number }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, 0.03, 6]} />
        <meshStandardMaterial color="#778185" metalness={0.83} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.016, 0]}>
        <boxGeometry args={[radius, 0.003, 0.012]} />
        <meshStandardMaterial color="#282b2d" roughness={0.75} />
      </mesh>
    </group>
  )
}

export function BasePlate({ width, depth, center = [0, 0, 0] }: { width: number; depth: number; center?: Point }) {
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x * (width / 2 - 0.19), z * (depth / 2 - 0.18)]))

  return (
    <group position={center}>
      <RoundedBox args={[width, 0.16, depth]} position={[0, 0.11, 0]} radius={0.055} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#242b2f" metalness={0.55} roughness={0.43} />
      </RoundedBox>
      {corners.map(([x, z]) => (
        <group key={`${x}:${z}`}>
          <mesh position={[x, 0.026, z]} castShadow>
            <cylinderGeometry args={[0.13, 0.14, 0.05, 24]} />
            <meshStandardMaterial color="#191a1b" roughness={0.8} />
          </mesh>
          <Bolt position={[x, 0.20, z]} radius={0.063} />
        </group>
      ))}
    </group>
  )
}

export function Rod({ from, to, radius = 0.035, color = steel, metalness = 0.8 }: {
  from: Point; to: Point; radius?: number; color?: string; metalness?: number
}) {
  const start = new Vector3(...from)
  const end = new Vector3(...to)
  const direction = end.clone().sub(start)
  const length = direction.length()
  if (length < 0.001) return null

  return (
    <mesh position={start.lerp(end, 0.5)} quaternion={new Quaternion().setFromUnitVectors(up, direction.normalize())} castShadow>
      <cylinderGeometry args={[radius, radius, length, 14]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.38} />
    </mesh>
  )
}

export function VectorArrow({ from, to, color, thickness = 0.037 }: { from: Point; to: Point; color: string; thickness?: number }) {
  const origin = new Vector3(...from)
  const end = new Vector3(...to)
  const direction = end.clone().sub(origin)
  const length = direction.length()
  if (length < 0.035) return null
  const head = Math.min(length * 0.44, 0.24)
  const shaft = length - head * 0.92

  return (
    <group position={origin} quaternion={new Quaternion().setFromUnitVectors(up, direction.normalize())}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[thickness, thickness, shaft, 16]} />
        <meshStandardMaterial color={color} metalness={0.34} roughness={0.39} emissive={color} emissiveIntensity={0.13} />
      </mesh>
      <mesh position={[0, length - head / 2, 0]}>
        <coneGeometry args={[thickness * 2.45, head, 20]} />
        <meshStandardMaterial color={color} metalness={0.34} roughness={0.39} emissive={color} emissiveIntensity={0.13} />
      </mesh>
    </group>
  )
}

export function Stand({ x, z, height }: { x: number; z: number; height: number }) {
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[0.48, 0.12, 0.51]} radius={0.038} smoothness={3} position={[0, 0.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#424948" metalness={0.62} roughness={0.48} />
      </RoundedBox>
      <Rod from={[0, 0.29, 0]} to={[0, height, 0]} radius={0.068} />
      <mesh castShadow position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.104, 0.141, 0.24, 22]} />
        <meshStandardMaterial color="#485052" metalness={0.72} roughness={0.37} />
      </mesh>
    </group>
  )
}

export function LabelPlate({ text, position, size, flat = false, color = '#d6e6ef' }: {
  text: string; position: Point; size: [number, number]; flat?: boolean; color?: string
}) {
  const texture = useMemo(() => paintedTexture(384, 96, (context) => {
    context.fillStyle = '#182024'
    context.fillRect(0, 0, 384, 96)
    context.strokeStyle = '#818d8c'
    context.lineWidth = 3
    context.strokeRect(5, 5, 374, 86)
    context.fillStyle = color
    context.font = '600 40px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(text, 192, 49, 356)
  }), [color, text])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position} rotation={flat ? [-Math.PI / 2, 0, 0] : undefined}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}
