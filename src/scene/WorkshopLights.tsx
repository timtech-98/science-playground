import { memo } from 'react'

export const WorkshopLights = memo(function WorkshopLights({ preview = false }: { preview?: boolean }) {
  const mapSize = preview ? 512 : 2048

  return (
    <>
      <ambientLight intensity={0.19} color="#dedde3" />
      <hemisphereLight intensity={0.48} color="#bdd9ee" groundColor="#79664e" />
      <directionalLight
        castShadow color="#ffe0b6" intensity={2.63} position={[-3.7, 6.1, 3.5]}
        shadow-mapSize={[mapSize, mapSize]} shadow-bias={-0.00022} shadow-normalBias={0.025}
        shadow-camera-left={-5.4} shadow-camera-right={5.4} shadow-camera-top={5.2}
        shadow-camera-bottom={-4.3} shadow-camera-near={0.35} shadow-camera-far={16}
        shadow-radius={3}
      />
      <directionalLight color="#b4d9ff" intensity={1.38} position={[4.0, 4.3, -3.9]} />
      <pointLight color="#ffd3a2" intensity={9} position={[1.42, 2.81, 3.15]} distance={7} decay={2} />
    </>
  )
})
