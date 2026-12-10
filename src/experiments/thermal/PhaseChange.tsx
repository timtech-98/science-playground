import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import type { BenchDefinition, BenchSceneProps, BenchValues } from '../../lab/benchTypes'
import { heatingMilestones, heatingSample, HEATING_SECONDS_PER_LAB_SECOND } from '../../physics/thermal'
import { paintedTexture } from '../../scene/materials'
import { GlassVessel, InstrumentBase, Lead, Liquid, ProbeStand, TemperatureDisplay } from './ThermalHardware'

function heatingInput(values: BenchValues) {
  return { massKg: values.mass, initialC: values.temperature, powerW: values.power }
}

const iceChunks = [
  [-0.38, 0.08, -0.18, 0.4], [0.32, 0.11, -0.14, 0.6],
  [-0.16, 0.10, 0.34, -0.4], [0.32, 0.19, 0.22, 0.9],
  [0.02, 0.55, -0.12, 0.6],
] as const

const probeLead: [number, number, number][] = [[-0.67, 2.78, -0.44], [-0.45, 3.02, -0.64], [0.49, 2.83, -0.77], [1.09, 2.21, -0.8], [1.61, 0.75, -0.55], [1.45, 0.53, 0.72]]

function Ice({ amount, waterHeight }: { amount: number; waterHeight: number }) {
  if (amount < 0.01) return null
  const scale = Math.cbrt(amount / 0.2)
  return (
    <group scale={scale} position={[0, Math.max(0.1, waterHeight + 0.085 - 0.20 * scale), 0]}>
      {iceChunks.map(([x, y, z, turn], index) => (
        <RoundedBox key={index} args={[0.43, 0.35, 0.38]} radius={0.045} smoothness={3} position={[x, y + 0.09, z]} rotation={[0.16, turn, index % 2 ? -0.22 : 0.25]} castShadow>
          <meshPhysicalMaterial color={index % 2 === 0 ? '#d1edf4' : '#a9ccdc'} metalness={0.07} roughness={0.26} clearcoat={1} clearcoatRoughness={0.13} />
        </RoundedBox>
      ))}
    </group>
  )
}

function Bubbles({ timeS, height }: { timeS: number; height: number }) {
  if (height < 0.025) return null
  return (
    <group>
      {Array.from({ length: 18 }, (_, index) => {
        const life = (timeS * (0.49 + index % 4 * 0.17) + index * 0.618) % 1
        const angle = index * 2.3999
        const radial = 0.14 + (index % 5) * 0.092
        return (
          <mesh key={index} position={[Math.cos(angle + life) * radial, height * life + 0.14, Math.sin(angle + life) * radial]}>
            <sphereGeometry args={[0.018 + 0.039 * life, 9, 7]} />
            <meshPhysicalMaterial color="#d6f4f8" roughness={0.14} metalness={0.2} transparent opacity={0.22 + life * 0.36} depthWrite={false} />
          </mesh>
        )
      })}
    </group>
  )
}

function Steam({ timeS, active }: { timeS: number; active: boolean }) {
  const texture = useMemo(() => paintedTexture(128, 128, (context) => {
    const plume = context.createRadialGradient(64, 65, 6, 64, 65, 63)
    plume.addColorStop(0, '#dde7ebbb')
    plume.addColorStop(0.4, '#d8e6ed77')
    plume.addColorStop(1, '#d8e6ed00')
    context.fillStyle = plume
    context.fillRect(0, 0, 128, 128)
  }), [])
  useEffect(() => () => texture.dispose(), [texture])

  if (!active) return null
  return (
    <group>
      {Array.from({ length: 9 }, (_, index) => {
        const life = (timeS * 0.48 + index / 9) % 1
        const width = 0.17 + life * 0.88
        const x = Math.sin(life * 3.1 + index * 2.4) * (0.10 + 0.32 * life) - life * 0.27
        return (
          <sprite key={index} position={[x, 1.17 + life * 1.57, -0.05 + Math.sin(index * 4) * 0.2]} scale={[width, width * 1.18, 1]}>
            <spriteMaterial map={texture} opacity={Math.sin(Math.PI * life) * 0.58} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        )
      })}
    </group>
  )
}

function Heater({ running, power }: { running: boolean; power: number }) {
  return (
    <group position={[-0.67, 0.21, -0.18]}>
      <RoundedBox args={[2.55, 0.38, 2.25]} radius={0.09} smoothness={4} position={[0, 0.19, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#42494a" metalness={0.66} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.396, 0]} receiveShadow>
        <cylinderGeometry args={[0.96, 0.98, 0.06, 64]} />
        <meshPhysicalMaterial color="#282421" roughness={0.24} metalness={0.61} clearcoat={0.79} />
      </mesh>
      {[0.75, 0.84, 0.91].map((radius) => (
        <mesh key={radius} position={[0, 0.428, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.012, 9, 64]} />
          <meshStandardMaterial color="#a86336" metalness={0.69} roughness={0.45} emissive="#f43d0a" emissiveIntensity={running ? power / 950 * 0.94 : 0.06} />
        </mesh>
      ))}
      <mesh position={[0.9, 0.19, 1.164]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.123, 0.132, 0.11, 24]} />
        <meshStandardMaterial color="#929794" roughness={0.38} metalness={0.81} />
      </mesh>
      <mesh position={[0.51, 0.192, 1.127]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <meshBasicMaterial color={running ? '#ff8e40' : '#623c29'} toneMapped={false} />
      </mesh>
    </group>
  )
}

function PhaseChange({ sample, values, timeS }: BenchSceneProps<ReturnType<typeof heatingSample>>) {
  const waterHeight = values.mass / 0.2 * sample.waterFraction * 1.02
  const heating = timeS > 0 && sample.phase !== 'Dampf'
  return (
    <group>
      <InstrumentBase width={4.92} depth={2.72} />
      <Heater running={heating} power={values.power} />
      <group position={[-0.67, 0.65, -0.18]}>
        <GlassVessel radius={0.82} height={1.49} />
        <Liquid radius={0.743} height={waterHeight} color="#61a8c8" />
        <Ice amount={values.mass * sample.iceFraction} waterHeight={waterHeight} />
        {sample.phase === 'Sieden' && <Bubbles timeS={timeS} height={waterHeight} />}
        <Steam timeS={timeS} active={sample.phase === 'Sieden' || sample.phase === 'Dampf'} />
      </group>
      <ProbeStand position={[1.02, 0.21, -0.44]} armLength={-1.69} height={2.68} immersion={1.96} />
      <Lead points={probeLead} />
      <TemperatureDisplay label="Temperatur" temperatureC={sample.temperatureC} position={[1.38, 0.51, 0.92]} rotation={0.18} color="#a8e4df" />
    </group>
  )
}

export const phaseDefinition: BenchDefinition<ReturnType<typeof heatingSample>> = {
  parameters: [
    { key: 'mass', label: 'Masse der Probe', symbol: 'm', initial: 0.12, min: 0.06, max: 0.2, step: 0.01, unit: 'kg' },
    { key: 'temperature', label: 'Starttemperatur', symbol: 'T₀', initial: -20, min: -40, max: 0, step: 1, unit: '°C' },
    { key: 'power', label: 'Heizleistung', symbol: 'P', initial: 450, min: 250, max: 950, step: 25, unit: 'W' },
  ],
  duration: (values) => heatingMilestones(heatingInput(values)).durationS,
  secondsPerPlaybackSecond: HEATING_SECONDS_PER_LAB_SECOND,
  sample: (values, timeS) => heatingSample(heatingInput(values), timeS),
  readings: (sample) => [
    { label: 'Zustand', value: sample.phase },
    { label: 'Temperatur', value: sample.temperatureC, unit: '°C', digits: 1 },
    { label: 'Zugeführte Wärme', value: sample.heatJ / 1000, unit: 'kJ' },
    { label: 'Heizdauer', value: sample.physicalTimeS / 60, unit: 'min' },
    { label: 'Eisanteil', value: sample.iceFraction * 100, unit: '%', digits: 0 },
    { label: 'Flüssiganteil', value: sample.waterFraction * 100, unit: '%', digits: 0 },
    { label: 'Verdampfter Anteil', value: sample.vaporFraction * 100, unit: '%', digits: 0 },
  ],
  Scene: PhaseChange,
  graphs: [
    { label: 'Temperatur', unit: '°C', value: (sample) => sample.temperatureC, color: '#84d8f0' },
    { label: 'Zugeführte Wärme', unit: 'kJ', value: (sample) => sample.heatJ / 1000, color: '#f7af71' },
  ],
  notes: [
    'Starte die Heizplatte und verfolge die Temperaturkurve. Bei 1 atm schmilzt Eis bei 0 °C und Wasser siedet bei 100 °C.',
    'Außerhalb der Plateaus verändert Q = m · c · ΔT die Temperatur. Auf den Plateaus verändert Q = m · L den Anteil der jeweiligen Phase.',
    `Eine Laborsekunde entspricht ${HEATING_SECONDS_PER_LAB_SECOND} Heizsekunden. Im idealen Modell geht die Heizleistung vollständig in die Probe. Die Dampfwolke veranschaulicht die Verdampfung.`,
  ],
  camera: { position: [4.3, 4, 8.4], target: [0, 1.45, 0], fov: 34 },
}
