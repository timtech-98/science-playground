import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { Curve, TubeGeometry, Vector3 } from 'three'
import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { pendulumPeriod, samplePendulum, sampleSpring, springPeriod } from '../../physics/mechanics'
import { amber, BasePlate, blue, Bolt, brass, LabelPlate, Rod, Stand, steel } from './Hardware'

const springTop = 2.81
const springScale = 1.66
const freeCoilLength = 1.17
const pendulumTop = 2.92
const pendulumScale = 1.37

class Helix extends Curve<Vector3> {
  constructor() {
    super()
  }

  getPoint(t: number, point = new Vector3()) {
    const phi = 20 * Math.PI * t
    return point.set(0.155 * Math.cos(phi), -t, 0.155 * Math.sin(phi))
  }
}

function Coil({ length }: { length: number }) {
  const geometry = useMemo(() => new TubeGeometry(new Helix(), 160, 0.025, 8, false), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh position={[-0.52, springTop, 0.20]} scale={[1, length, 1]} geometry={geometry} castShadow>
      <meshStandardMaterial color="#bac8cc" metalness={0.86} roughness={0.31} />
    </mesh>
  )
}

function SpringScene({ sample }: BenchSceneProps<ReturnType<typeof sampleSpring>>) {
  const length = freeCoilLength + sample.extensionM * springScale
  const markerY = springTop - length

  return (
    <group>
      <BasePlate width={3.8} depth={2.22} />
      <Stand x={1.17} z={-0.38} height={2.94} />
      <Rod from={[-0.54, 2.94, -0.38]} to={[1.17, 2.94, -0.38]} radius={0.064} />
      <Rod from={[-0.52, 2.94, -0.38]} to={[-0.52, 2.94, 0.20]} radius={0.044} />
      <Rod from={[-0.52, 2.94, 0.20]} to={[-0.52, springTop, 0.20]} radius={0.038} color={brass} />
      <RoundedBox args={[0.35, 0.19, 0.27]} radius={0.034} smoothness={3} position={[1.17, 2.94, -0.38]} castShadow>
        <meshStandardMaterial color="#303b3e" metalness={0.67} roughness={0.40} />
      </RoundedBox>
      <Bolt position={[1.17, 3.044, -0.38]} />
      <Rod from={[-0.52, 0.26, 0.20]} to={[-0.52, springTop, 0.20]} radius={0.022} color="#777f7d" />
      <Coil length={length} />
      <group position={[-0.52, markerY - 0.135, 0.20]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.257, 0.271, 0.24, 36]} />
          <meshStandardMaterial color={brass} metalness={0.8} roughness={0.34} />
        </mesh>
        <mesh position={[0, -0.107, 0]} castShadow>
          <cylinderGeometry args={[0.274, 0.274, 0.035, 36]} />
          <meshStandardMaterial color="#4c5253" metalness={0.72} roughness={0.34} />
        </mesh>
        <Rod from={[0.17, 0, 0.05]} to={[0.68, 0, 0.05]} radius={0.014} color={amber} metalness={0.38} />
      </group>
      <RoundedBox args={[0.29, 1.77, 0.06]} radius={0.024} smoothness={3} position={[0.22, 1.11, 0.17]} castShadow>
        <meshStandardMaterial color="#333d41" metalness={0.56} roughness={0.45} />
      </RoundedBox>
      {Array.from({ length: 17 }, (_, index) => index - 3).map((mark) => {
        const y = springTop - freeCoilLength - mark * 0.05 * springScale - 0.135
        return <mesh key={mark} position={[0.18, y, 0.203]}>
          <boxGeometry args={[mark % 2 === 0 ? 0.19 : 0.10, 0.006, 0.005]} />
          <meshStandardMaterial color={mark === 0 ? amber : '#9aadb3'} metalness={0.31} roughness={0.41} />
        </mesh>
      })}
      <LabelPlate text="Δℓ · 5 cm je Teilstrich" position={[0.41, 0.199, 0.84]} size={[1.61, 0.24]} flat />
    </group>
  )
}

export const springDefinition: BenchDefinition<ReturnType<typeof sampleSpring>> = {
  parameters: [
    { key: 'mass', label: 'Masse', symbol: 'm', initial: 0.65, min: 0.15, max: 1.2, step: 0.05, unit: 'kg' },
    { key: 'stiffness', label: 'Federkonstante', symbol: 'D', initial: 28, min: 20, max: 90, step: 1, unit: 'N/m' },
    { key: 'amplitude', label: 'Startauslenkung', symbol: 'A', initial: 0.115, min: 0.025, max: 0.12, step: 0.005, unit: 'm' },
  ],
  duration: (p) => 4 * springPeriod(p.mass, p.stiffness),
  sample: (p, timeS) => sampleSpring(p.mass, p.stiffness, p.amplitude, timeS),
  readings: (sample) => [
    { label: 'Federlängenänderung', value: sample.extensionM, unit: 'm', digits: 3 },
    { label: 'Federkraft', value: sample.springForceN, unit: 'N' },
    { label: 'Federenergie', value: sample.elasticJ, unit: 'J' },
    { label: 'Periodendauer', value: sample.periodS, unit: 's' },
  ],
  graphs: [
    { label: 'Auslenkung aus der Ruhelage', unit: 'm', value: (s) => s.offsetM, color: blue },
    { label: 'Elastische Federenergie', unit: 'J', value: (s) => s.elasticJ, color: amber },
  ],
  Scene: SpringScene,
  notes: [
    'Die Masse schwingt um die Ruhelage. Eine Führung hält die Masse auf der Achse und erlaubt, die Feder auch zu stauchen.',
    'Nach dem Hookeschen Gesetz gilt F = −D · Δℓ. Δℓ wird ab der unbelasteten Länge gemessen. Positive Werte zeigen nach unten.',
    'Die ideale Feder speichert ½ · D · Δℓ². Die Periodendauer T = 2π · √(m/D) hängt von Masse und Federkonstante ab.',
  ],
  camera: { position: [4.4, 3.55, 7.7], target: [0, 1.48, 0], fov: 31 },
}

function PendulumScene({ values, sample }: BenchSceneProps<ReturnType<typeof samplePendulum>>) {
  const length = values.length * pendulumScale
  const angle = sample.angleRad

  return (
    <group>
      <BasePlate width={4.62} depth={2.25} />
      <Stand x={-1.73} z={-0.38} height={pendulumTop} />
      <Stand x={1.73} z={-0.38} height={pendulumTop} />
      <Rod from={[-1.75, pendulumTop, -0.38]} to={[1.75, pendulumTop, -0.38]} radius={0.064} />
      {[-1.73, 1.73].map((x) => <Bolt key={x} position={[x, pendulumTop + 0.068, -0.38]} radius={0.11} />)}
      <RoundedBox args={[0.49, 0.20, 0.31]} radius={0.048} smoothness={3} position={[0, pendulumTop, -0.36]} castShadow>
        <meshStandardMaterial color="#414b4e" metalness={0.63} roughness={0.34} />
      </RoundedBox>
      <Rod from={[0, pendulumTop, -0.38]} to={[0, pendulumTop, 0.18]} radius={0.077} color={brass} />
      <mesh position={[0, pendulumTop, 0.19]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.113, 0.113, 0.081, 28]} />
        <meshStandardMaterial color={steel} metalness={0.86} roughness={0.31} />
      </mesh>
      <group position={[0, pendulumTop, 0.14]} rotation={[0, 0, angle]}>
        <Rod from={[0, -0.075, 0]} to={[0, -length + 0.18, 0]} radius={0.013} color="#b1b5af" metalness={0.48} />
        <mesh castShadow position={[0, -length, 0]}>
          <sphereGeometry args={[0.218, 40, 28]} />
          <meshPhysicalMaterial color={brass} metalness={0.82} roughness={0.28} clearcoat={0.39} />
        </mesh>
        <mesh castShadow position={[0, -length + 0.20, 0]}>
          <cylinderGeometry args={[0.052, 0.07, 0.10, 22]} />
          <meshStandardMaterial color="#535858" metalness={0.8} roughness={0.36} />
        </mesh>
      </group>
      <mesh position={[0, pendulumTop, -0.16]} rotation={[0, 0, -5 * Math.PI / 6]}>
        <torusGeometry args={[0.69, 0.016, 10, 56, 2 * Math.PI / 3]} />
        <meshStandardMaterial color="#748b97" metalness={0.52} roughness={0.45} />
      </mesh>
      {[-60, -45, -30, -15, 0, 15, 30, 45, 60].map((mark) => {
        const a = mark * Math.PI / 180
        return <Rod key={mark} from={[Math.sin(a) * 0.63, pendulumTop - Math.cos(a) * 0.63, -0.16]} to={[Math.sin(a) * 0.745, pendulumTop - Math.cos(a) * 0.745, -0.16]} radius={0.011} color="#98afb9" metalness={0.48} />
      })}
      <LabelPlate text="Fadenpendel · 15° je Teilstrich" position={[0, 0.199, 0.88]} size={[1.96, 0.28]} flat />
    </group>
  )
}

export const pendulumDefinition: BenchDefinition<ReturnType<typeof samplePendulum>> = {
  parameters: [
    { key: 'length', label: 'Fadenlänge', symbol: 'ℓ', initial: 1.23, min: 0.55, max: 1.78, step: 0.01, unit: 'm' },
    { key: 'amplitude', label: 'Startwinkel', symbol: 'α₀', initial: 31, min: 2, max: 58, step: 1, unit: '°' },
  ],
  duration: (p) => 3 * pendulumPeriod(p.length, p.amplitude),
  sample: (p, timeS) => samplePendulum(p.length, p.amplitude, timeS),
  readings: (sample) => [
    { label: 'Auslenkung', value: sample.angleDeg, unit: '°', digits: 1 },
    { label: 'Tempo', value: sample.speedMps, unit: 'm/s' },
    { label: 'Periodendauer', value: sample.periodS, unit: 's' },
    { label: 'Frequenz', value: 1 / sample.periodS, unit: 'Hz' },
  ],
  graphs: [{ label: 'Winkel zur Senkrechten', unit: '°', value: (s) => s.angleDeg, color: amber }],
  Scene: PendulumScene,
  notes: [
    'Stelle die Fadenlänge und den Startwinkel ein. Das Pendel wird aus der Ruhe losgelassen.',
    'Das Modell verwendet einen masselosen Faden, eine punktförmige Masse und die Bewegungsgleichung α″ = −(g/ℓ) · sin(α). Luftwiderstand und Lagerreibung entfallen.',
    'Für kleine Winkel gilt näherungsweise T ≈ 2π · √(ℓ/g). Bei größerer Auslenkung steigt die Periodendauer.',
  ],
  camera: { position: [3.4, 3.74, 8.5], target: [0, 1.46, 0], fov: 32 },
}
