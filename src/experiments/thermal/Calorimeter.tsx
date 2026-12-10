import { RoundedBox } from '@react-three/drei'
import type { BenchDefinition, BenchSceneProps, BenchValues } from '../../lab/benchTypes'
import { CALORIMETER_DURATION_S, calorimeterSample, THERMAL_MATERIALS } from '../../physics/thermal'
import type { ThermalMaterial } from '../../physics/thermal'
import { GlassVessel, InstrumentBase, Lead, Liquid, ProbeStand, TemperatureDisplay } from './ThermalHardware'

const probeAColor = '#f3b980'
const probeBColor = '#83d1eb'
const materialOptions = THERMAL_MATERIALS.map(({ label }, value) => ({ label, value }))

function materialAt(index: number) {
  return THERMAL_MATERIALS[index] ?? THERMAL_MATERIALS[0]
}

function sampleCalorimeter(values: BenchValues, timeS: number) {
  const materialA = materialAt(values.materialA)
  const materialB = materialAt(values.materialB)
  return calorimeterSample(
    { massKg: values.massA, temperatureC: values.temperatureA, specificHeat: materialA.specificHeat },
    { massKg: values.massB, temperatureC: values.temperatureB, specificHeat: materialB.specificHeat },
    timeS,
  )
}

function SampleVessel({ positionX, material, massKg }: { positionX: number; material: ThermalMaterial; massKg: number }) {
  const density = material.id === 'aluminum' ? 2.7 : material.id === 'copper' ? 8.96 : 7.87
  const blockSize = 1.4 * Math.cbrt(massKg / density)

  return (
    <group position={[positionX, 0.35, -0.15]}>
      <mesh position={[0, -0.075, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.82, 0.87, 0.15, 56]} />
        <meshStandardMaterial color="#716450" roughness={0.37} metalness={0.83} />
      </mesh>
      <mesh position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.79, 0.021, 9, 62]} />
        <meshStandardMaterial color="#be9a65" roughness={0.38} metalness={0.83} />
      </mesh>
      <GlassVessel radius={0.73} height={1.45} />
      {material.id === 'water' ? (
        <Liquid radius={0.658} height={massKg / 0.6 * 1.04} color={material.color} />
      ) : (
        <RoundedBox args={[blockSize * 1.28, blockSize, blockSize * 0.87]} radius={0.028} smoothness={3} position={[0, 0.093 + blockSize / 2, 0]} rotation={[0, -0.24, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={material.color} roughness={0.33} metalness={0.86} />
        </RoundedBox>
      )}
    </group>
  )
}

const leadA: [number, number, number][] = [[-1.47, 2.13, -0.44], [-1.85, 1.96, -0.64], [-2.33, 1.04, -0.69], [-2.16, 0.29, 0.38], [-1.56, 0.44, 0.85]]
const leadB: [number, number, number][] = [[1.47, 2.13, -0.44], [1.88, 1.88, -0.66], [2.31, 0.85, -0.71], [2.1, 0.29, 0.38], [1.55, 0.44, 0.85]]

function Calorimeter({ sample, values }: BenchSceneProps<ReturnType<typeof sampleCalorimeter>>) {
  const materialA = materialAt(values.materialA)
  const materialB = materialAt(values.materialB)
  return (
    <group>
      <InstrumentBase width={5.82} depth={2.78} />
      <RoundedBox args={[3.12, 0.14, 0.39]} radius={0.034} smoothness={3} position={[0, 0.291, -0.13]} castShadow receiveShadow>
        <meshStandardMaterial color="#af7346" roughness={0.36} metalness={0.81} />
      </RoundedBox>
      <RoundedBox args={[0.58, 0.19, 0.51]} radius={0.04} smoothness={3} position={[0, 0.36, -0.13]} castShadow>
        <meshStandardMaterial color="#444e52" roughness={0.37} metalness={0.71} />
      </RoundedBox>
      <mesh position={[0, 0.463, -0.13]}>
        <cylinderGeometry args={[0.11, 0.12, 0.024, 32]} />
        <meshStandardMaterial color="#b3c9aa" roughness={0.41} metalness={0.38} />
      </mesh>
      <SampleVessel positionX={-1.47} material={materialA} massKg={values.massA} />
      <SampleVessel positionX={1.47} material={materialB} massKg={values.massB} />
      <ProbeStand position={[-2.38, 0.21, -0.44]} armLength={0.91} height={1.98} immersion={1.48} />
      <ProbeStand position={[2.38, 0.21, -0.44]} armLength={-0.91} height={1.98} immersion={1.48} />
      <Lead points={leadA} />
      <Lead points={leadB} />
      <TemperatureDisplay label={`A · ${materialA.label}`} temperatureC={sample.temperatureAC} position={[-1.47, 0.49, 1.01]} color={probeAColor} rotation={0.14} />
      <TemperatureDisplay label={`B · ${materialB.label}`} temperatureC={sample.temperatureBC} position={[1.47, 0.49, 1.01]} color={probeBColor} rotation={0.14} />
    </group>
  )
}

export const calorimeterDefinition: BenchDefinition<ReturnType<typeof sampleCalorimeter>> = {
  parameters: [
    { key: 'materialA', label: 'Material A', initial: 1, min: 0, max: 3, step: 1, options: materialOptions },
    { key: 'massA', label: 'Masse A', symbol: 'mₐ', initial: 0.2, min: 0.05, max: 0.6, step: 0.01, unit: 'kg' },
    { key: 'temperatureA', label: 'Starttemperatur A', symbol: 'Tₐ', initial: 80, min: 5, max: 95, step: 1, unit: '°C' },
    { key: 'materialB', label: 'Material B', initial: 0, min: 0, max: 3, step: 1, options: materialOptions },
    { key: 'massB', label: 'Masse B', symbol: 'mᵦ', initial: 0.3, min: 0.05, max: 0.6, step: 0.01, unit: 'kg' },
    { key: 'temperatureB', label: 'Starttemperatur B', symbol: 'Tᵦ', initial: 20, min: 5, max: 95, step: 1, unit: '°C' },
  ],
  duration: () => CALORIMETER_DURATION_S,
  sample: sampleCalorimeter,
  readings: (sample, values) => [
    { label: 'Temperatur A', value: sample.temperatureAC, unit: '°C' },
    { label: 'Temperatur B', value: sample.temperatureBC, unit: '°C' },
    { label: 'Mischtemperatur', value: sample.equilibriumC, unit: '°C' },
    { label: 'Wärme an A', value: sample.heatToAJ / 1000, unit: 'kJ' },
    { label: 'Wärme an B', value: sample.heatToBJ / 1000, unit: 'kJ' },
    { label: 'Wärmekapazität A', value: values.massA * materialAt(values.materialA).specificHeat, unit: 'J/K', digits: 0 },
    { label: 'Wärmekapazität B', value: values.massB * materialAt(values.materialB).specificHeat, unit: 'J/K', digits: 0 },
  ],
  Scene: Calorimeter,
  graphs: [
    { label: 'Temperatur A', unit: '°C', value: (sample) => sample.temperatureAC, color: probeAColor },
    { label: 'Temperatur B', unit: '°C', value: (sample) => sample.temperatureBC, color: probeBColor },
  ],
  notes: [
    'Wähle für beide Proben Material, Masse und Starttemperatur. Beim Start überträgt die Wärmebrücke Energie von der wärmeren zur kälteren Probe.',
    'Im isolierten Modell ist die abgegebene Wärme gleich der aufgenommenen Wärme. Mit C = m · c ergibt sich die Mischtemperatur (CₐTₐ + CᵦTᵦ) / (Cₐ + Cᵦ).',
    'Ein positives Q steht für aufgenommene Wärme. Der zeitliche Verlauf verwendet eine angenommene Zeitkonstante von 1,6 s. Die Rechnung berücksichtigt konstante Wärmekapazitäten und ideal isolierte Proben.',
  ],
  camera: { position: [4.8, 3.8, 9.5], target: [0, 1.11, 0], fov: 34 },
}
