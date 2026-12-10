import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { Quaternion, Vector3 } from 'three'
import { paintedTexture } from '../../scene/materials'

export type Point3 = [number, number, number]

export const elementColors: Readonly<Record<string, string>> = {
  H: '#eee9d9', C: '#4c5665', N: '#4b79db', O: '#ce483d', Cl: '#63aa68', Mg: '#abb4b9', Na: '#a17bd3',
}

const elementSizes: Readonly<Record<string, number>> = { H: 0.19, C: 0.34, N: 0.31, O: 0.30, Cl: 0.35, Mg: 0.38, Na: 0.36 }

export function Plate({ width = 5.9, depth = 2.2, color = '#313b47' }: { width?: number; depth?: number; color?: string }) {
  return (
    <group>
      <RoundedBox args={[width, 0.15, depth]} radius={0.06} smoothness={4} position={[0, 0.10, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={color} metalness={0.68} roughness={0.43} />
      </RoundedBox>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => (
        <mesh key={`${x}:${z}`} position={[x * (width / 2 - 0.18), 0.18, z * (depth / 2 - 0.17)]}>
          <cylinderGeometry args={[0.045, 0.05, 0.022, 12]} />
          <meshStandardMaterial color="#c19a61" metalness={0.8} roughness={0.35} />
        </mesh>
      )))}
    </group>
  )
}

export function Inscription({ text, position, width, height, color = '#e0e9ef', background = 'transparent' }: {
  text: string
  position: Point3
  width: number
  height: number
  color?: string
  background?: string
}) {
  const texture = useMemo(() => paintedTexture(960, 192, (context) => {
    if (background !== 'transparent') {
      context.fillStyle = background
      context.fillRect(0, 0, 960, 192)
    }
    context.font = '650 120px "Segoe UI", sans-serif'
    context.textBaseline = 'middle'
    context.textAlign = 'center'
    context.fillStyle = color
    context.fillText(text, 480, 91, 900)
  }), [text, background, color])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

export function Rod({ start, end, radius = 0.035, color = '#9da9b4' }: {
  start: Point3
  end: Point3
  radius?: number
  color?: string
}) {
  const { center, orientation, length } = useMemo(() => {
    const a = new Vector3(...start)
    const b = new Vector3(...end)
    const direction = b.clone().sub(a)
    const length = direction.length()
    return { center: a.lerp(b, 0.5), orientation: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()), length }
  }, [start, end])

  return (
    <mesh position={center} quaternion={orientation} castShadow>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial color={color} metalness={0.76} roughness={0.28} />
    </mesh>
  )
}

export function Bead({ symbol, position, scale = 1 }: { symbol: string; position: Point3; scale?: number }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[(elementSizes[symbol] ?? 0.3) * scale, 22, 16]} />
      <meshPhysicalMaterial color={elementColors[symbol] ?? '#a6bac1'} roughness={0.30} metalness={0.12} clearcoat={0.6} clearcoatRoughness={0.23} />
    </mesh>
  )
}

export function Model({ atoms, bonds, scale = 1 }: {
  atoms: readonly { symbol: string; position: Point3 }[]
  bonds?: readonly (readonly [number, number])[]
  scale?: number
}) {
  return (
    <group scale={scale}>
      {bonds?.map(([a, b]) => <Rod key={`${a}:${b}`} start={atoms[a].position} end={atoms[b].position} radius={0.06} />)}
      {atoms.map(({ symbol, position }, index) => <Bead key={index} symbol={symbol} position={position} />)}
    </group>
  )
}
