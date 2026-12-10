import { RoundedBox, useTexture } from '@react-three/drei'
import { memo, useEffect, useMemo } from 'react'
import { BackSide, CylinderGeometry, SRGBColorSpace, Vector2 } from 'three'
import { useOak } from './materials'

const interiorUrl = `${import.meta.env.BASE_URL}materials/lab-interior.webp`
const wallStart = 0.52
const wallEnd = 5.91

function panoramicGeometry() {
  const geometry = new CylinderGeometry(8.65, 8.65, 8.9, 96, 1, true, wallStart, wallEnd - wallStart)
  const uv = geometry.getAttribute('uv')

  // Give the photographed window and cabinets space in the default camera view.
  // The edges extend around the bench as the camera turns.
  for (let index = 0; index < uv.count; index += 1) {
    const angle = wallStart + uv.getX(index) * (wallEnd - wallStart)
    let u: number
    if (angle < 2.28) u = 1 - (angle - wallStart) / (2.28 - wallStart) * 0.065
    else if (angle < 4.68) u = 0.935 - (angle - 2.28) / (4.68 - 2.28) * 0.87
    else u = 0.065 * (wallEnd - angle) / (wallEnd - 4.68)
    uv.setX(index, u)
  }
  return geometry
}

function RoomBackdrop() {
  const panorama = useTexture(interiorUrl)
  const geometry = useMemo(panoramicGeometry, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  if (panorama.colorSpace !== SRGBColorSpace) {
    panorama.colorSpace = SRGBColorSpace
    panorama.anisotropy = 4
    panorama.needsUpdate = true
  }

  return <mesh geometry={geometry} position={[0, 0.88, 0]}>
    <meshBasicMaterial map={panorama} side={BackSide} toneMapped={false} fog={false} />
  </mesh>
}

const Bench = memo(function Bench() {
  const tableMaps = useOak(1.9, 4.5)
  const normalScale = useMemo(() => new Vector2(0.51, 0.51), [])

  return <group>
    <RoundedBox castShadow receiveShadow args={[14, 0.25, 6.72]} position={[0, -0.129, 0.29]} radius={0.055} smoothness={4}>
      <meshStandardMaterial color="#3d271d" roughness={0.62} />
    </RoundedBox>
    <mesh receiveShadow position={[0, 0, 0.29]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[13.89, 6.61]} />
      <meshPhysicalMaterial {...tableMaps} color="#86664f" roughness={0.57} normalScale={normalScale} clearcoat={0.25} clearcoatRoughness={0.45} />
    </mesh>
    <mesh receiveShadow position={[0, -0.36, 0.29]}>
      <boxGeometry args={[12.9, 0.23, 5.7]} />
      <meshStandardMaterial color="#22262b" metalness={0.47} roughness={0.55} />
    </mesh>
    {[-5.88, 5.88].flatMap((x) => [-2.15, 2.73].map((z) => (
      <RoundedBox key={`${x}:${z}`} castShadow receiveShadow args={[0.25, 1.2, 0.25]} radius={0.025} position={[x, -0.90, z]}>
        <meshStandardMaterial color="#292e34" metalness={0.46} roughness={0.58} />
      </RoundedBox>
    )))}
  </group>
})

export const Laboratory = memo(function Laboratory() {
  return <group>
    <RoomBackdrop />
    <mesh receiveShadow position={[0, -1.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[29, 29]} />
      <meshStandardMaterial color="#222329" roughness={0.91} />
    </mesh>
    <Bench />
  </group>
})
