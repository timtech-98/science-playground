import type { BenchDefinition } from '../../lab/benchTypes'
import { describeAtom } from '../../physics/chemistry'
import { Inscription, Plate, Rod } from './objects'
import type { Point3 } from './objects'

const goldenAngle = Math.PI * (3 - Math.sqrt(5))
const capacities = [2, 8, 8, 2]
const shellTilts: Point3[] = [[-0.1, 0.12, 0], [0.54, -0.20, 0.1], [-0.48, 0.52, -0.16], [0.18, -0.63, 0.21]]

function nucleonPosition(index: number, total: number): Point3 {
  if (total === 1) return [0, 0, 0]
  const cosine = 1 - 2 * (index + 0.5) / total
  const sine = Math.sqrt(1 - cosine * cosine)
  const radius = Math.min(0.6, 0.16 * Math.cbrt(total)) * Math.cbrt((index + 0.5) / total)
  const angle = index * goldenAngle
  return [Math.cos(angle) * sine * radius, cosine * radius, Math.sin(angle) * sine * radius]
}

function AtomApparatus({ sample }: { sample: ReturnType<typeof describeAtom> }) {
  const { protons, neutrons, electrons, element, massNumber, charge } = sample
  const occupiedShells = capacities.map((capacity, index) => {
    const inner = capacities.slice(0, index).reduce((sum, count) => sum + count, 0)
    return Math.max(0, Math.min(capacity, electrons - inner))
  })
  const particles = protons + neutrons

  return (
    <group>
      <Plate width={4.9} depth={2.5} />
      <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.44, 1.56, 0.17, 56]} />
        <meshStandardMaterial color="#242d3b" metalness={0.72} roughness={0.33} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
        <torusGeometry args={[1.32, 0.022, 10, 64]} />
        <meshStandardMaterial color="#b49765" metalness={0.9} roughness={0.27} />
      </mesh>
      <Rod start={[0, 0.34, -0.48]} end={[0, 1.94, -0.48]} radius={0.061} color="#b19769" />
      <Rod start={[0, 1.94, -0.48]} end={[0, 1.94, 0]} radius={0.031} />
      <group position={[0, 1.94, 0]}>
        {Array.from({ length: particles }, (_, index) => (
          <mesh key={index} position={nucleonPosition(index, particles)} castShadow>
            <sphereGeometry args={[0.13, 16, 12]} />
            <meshPhysicalMaterial color={Math.floor((index + 1) * protons / particles) !== Math.floor(index * protons / particles) ? '#c64840' : '#8796ab'} roughness={0.28} clearcoat={0.65} metalness={0.21} />
          </mesh>
        ))}
        {occupiedShells.map((count, index) => count > 0 && (
          <group key={index} rotation={shellTilts[index]}>
            <mesh>
              <torusGeometry args={[0.82 + index * 0.23, 0.013, 8, 80]} />
              <meshStandardMaterial color="#6f90ac" metalness={0.78} roughness={0.28} />
            </mesh>
            {Array.from({ length: count }, (_, electron) => {
              const theta = electron * 2 * Math.PI / count + index * 0.7 + 0.4
              const radius = 0.82 + index * 0.23
              return (
                <mesh key={electron} position={[Math.cos(theta) * radius, Math.sin(theta) * radius, 0]} castShadow>
                  <sphereGeometry args={[0.082, 14, 10]} />
                  <meshPhysicalMaterial color="#4389dc" emissive="#225283" emissiveIntensity={0.23} metalness={0.23} roughness={0.24} clearcoat={0.72} />
                </mesh>
              )
            })}
          </group>
        ))}
      </group>
      <Inscription text={`${element.symbol}-${massNumber}  ·  Ladung ${charge > 0 ? '+' : ''}${charge}`} position={[0, 0.34, 1.28]} width={2.45} height={0.32} />
    </group>
  )
}

export const atomDefinition: BenchDefinition<ReturnType<typeof describeAtom>> = {
  parameters: [
    { key: 'protons', label: 'Protonen', initial: 6, min: 1, max: 20, step: 1, symbol: 'p' },
    { key: 'neutrons', label: 'Neutronen', initial: 6, min: 0, max: 30, step: 1, symbol: 'n' },
    { key: 'electrons', label: 'Elektronen', initial: 6, min: 0, max: 20, step: 1, symbol: 'e' },
  ],
  sample: (values) => describeAtom(values.protons, values.neutrons, values.electrons),
  readings: ({ element, massNumber, charge }) => [
    { label: 'Element', value: element.name },
    { label: 'Ordnungszahl', value: element.atomicNumber, digits: 0 },
    { label: 'Isotop', value: `${element.symbol}-${massNumber}` },
    { label: 'Ladung', value: `${charge > 0 ? '+' : ''}${charge}`, unit: 'e' },
    { label: 'Teilchen', value: charge > 0 ? 'Kation' : charge < 0 ? 'Anion' : 'Neutrales Atom' },
  ],
  Scene: AtomApparatus,
  camera: { position: [3.4, 3.65, 8.1], target: [0, 1.55, 0] },
  notes: [
    'Das vereinfachte Schalenmodell zeigt Protonen in Rot, Neutronen in Grau und Elektronen in Blau. Die gezeichneten Ringe und Abstände sind schematisch.',
    'Die Protonenzahl Z bestimmt das Element. Die Massenzahl A ist die Summe aus Protonen und Neutronen. Die Ladungszahl ergibt sich aus Protonenzahl minus Elektronenzahl.',
    'Der Baukasten erlaubt Kombinationen für die ersten 20 Elemente. Die Stabilität dieser Kombinationen liegt außerhalb des Modells.',
  ],
}
