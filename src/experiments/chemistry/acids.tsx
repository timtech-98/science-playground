import { DoubleSide } from 'three'
import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { measureTitration, TITRATION_SECONDS } from '../../physics/chemistry'
import { Inscription, Plate, Rod } from './objects'

type TitrationSample = ReturnType<typeof measureTitration>
const beakerX = 0.38
const beakerZ = 0.15
const beakerBottom = 0.23
const glassColor = '#cbe8f7'
const liquidHeight = (volumeMl: number) => volumeMl * 1.05 / 300

function Beaker({ sample }: { sample: TitrationSample }) {
  const height = liquidHeight(sample.volumeMl)
  const liquidRadius = 0.573

  return (
    <group position={[beakerX, beakerBottom, beakerZ]}>
      <mesh position={[0, 0.59, 0]} renderOrder={5}>
        <cylinderGeometry args={[0.623, 0.607, 1.18, 64, 1, true]} />
        <meshPhysicalMaterial color={glassColor} metalness={0.07} roughness={0.10} clearcoat={1} transparent opacity={0.22} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <cylinderGeometry args={[0.61, 0.595, 0.052, 64]} />
        <meshPhysicalMaterial color="#a0b7c2" roughness={0.15} metalness={0.16} transparent opacity={0.53} />
      </mesh>
      <mesh position={[0, 1.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.025, 12, 64]} />
        <meshPhysicalMaterial color="#b6d9e9" roughness={0.14} metalness={0.20} clearcoat={1} />
      </mesh>
      <mesh position={[0, height / 2 + 0.023, 0]} scale={[1, height, 1]}>
        <cylinderGeometry args={[liquidRadius, liquidRadius, 1, 64]} />
        <meshPhysicalMaterial color={sample.indicator.color} emissive={sample.indicator.color} emissiveIntensity={0.095} roughness={0.16} clearcoat={0.86} clearcoatRoughness={0.08} />
      </mesh>
      {[50, 100, 150, 200, 250, 300].map((volume) => (
        <group key={volume} position={[0.06, 0.023 + liquidHeight(volume), 0.626]}>
          <mesh position={[-0.069, 0, 0]}>
            <planeGeometry args={[0.17, 0.009]} />
            <meshBasicMaterial color="#e8f4f6" toneMapped={false} />
          </mesh>
          <Inscription text={String(volume)} position={[0.11, 0, 0.002]} width={0.21} height={0.094} />
        </group>
      ))}
    </group>
  )
}

function TitrationStand({ sample, timeS, values }: BenchSceneProps<TitrationSample>) {
  const tubeZ = beakerZ
  const reservoirHeight = Math.max(0, values.baseVolume - sample.addedBaseMl) / 150 * 1.36
  const surface = beakerBottom + 0.023 + liquidHeight(sample.volumeMl)
  const dropHeight = 1.62 - (timeS * 3.6 % 1) * (1.62 - surface)
  const adding = values.baseVolume > 0 && timeS > 0 && timeS < TITRATION_SECONDS

  return (
    <group>
      <Plate width={5.65} depth={2.4} />
      <mesh position={[-1.62, 0.25, tubeZ]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.5, 0.15, 36]} />
        <meshStandardMaterial color="#333b42" metalness={0.82} roughness={0.35} />
      </mesh>
      <Rod start={[-1.62, 0.3, tubeZ]} end={[-1.62, 3.08, tubeZ]} radius={0.073} color="#a9a8a3" />
      <Rod start={[-1.62, 2.52, tubeZ]} end={[beakerX, 2.52, tubeZ]} radius={0.052} color="#af9564" />
      <Rod start={[-1.62, 2.52, tubeZ]} end={[-0.85, 2.02, tubeZ]} radius={0.037} color="#8d969d" />
      <mesh position={[-1.62, 2.52, tubeZ]}>
        <sphereGeometry args={[0.15, 20, 14]} />
        <meshStandardMaterial color="#ba965f" metalness={0.83} roughness={0.32} />
      </mesh>
      <group position={[beakerX, 0, tubeZ]}>
        <mesh position={[0, 2.47, 0]} renderOrder={6}>
          <cylinderGeometry args={[0.114, 0.114, 1.48, 32, 1, true]} />
          <meshPhysicalMaterial color={glassColor} roughness={0.08} metalness={0.10} clearcoat={1} transparent opacity={0.32} depthWrite={false} side={DoubleSide} />
        </mesh>
        {reservoirHeight > 0 && <mesh position={[0, 1.77 + reservoirHeight / 2, 0]} scale={[1, reservoirHeight, 1]}>
          <cylinderGeometry args={[0.083, 0.083, 1, 24]} />
          <meshPhysicalMaterial color="#7eaccc" roughness={0.16} clearcoat={0.82} />
        </mesh>}
        {[1.77, 2.52, 3.21].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.116, 0.016, 10, 36]} />
            <meshStandardMaterial color="#b1bfc7" metalness={0.78} roughness={0.25} />
          </mesh>
        ))}
        <Rod start={[-0.19, 1.77, 0.025]} end={[0.19, 1.77, 0.025]} radius={0.043} color="#bb9660" />
        <Rod start={[0, 1.76, 0]} end={[0, 1.64, 0]} radius={0.025} />
        {adding && (
          <mesh position={[0, dropHeight, 0]} scale={[1, 1.45, 1]}>
            <sphereGeometry args={[0.041, 14, 10]} />
            <meshPhysicalMaterial color="#90c1dd" roughness={0.12} clearcoat={1} />
          </mesh>
        )}
      </group>
      <Beaker sample={sample} />
      <Inscription text="HCl + NaOH" position={[0, 0.31, 1.206]} width={2.24} height={0.27} />
    </group>
  )
}

const concentrationFormat = new Intl.NumberFormat('de-DE', { notation: 'scientific', maximumSignificantDigits: 3 })

export const acidDefinition: BenchDefinition<TitrationSample> = {
  parameters: [
    { key: 'acidVolume', label: 'Salzsäurevolumen', initial: 50, min: 25, max: 150, step: 1, unit: 'mL' },
    { key: 'acidConcentration', label: 'HCl-Konzentration', initial: 0.01, min: 0.001, max: 0.1, step: 0.001, unit: 'mol/L' },
    { key: 'baseVolume', label: 'Zugabe Natronlauge', initial: 75, min: 0, max: 150, step: 1, unit: 'mL' },
    { key: 'baseConcentration', label: 'NaOH-Konzentration', initial: 0.01, min: 0.001, max: 0.1, step: 0.001, unit: 'mol/L' },
  ],
  duration: ({ baseVolume }) => baseVolume > 0 ? TITRATION_SECONDS : 0,
  sample: (values, timeS) => measureTitration(values.acidConcentration, values.acidVolume, values.baseConcentration,
    values.baseVolume * Math.max(0, Math.min(1, timeS / TITRATION_SECONDS))),
  readings: (sample) => [
    { label: 'pH-Wert', value: sample.ph, digits: 2 },
    { label: 'Indikator', value: sample.indicator.label },
    { label: 'Natronlauge zugegeben', value: sample.addedBaseMl, unit: 'mL', digits: 1 },
    { label: 'Gesamtvolumen', value: sample.volumeMl, unit: 'mL', digits: 1 },
    { label: 'Oxonium', value: concentrationFormat.format(sample.hydronium), unit: 'mol/L' },
  ],
  Scene: TitrationStand,
  graphs: [{ label: 'pH-Wert', unit: 'pH', value: (sample) => sample.ph, color: '#83caaa' }],
  camera: { position: [3.95, 3.6, 8.8], target: [0, 1.58, 0], fov: 39 },
  notes: [
    'Starte die Zugabe oder fahre mit der Zeitachse zu einem Messpunkt. Bromthymolblau erscheint unter pH 6 gelb, im Übergangsbereich grün und ab ungefähr pH 7,6 blau.',
    'Salzsäure und Natronlauge reagieren im Verhältnis 1 : 1. Bei gleichen Stoffmengen liegt der Äquivalenzpunkt in diesem Modell bei pH 7.',
    'Die Rechnung verwendet ideale verdünnte Lösungen bei 25 °C, vollständige Dissoziation und das Ionenprodukt des Wassers. Der pH-Wert ist der negative dekadische Logarithmus der Oxoniumionenkonzentration im Modell.',
  ],
}
