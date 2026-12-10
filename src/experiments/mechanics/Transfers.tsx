import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Vector2 } from 'three'
import type { BenchDefinition, BenchSceneProps, BenchValues } from '../../lab/benchTypes'
import { TRAVEL_M } from '../../physics/incline'
import { COLLISION_RADIUS_M, COLLISION_STOP_WIDTH_M, COLLISION_STOP_X_M, createCollision, createEnergyRun, degreesToRadians, sampleCollision, sampleEnergy } from '../../physics/mechanics'
import { useOak } from '../../scene/materials'
import { amber, BasePlate, blue, Bolt, brass, green, LabelPlate, Rod, steel, VectorArrow } from './Hardware'

const trackScale = 1.83
const travel = TRAVEL_M * trackScale
const deckLength = travel + 0.66

function EnergyGauge({ x, fraction, color, label }: { x: number; fraction: number; color: string; label: string }) {
  const fill = Math.max(0, Math.min(1, fraction)) * 0.53

  return (
    <group position={[x, 0.193, 1.07]}>
      <mesh position={[0, 0.036, 0]} castShadow>
        <cylinderGeometry args={[0.148, 0.165, 0.067, 24]} />
        <meshStandardMaterial color="#5e6668" metalness={0.72} roughness={0.34} />
      </mesh>
      {fill > 0.002 && <mesh position={[0, 0.079 + fill / 2, 0]} scale={[1, fill, 1]}>
        <cylinderGeometry args={[0.090, 0.090, 1, 24]} />
        <meshStandardMaterial color={color} metalness={0.25} roughness={0.33} emissive={color} emissiveIntensity={0.22} />
      </mesh>}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.112, 0.112, 0.55, 28, 1, true]} />
        <meshPhysicalMaterial color="#c7dce5" transparent opacity={0.19} depthWrite={false} metalness={0.20} roughness={0.14} clearcoat={0.85} />
      </mesh>
      <mesh position={[0, 0.622, 0]}>
        <cylinderGeometry args={[0.117, 0.117, 0.03, 24]} />
        <meshStandardMaterial color="#7f919a" metalness={0.68} roughness={0.38} />
      </mesh>
      <LabelPlate text={label} position={[0, 0.006, 0.27]} size={[0.61, 0.18]} color={color} flat />
    </group>
  )
}

function EnergyScene({ values, sample }: BenchSceneProps<ReturnType<typeof sampleEnergy>>) {
  const angle = degreesToRadians(values.angle)
  const deckCenterY = 0.50 + Math.sin(angle) * travel / 2
  const blockX = travel / 2 - sample.distanceM * trackScale
  const walked = sample.distanceM * trackScale
  const wood = useOak(1.3, 2.5)
  const normalScale = useMemo(() => new Vector2(0.41, 0.41), [])

  return (
    <group>
      <BasePlate width={5.8} depth={3.15} />
      {[-1.63, 1.63].flatMap((position) => [-0.48, 0.48].map((z) => {
        const x = position * Math.cos(angle)
        const y = deckCenterY + position * Math.sin(angle) - 0.09
        return <group key={`${position}:${z}`}>
          <Rod from={[x, 0.2, z]} to={[x, y, z]} radius={0.075} color={steel} />
          <Rod from={[x - 0.43, 0.23, z]} to={[x, y - 0.01, z]} radius={0.032} color="#838c91" />
          <Bolt position={[x, 0.23, z]} radius={0.10} />
        </group>
      }))}
      <group position={[0, deckCenterY, 0]} rotation={[0, 0, angle]}>
        <RoundedBox args={[deckLength, 0.17, 1.39]} radius={0.039} smoothness={3} castShadow receiveShadow>
          <meshPhysicalMaterial {...wood} color="#ac7648" normalScale={normalScale} roughness={0.52} clearcoat={0.2} />
        </RoundedBox>
        {[-0.7, 0.7].map((z) => <RoundedBox key={z} args={[deckLength + 0.04, 0.125, 0.092]} position={[0, 0.009, z]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color="#6a7779" metalness={0.81} roughness={0.36} />
        </RoundedBox>)}
        {Array.from({ length: 13 }, (_, index) => (
          <mesh key={index} position={[travel / 2 - index * travel / 12, 0.086, 0.52]}>
            <boxGeometry args={[0.013, 0.005, index % 3 === 0 ? 0.24 : 0.15]} />
            <meshStandardMaterial color="#dcc6a3" roughness={0.55} />
          </mesh>
        ))}
        {walked > 0.005 && sample.thermalJ > 0 && <mesh position={[travel / 2 - walked / 2, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[walked, 1, 1]}>
          <planeGeometry args={[1, 0.49]} />
          <meshBasicMaterial color="#e99451" opacity={0.44} transparent depthWrite={false} />
        </mesh>}
        <RoundedBox args={[0.61, 0.42, 0.56]} position={[blockX, 0.296, 0]} radius={0.060} smoothness={4} castShadow receiveShadow>
          <meshPhysicalMaterial color={brass} metalness={0.83} roughness={0.29} clearcoat={0.27} />
        </RoundedBox>
        <Bolt position={[blockX, 0.517, 0]} radius={0.084} />
      </group>
      <EnergyGauge x={-0.8} fraction={sample.potentialJ / sample.totalJ} color={blue} label="Lage" />
      <EnergyGauge x={0} fraction={sample.kineticJ / sample.totalJ} color={green} label="Bewegung" />
      <EnergyGauge x={0.8} fraction={sample.thermalJ / sample.totalJ} color={amber} label="Wärme" />
    </group>
  )
}

export const energyDefinition: BenchDefinition<ReturnType<typeof sampleEnergy>> = {
  parameters: [
    { key: 'angle', label: 'Neigung', symbol: 'α', initial: 25, min: 12, max: 42, step: 1, unit: '°' },
    { key: 'mass', label: 'Masse', symbol: 'm', initial: 1.15, min: 0.3, max: 2.5, step: 0.05, unit: 'kg' },
    { key: 'friction', label: 'Reibungszahl', symbol: 'μ', initial: 0.18, min: 0, max: 0.50, step: 0.01 },
  ],
  duration: (p) => createEnergyRun(p.mass, p.angle, p.friction).durationS,
  sample: (p, timeS) => sampleEnergy(p.mass, p.angle, p.friction, timeS),
  readings: (sample) => [
    { label: 'Lageenergie', value: sample.potentialJ, unit: 'J' },
    { label: 'Bewegungsenergie', value: sample.kineticJ, unit: 'J' },
    { label: 'Reibungswärme', value: sample.thermalJ, unit: 'J' },
    { label: 'Summe', value: sample.totalJ, unit: 'J' },
    { label: 'Bewegung', value: sample.sliding ? 'Gleitet nach dem Start' : 'Haftet' },
  ],
  graphs: [
    { label: 'Lageenergie', unit: 'J', value: (s) => s.potentialJ, color: blue },
    { label: 'Bewegungsenergie', unit: 'J', value: (s) => s.kineticJ, color: green },
    { label: 'Reibungswärme', unit: 'J', value: (s) => s.thermalJ, color: amber },
  ],
  Scene: EnergyScene,
  notes: [
    'Die drei Röhren zeigen die Anteile an der Gesamtenergie. Mit Reibung entsteht auf der zurückgelegten Strecke eine Wärmespur.',
    'Der untere Messpunkt ist die Bezugshöhe. Es gelten Eₚ = mgh, Eₖ = ½mv² und Q = Fᵣ · s. Ihre Summe bleibt während des Gleitens konstant.',
    'Haft- und Gleitreibungszahl sind in diesem Modell gleich. Der Körper startet aus der Ruhe und haftet, wenn die Hangabtriebskraft die Haftgrenze nicht überschreitet.',
  ],
  camera: { position: [4.8, 4.22, 8.8], target: [0, 0.97, 0.13], fov: 35 },
}

function CollisionSphere({ x, velocity, color }: { x: number; velocity: number; color: string }) {
  return (
    <group position={[x, 0.295 + COLLISION_RADIUS_M, 0]}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[COLLISION_RADIUS_M, 44, 32]} />
        <meshPhysicalMaterial color={color} metalness={0.81} roughness={0.23} clearcoat={0.43} />
      </mesh>
      <VectorArrow from={[0, 0.52, 0]} to={[velocity * 0.31, 0.52, 0]} color={color === steel ? blue : amber} thickness={0.025} />
    </group>
  )
}

function CollisionScene({ sample }: BenchSceneProps<ReturnType<typeof sampleCollision>>) {
  return (
    <group>
      <BasePlate width={7.06} depth={1.70} />
      <RoundedBox args={[6.75, 0.105, 0.79]} position={[0, 0.242, 0]} radius={0.035} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#606d72" metalness={0.66} roughness={0.37} />
      </RoundedBox>
      {[-0.41, 0.41].map((z) => <RoundedBox key={z} args={[6.82, 0.135, 0.07]} position={[0, 0.294, z]} radius={0.02} smoothness={3} castShadow>
        <meshStandardMaterial color="#8c9a9e" metalness={0.78} roughness={0.36} />
      </RoundedBox>)}
      {[-COLLISION_STOP_X_M, COLLISION_STOP_X_M].map((x) => <group key={x}>
        <RoundedBox args={[COLLISION_STOP_WIDTH_M, 0.39, 0.92]} position={[x, 0.38, 0]} radius={0.036} smoothness={3} castShadow>
          <meshStandardMaterial color="#323b3c" metalness={0.69} roughness={0.42} />
        </RoundedBox>
        <Bolt position={[x, 0.584, 0]} radius={0.071} />
      </group>)}
      {Array.from({ length: 25 }, (_, index) => index - 12).map((mark) => <mesh key={mark} position={[mark / 4, 0.193, mark % 4 === 0 ? 0.575 : 0.55]}>
        <boxGeometry args={[0.012, 0.004, mark % 4 === 0 ? 0.17 : 0.10]} />
        <meshStandardMaterial color="#c2cdd0" metalness={0.32} roughness={0.5} />
      </mesh>)}
      <CollisionSphere x={sample.positionA} velocity={sample.velocityA} color={steel} />
      <CollisionSphere x={sample.positionB} velocity={sample.velocityB} color={brass} />
      <LabelPlate text="Kugel A" position={[-2.55, 0.197, 0.71]} size={[0.82, 0.19]} color={blue} flat />
      <LabelPlate text="Stoßschiene · 25 cm je Teilstrich" position={[0, 0.197, 0.71]} size={[2.18, 0.19]} flat />
      <LabelPlate text="Kugel B" position={[2.55, 0.197, 0.71]} size={[0.82, 0.19]} color={amber} flat />
    </group>
  )
}

const makeCollision = (p: BenchValues) => createCollision(p.massA, p.massB, p.velocityA, p.velocityB, p.restitution)

export const collisionDefinition: BenchDefinition<ReturnType<typeof sampleCollision>> = {
  parameters: [
    { key: 'massA', label: 'Masse A', symbol: 'mₐ', initial: 0.8, min: 0.3, max: 2.4, step: 0.05, unit: 'kg' },
    { key: 'massB', label: 'Masse B', symbol: 'mᵦ', initial: 1.1, min: 0.3, max: 2.4, step: 0.05, unit: 'kg' },
    { key: 'velocityA', label: 'Startgeschwindigkeit A', symbol: 'uₐ', initial: 1.7, min: 0.4, max: 2.5, step: 0.1, unit: 'm/s' },
    { key: 'velocityB', label: 'Startgeschwindigkeit B', symbol: 'uᵦ', initial: -0.55, min: -1.5, max: 0, step: 0.05, unit: 'm/s' },
    { key: 'restitution', label: 'Stoßzahl', symbol: 'e', initial: 0.9, min: 0, max: 1, step: 0.05 },
  ],
  duration: (p) => makeCollision(p).durationS,
  sample: (p, timeS) => sampleCollision(makeCollision(p), timeS),
  readings: (sample) => [
    { label: 'Geschwindigkeit A', value: sample.velocityA, unit: 'm/s' },
    { label: 'Geschwindigkeit B', value: sample.velocityB, unit: 'm/s' },
    { label: 'Gesamtimpuls', value: sample.momentum, unit: 'kg·m/s' },
    { label: 'Bewegungsenergie', value: sample.kineticJ, unit: 'J' },
    { label: 'Phase', value: sample.after ? 'Nach dem Stoß' : 'Vor dem Stoß' },
  ],
  graphs: [
    { label: 'Impuls A', unit: 'kg·m/s', value: (s) => s.momentumA, color: blue },
    { label: 'Impuls B', unit: 'kg·m/s', value: (s) => s.momentumB, color: amber },
    { label: 'Gesamtimpuls', unit: 'kg·m/s', value: (s) => s.momentum, color: green },
  ],
  Scene: CollisionScene,
  notes: [
    'Die Kugeln stoßen zentral auf einer geraden Schiene zusammen. Geschwindigkeiten nach rechts sind positiv. Die Pfeile zeigen Richtung und Betrag.',
    'Der Gesamtimpuls mₐvₐ + mᵦvᵦ bleibt beim Stoß erhalten. Die Stoßzahl bestimmt das Verhältnis von Trenn- und Annäherungsgeschwindigkeit.',
    'Bei e = 1 ist der Stoß elastisch und die Bewegungsenergie bleibt erhalten. Bei e = 0 bewegen sich beide Kugeln anschließend mit gleicher Geschwindigkeit.',
    'Das Modell nimmt einen augenblicklichen Stoß ohne äußere Kräfte entlang der Schiene an. Die Messung endet spätestens vor einem Stoß gegen den Anschlag.',
  ],
  camera: { position: [3.45, 3.62, 10.2], target: [0, 0.35, 0.0], fov: 36 },
}
