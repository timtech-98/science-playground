import { Line, RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import type { BenchDefinition, BenchSceneProps, BenchValues } from '../../lab/benchTypes'
import { brakingRun, linearMotion, motionBounds, projectileAt, projectileRun } from '../../physics/motion'

type RailSample = ReturnType<typeof linearMotion>
type ProjectileSample = ReturnType<typeof projectileAt>
type Point = [number, number, number]

const motionDuration = 5
const driveDuration = 4
const railGraphs = [
  { label: 'Ort x', unit: 'm', value: (sample: RailSample) => sample.position, color: '#8bbcff' },
  { label: 'Geschwindigkeit v', unit: 'm/s', value: (sample: RailSample) => sample.velocity, color: '#75dfc5' },
  { label: 'Beschleunigung a', unit: 'm/s²', value: (sample: RailSample) => sample.acceleration, color: '#ffc088' },
] as const

function Cart({ x, color, spin }: { x: number; color: string; spin: number }) {
  return <group position={[x, 0.22, 0]}>
    <RoundedBox castShadow receiveShadow args={[0.92, 0.13, 0.69]} radius={0.045} position={[0, 0.19, 0]}>
      <meshStandardMaterial color="#839195" metalness={0.83} roughness={0.28} />
    </RoundedBox>
    <RoundedBox castShadow args={[0.64, 0.20, 0.51]} radius={0.04} position={[0, 0.34, 0]}>
      <meshPhysicalMaterial color={color} metalness={0.52} roughness={0.28} clearcoat={0.42} />
    </RoundedBox>
    <RoundedBox args={[0.29, 0.022, 0.34]} radius={0.009} position={[0.10, 0.45, 0]}>
      <meshStandardMaterial color="#252c32" metalness={0.65} roughness={0.34} />
    </RoundedBox>
    {[-0.33, 0.33].flatMap((axle) => [-0.34, 0.34].map((z) => (
      <group key={`${axle}:${z}`} position={[axle, 0.105, z]} rotation={[0, 0, spin]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.128, 0.128, 0.066, 24]} /><meshStandardMaterial color="#252a2c" roughness={0.8} /></mesh>
        <mesh position={[0, 0, Math.sign(z) * 0.036]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.077, 0.077, 0.014, 24]} /><meshStandardMaterial color="#ac9c75" metalness={0.9} roughness={0.3} /></mesh>
        <mesh position={[0.05, 0, Math.sign(z) * 0.046]}><boxGeometry args={[0.026, 0.018, 0.007]} /><meshStandardMaterial color="#252a2c" /></mesh>
      </group>
    )))}
    {[-0.27, 0.27].map((z) => <mesh key={z} position={[0.467, 0.19, z]}><boxGeometry args={[0.022, 0.05, 0.09]} /><meshStandardMaterial color="#e8bd6e" emissive="#e7aa52" emissiveIntensity={0.38} /></mesh>)}
  </group>
}

function Rail({ sample, start, bounds, braking = false }: { sample: RailSample; start: number; bounds: [number, number]; braking?: boolean }) {
  const position = (meters: number) => -2.68 + (meters - bounds[0]) / (bounds[1] - bounds[0]) * 5.36
  const cartX = position(sample.position)

  return <group>
    <RoundedBox castShadow receiveShadow args={[6.65, 0.16, 1.38]} radius={0.048} position={[0, 0.09, 0]}>
      <meshStandardMaterial color="#353e43" metalness={0.64} roughness={0.36} />
    </RoundedBox>
    <RoundedBox receiveShadow args={[6.39, 0.036, 1.09]} radius={0.013} position={[0, 0.188, 0]}>
      <meshStandardMaterial color="#50545a" metalness={0.47} roughness={0.52} />
    </RoundedBox>
    {[-0.34, 0.34].map((z) => <mesh key={z} receiveShadow position={[0, 0.218, z]}><boxGeometry args={[6.40, 0.04, 0.047]} /><meshStandardMaterial color="#adb9bf" metalness={0.92} roughness={0.27} /></mesh>)}
    {Array.from({ length: 29 }, (_, index) => <mesh key={index} position={[-3.08 + index * 0.22, 0.207, 0.58]}><boxGeometry args={[0.014, 0.008, index % 5 === 0 ? 0.132 : 0.064]} /><meshStandardMaterial color={index % 5 === 0 ? '#d5c7a4' : '#a7a298'} roughness={0.41} /></mesh>)}
    {[-3.15, 3.15].map((x) => <RoundedBox key={x} castShadow args={[0.15, 0.24, 0.89]} radius={0.023} position={[x, 0.27, 0]}><meshStandardMaterial color="#615548" metalness={0.69} roughness={0.44} /></RoundedBox>)}
    <mesh position={[position(start), 0.228, -0.58]}><boxGeometry args={[0.052, 0.019, 0.14]} /><meshStandardMaterial color="#e6b764" metalness={0.55} roughness={0.39} /></mesh>
    <Cart x={cartX} color={braking ? '#9e4e3c' : '#235c72'} spin={-(cartX - position(start)) / 0.128} />
  </group>
}

function MotionScene({ values, sample }: BenchSceneProps<RailSample>) {
  const [deltaMin, deltaMax] = motionBounds(0, values.speed, values.acceleration, motionDuration)
  return <Rail sample={sample} start={values.start} bounds={[-10 + deltaMin, 10 + deltaMax]} />
}

function vehicleRun(values: BenchValues) {
  const braking = values.mode === 0
  const stop = brakingRun(values.speed, values.rate)
  return { acceleration: braking ? -values.rate : values.rate, duration: braking ? stop.durationS : driveDuration, stoppingDistance: stop.stoppingDistance }
}

function BrakeScene({ values, sample }: BenchSceneProps<RailSample>) {
  const run = vehicleRun(values)
  return <Rail sample={sample} start={0} bounds={motionBounds(0, values.speed, run.acceleration, run.duration)} braking={values.mode === 0} />
}

function railReadings(sample: RailSample) {
  return [
    { label: 'Ort', value: sample.position, unit: 'm' },
    { label: 'Geschwindigkeit', value: sample.velocity, unit: 'm/s' },
    { label: 'Beschleunigung', value: sample.acceleration, unit: 'm/s²' },
  ]
}

export const motionDefinition: BenchDefinition<RailSample> = {
  parameters: [
    { key: 'start', label: 'Startort', symbol: 'x₀', initial: 0, min: -10, max: 10, step: 0.1, unit: 'm' },
    { key: 'speed', label: 'Startgeschwindigkeit', symbol: 'v₀', initial: 1, min: -4, max: 6, step: 0.1, unit: 'm/s' },
    { key: 'acceleration', label: 'Beschleunigung', symbol: 'a', initial: 1.2, min: -3, max: 3, step: 0.1, unit: 'm/s²' },
  ],
  duration: () => motionDuration,
  sample: (values, t) => linearMotion(values.start, values.speed, values.acceleration, t),
  readings: railReadings,
  graphs: railGraphs,
  Scene: MotionScene,
  notes: ['Bei konstanter Beschleunigung gilt x = x₀ + v₀t + ½at² und v = v₀ + at. Ein negatives Vorzeichen steht für die Bewegung oder Beschleunigung nach links.', 'Die Strecke im 3D-Aufbau passt sich an den Wertebereich des Messlaufs an. Die Diagramme und Messwerte zeigen die tatsächlichen Werte in SI-Einheiten.'],
}

export const brakeDefinition: BenchDefinition<RailSample> = {
  parameters: [
    { key: 'mode', label: 'Versuch', initial: 0, min: 0, max: 1, step: 1, options: [{ value: 0, label: 'Bremsen' }, { value: 1, label: 'Beschleunigen' }] },
    { key: 'speed', label: 'Startgeschwindigkeit', symbol: 'v₀', initial: 10, min: 1, max: 22, step: 0.1, unit: 'm/s' },
    { key: 'rate', label: 'Betrag der Beschleunigung', initial: 4, min: 1, max: 9, step: 0.1, unit: 'm/s²' },
  ],
  duration: (values) => vehicleRun(values).duration,
  sample: (values, t) => linearMotion(0, values.speed, vehicleRun(values).acceleration, t),
  readings: (sample, values) => [
    ...railReadings(sample),
    { label: values.mode === 0 ? 'Bremsweg' : 'Weg nach 4 s', value: values.mode === 0 ? vehicleRun(values).stoppingDistance : linearMotion(0, values.speed, values.rate, driveDuration).position, unit: 'm' },
  ],
  Scene: BrakeScene,
  graphs: railGraphs,
  notes: ['Das Fahrzeug bremst mit konstanter Verzögerung b. Die Bremszeit ist t = v₀/b und der Bremsweg s = v₀²/(2b). Die Messung endet beim Stillstand.', 'Der Anfahrversuch misst vier Sekunden lang mit konstanter positiver Beschleunigung. Die Modellstrecke wird je Messlauf skaliert.'],
}

function getProjectile(values: BenchValues) {
  return projectileRun(values.height, values.mode === 0 ? 0 : values.speed, values.mode === 2 ? values.angle : 0)
}

function ProjectileScene({ values, sample, preview }: BenchSceneProps<ProjectileSample>) {
  const run = getProjectile(values)
  const scale = Math.min(5.05 / Math.max(0.5, run.range), 2.86 / Math.max(0.65, run.apex))
  const origin = run.range > 0 ? -run.range * scale / 2 : -0.35
  const startY = 0.30 + run.height * scale
  const point: Point = [origin + sample.x * scale, 0.30 + sample.y * scale, 0]
  const points = useMemo(() => Array.from({ length: 55 }, (_, index): Point => {
    const state = projectileAt(run, run.durationS * index / 54)
    return [origin + state.x * scale, 0.30 + state.y * scale, 0]
  }), [values, origin, scale])
  const direction = new Vector3(sample.vx, sample.vy, 0).normalize()

  return <group>
    <RoundedBox castShadow receiveShadow args={[6.45, 0.12, 1.36]} radius={0.04} position={[0, 0.08, 0]}><meshStandardMaterial color="#374248" metalness={0.65} roughness={0.40} /></RoundedBox>
    <RoundedBox receiveShadow args={[6.15, 0.037, 0.86]} radius={0.018} position={[0, 0.16, 0]}><meshStandardMaterial color="#303d43" roughness={0.8} /></RoundedBox>
    {[-0.49, 0.49].map((z) => <mesh key={z} castShadow position={[origin, startY / 2, z]}><cylinderGeometry args={[0.033, 0.038, startY, 20]} /><meshStandardMaterial color="#a1a5a2" metalness={0.90} roughness={0.28} /></mesh>)}
    <RoundedBox castShadow args={[0.48, 0.18, 1.12]} radius={0.03} position={[origin - 0.12, startY, 0]}><meshStandardMaterial color="#5c636a" metalness={0.78} roughness={0.35} /></RoundedBox>
    <group position={[origin - 0.14, startY, 0]} rotation={[0, 0, values.mode === 2 ? values.angle * Math.PI / 180 : 0]}>
      <mesh castShadow rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.14, 0.18, 0.31, 26]} /><meshStandardMaterial color="#a28a59" metalness={0.79} roughness={0.33} /></mesh>
    </group>
    <mesh position={[origin + run.range * scale, 0.202, 0]}><cylinderGeometry args={[0.26, 0.28, 0.037, 32]} /><meshStandardMaterial color="#a66949" metalness={0.58} roughness={0.46} /></mesh>
    <Line points={points} color="#6dcbec" transparent opacity={0.67} lineWidth={1.5} dashed dashSize={0.10} gapSize={0.07} />
    <mesh castShadow receiveShadow position={point}><sphereGeometry args={[0.11, 28, 20]} /><meshPhysicalMaterial color="#d3ad64" metalness={0.82} roughness={0.24} clearcoat={0.37} /></mesh>
    {!preview && sample.speed > 0.1 && <arrowHelper args={[direction, new Vector3(...point), 0.25 + Math.min(0.95, sample.speed * 0.078), '#ffd087', 0.14, 0.095]} />}
  </group>
}

export const projectileDefinition: BenchDefinition<ProjectileSample> = {
  parameters: [
    { key: 'mode', label: 'Wurfart', initial: 2, min: 0, max: 2, step: 1, options: [{ value: 0, label: 'Freier Fall' }, { value: 1, label: 'Waagerechter Wurf' }, { value: 2, label: 'Schräger Wurf' }] },
    { key: 'height', label: 'Abwurfhöhe', initial: 1.5, min: 0.3, max: 4, step: 0.1, unit: 'm' },
    { key: 'speed', label: 'Abwurfgeschwindigkeit beim Wurf', initial: 5.5, min: 1, max: 12, step: 0.1, unit: 'm/s' },
    { key: 'angle', label: 'Winkel beim schrägen Wurf', initial: 40, min: 5, max: 75, step: 1, unit: '°' },
  ],
  duration: (values) => getProjectile(values).durationS,
  sample: (values, t) => projectileAt(getProjectile(values), t),
  readings: (sample, values) => {
    const run = getProjectile(values)
    return [
      { label: 'Höhe', value: sample.y, unit: 'm' }, { label: 'Geschwindigkeit', value: sample.speed, unit: 'm/s' },
      { label: 'Flugzeit', value: run.durationS, unit: 's' }, { label: 'Reichweite', value: run.range, unit: 'm' },
      { label: 'Horizontale Geschwindigkeit', value: sample.vx, unit: 'm/s' }, { label: 'Vertikale Geschwindigkeit', value: sample.vy, unit: 'm/s' },
      { label: 'Maximale Höhe', value: run.apex, unit: 'm' },
    ]
  },
  Scene: ProjectileScene,
  graphs: [
    { label: 'Höhe y', unit: 'm', value: (sample) => sample.y },
    { label: 'Vertikale Geschwindigkeit', unit: 'm/s', value: (sample) => sample.vy, color: '#75dfc5' },
  ],
  notes: ['Mit gleichförmiger Erdbeschleunigung und vernachlässigtem Luftwiderstand gilt x = v₀ₓt und y = y₀ + v₀ᵧt − ½gt². Der gelbe Pfeil zeigt die momentane Geschwindigkeit.', 'Die Messung endet beim Erreichen der Landefläche. Die 3D-Ansicht verwendet einen gemeinsamen Maßstab für Höhe und Weite.'],
}
