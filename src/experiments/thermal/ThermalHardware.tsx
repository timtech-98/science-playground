import { RoundedBox } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, Vector2, Vector3 } from 'three'
import { paintedTexture } from '../../scene/materials'

type Point = [number, number, number]

const displayTemperature = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function InstrumentBase({ width, depth }: { width: number; depth: number }) {
  return (
    <group>
      {[-1, 1].flatMap((side) => [-1, 1].map((end) => (
        <mesh key={`${side}-${end}`} position={[side * (width / 2 - 0.23), 0.036, end * (depth / 2 - 0.21)]} castShadow>
          <cylinderGeometry args={[0.095, 0.12, 0.072, 20]} />
          <meshStandardMaterial color="#222725" roughness={0.89} />
        </mesh>
      )))}
      <RoundedBox args={[width, 0.16, depth]} radius={0.055} smoothness={3} position={[0, 0.13, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#303637" roughness={0.43} metalness={0.72} />
      </RoundedBox>
      {[-1, 1].flatMap((side) => [-1, 1].map((end) => (
        <mesh key={`${side}-${end}`} position={[side * (width / 2 - 0.19), 0.215, end * (depth / 2 - 0.17)]}>
          <cylinderGeometry args={[0.036, 0.04, 0.02, 6]} />
          <meshStandardMaterial color="#aaa59a" roughness={0.34} metalness={0.82} />
        </mesh>
      )))}
    </group>
  )
}

export function GlassVessel({ radius, height }: { radius: number; height: number }) {
  const profile = useMemo(() => [
    new Vector2(0, 0.01),
    new Vector2(radius * 0.81, 0.01),
    new Vector2(radius * 0.92, 0.045),
    new Vector2(radius, 0.15),
    new Vector2(radius, height - 0.055),
    new Vector2(radius * 1.018, height - 0.022),
    new Vector2(radius * 0.996, height),
    new Vector2(radius * 0.952, height - 0.015),
    new Vector2(radius * 0.948, 0.15),
    new Vector2(radius * 0.875, 0.09),
    new Vector2(0, 0.078),
  ], [radius, height])

  return (
    <group>
      <mesh renderOrder={4}>
        <latheGeometry args={[profile, 64]} />
        <meshPhysicalMaterial color="#c2e5ed" roughness={0.11} metalness={0.17} clearcoat={1} transparent opacity={0.3} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, height - 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.989, 0.018, 10, 72]} />
        <meshPhysicalMaterial color="#bad5db" metalness={0.27} roughness={0.16} clearcoat={0.95} transparent opacity={0.83} />
      </mesh>
      <mesh position={[0, 0.058, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.875, 0.02, 10, 64]} />
        <meshPhysicalMaterial color="#9cb9bf" roughness={0.22} metalness={0.35} clearcoat={0.8} transparent opacity={0.65} />
      </mesh>
      <group rotation={[0, 0.26, 0]}>
        {Array.from({ length: 7 }, (_, index) => (
          <mesh key={index} position={[-0.075, height * (0.24 + index * 0.093), radius + 0.004]} renderOrder={5}>
            <planeGeometry args={[index % 2 === 0 ? 0.16 : 0.09, 0.011]} />
            <meshBasicMaterial color="#dae9e8" transparent opacity={0.62} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Liquid({ radius, height, color }: { radius: number; height: number; color: string }) {
  if (height < 0.008) return null
  return (
    <group>
      <mesh position={[0, 0.085 + height / 2, 0]} receiveShadow renderOrder={2}>
        <cylinderGeometry args={[radius, radius * 0.92, height, 56]} />
        <meshPhysicalMaterial color={color} roughness={0.2} metalness={0.19} clearcoat={0.94} clearcoatRoughness={0.13} transparent opacity={0.79} depthWrite={false} />
      </mesh>
      <mesh position={[0, height + 0.088, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.979, 0.009, 7, 64]} />
        <meshPhysicalMaterial color="#83c5db" roughness={0.17} metalness={0.27} clearcoat={0.8} />
      </mesh>
    </group>
  )
}

export function TemperatureDisplay({ label, temperatureC, position, color, rotation = 0 }: {
  label: string
  temperatureC: number
  position: Point
  color: string
  rotation?: number
}) {
  const value = displayTemperature.format(temperatureC)
  const texture = useMemo(() => paintedTexture(384, 152, () => {}), [])

  useLayoutEffect(() => {
    const context = (texture.image as HTMLCanvasElement).getContext('2d')
    if (!context) return
    const glass = context.createLinearGradient(0, 0, 384, 152)
    glass.addColorStop(0, '#182723')
    glass.addColorStop(1, '#0b1519')
    context.fillStyle = glass
    context.fillRect(0, 0, 384, 152)
    context.strokeStyle = '#627b73'
    context.lineWidth = 3
    context.strokeRect(2, 2, 380, 148)
    context.fillStyle = '#b8c9c2'
    context.font = '600 23px monospace'
    context.fillText(label.toUpperCase(), 23, 38)
    context.fillStyle = color
    context.font = '600 65px monospace'
    context.fillText(value, 20, 117)
    context.font = '600 26px monospace'
    context.fillText('°C', 296, 113)
    texture.needsUpdate = true
  }, [color, label, texture, value])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[1.15, 0.5, 0.22]} radius={0.042} smoothness={3} castShadow>
        <meshStandardMaterial color="#424a4b" roughness={0.39} metalness={0.78} />
      </RoundedBox>
      <mesh position={[0, 0.01, 0.112]}>
        <planeGeometry args={[1.015, 0.402]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function ProbeStand({ position, armLength, height, immersion }: {
  position: Point
  armLength: number
  height: number
  immersion: number
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.052, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.27, 0.103, 30]} />
        <meshStandardMaterial color="#424747" roughness={0.54} metalness={0.72} />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.048, height, 14]} />
        <meshStandardMaterial color="#afb8bb" roughness={0.27} metalness={0.85} />
      </mesh>
      <RoundedBox args={[0.16, 0.145, 0.17]} radius={0.023} smoothness={2} position={[0, height - 0.12, 0]} castShadow>
        <meshStandardMaterial color="#97754b" roughness={0.42} metalness={0.75} />
      </RoundedBox>
      <mesh position={[armLength / 2, height - 0.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, Math.abs(armLength), 14]} />
        <meshStandardMaterial color="#a4acb1" roughness={0.31} metalness={0.82} />
      </mesh>
      <mesh position={[armLength, height - 0.13 - immersion / 2, 0]} castShadow>
        <cylinderGeometry args={[0.027, 0.027, immersion, 14]} />
        <meshStandardMaterial color="#c4c8bf" roughness={0.28} metalness={0.9} />
      </mesh>
      <mesh position={[armLength, height - 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.15, 16]} />
        <meshStandardMaterial color="#454a49" roughness={0.44} metalness={0.64} />
      </mesh>
    </group>
  )
}

export function Lead({ points, color = '#222b2d', radius = 0.023 }: { points: Point[]; color?: string; radius?: number }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map((point) => new Vector3(...point))), [points])
  return (
    <mesh>
      <tubeGeometry args={[curve, 24, radius, 8, false]} />
      <meshStandardMaterial color={color} roughness={0.52} metalness={0.18} />
    </mesh>
  )
}
