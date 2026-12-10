import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { measureMolecule, moleculeElements, moleculeExamples } from '../../physics/chemistry'
import { Inscription, Model, Plate, Rod } from './objects'
import type { Point3 } from './objects'
import './chemistry.css'

const tetrahedron: Point3[] = [[0.56, 0.56, 0.56], [-0.56, -0.56, 0.56], [-0.56, 0.56, -0.56], [0.56, -0.56, -0.56]]
const halfWaterAngle = 104.5 * Math.PI / 360
const water: Point3[] = [
  [Math.sin(halfWaterAngle) * 0.96, -Math.cos(halfWaterAngle) * 0.96, 0],
  [-Math.sin(halfWaterAngle) * 0.96, -Math.cos(halfWaterAngle) * 0.96, 0],
]
const ammoniaRadius = 0.77
const ammoniaCosine = Math.cos(106.7 * Math.PI / 180)
const ammoniaHeight = ammoniaRadius * Math.sqrt((0.5 + ammoniaCosine) / (1 - ammoniaCosine))
const ammonia: Point3[] = Array.from({ length: 3 }, (_, index) => {
  const angle = index * 2 * Math.PI / 3
  return [Math.cos(angle) * ammoniaRadius, -ammoniaHeight, Math.sin(angle) * ammoniaRadius]
})

type MoleculeSample = ReturnType<typeof measureMolecule>

interface AtomicModel {
  atoms: readonly { symbol: string; position: Point3 }[]
  bonds?: readonly (readonly [number, number])[]
}

function makeModel(center: string, outer: string, points: readonly Point3[]): AtomicModel {
  return {
    atoms: [{ symbol: center, position: [0, 0, 0] }, ...points.map((position) => ({ symbol: outer, position }))],
    bonds: points.map((_, index) => [0, index + 1]),
  }
}

const exampleModels: readonly AtomicModel[] = [
  makeModel('O', 'H', water),
  makeModel('C', 'H', tetrahedron),
  makeModel('C', 'O', [[-0.98, 0, 0], [0.98, 0, 0]]),
  makeModel('N', 'H', ammonia),
  makeModel('O', 'O', [[0.74, 0, 0]]),
  makeModel('N', 'N', [[0.74, 0, 0]]),
  makeModel('H', 'H', [[0.52, 0, 0]]),
]

function MoleculeApparatus({ sample }: { sample: MoleculeSample }) {
  const example = exampleModels[sample.exampleIndex]
  const symbols = moleculeElements.flatMap((symbol) => Array<string>(sample.counts[symbol]).fill(symbol))
  const inventory = symbols.map((symbol, index) => {
    const columns = Math.min(symbols.length, 6)
    const position: Point3 = [(index % 6 - (columns - 1) / 2) * 0.73, 0.56 + Math.floor(index / 6) * 0.61, 0]
    return { symbol, position }
  })

  return (
    <group>
      <Plate width={5.3} depth={2.3} />
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.42, 1.48, 0.12, 56]} />
        <meshStandardMaterial color="#223443" metalness={0.55} roughness={0.36} />
      </mesh>
      {example ? (
        <>
          <Rod start={[0, 0.27, -0.37]} end={[0, 1.58, -0.37]} radius={0.064} color="#a78a5e" />
          <Rod start={[0, 1.58, -0.37]} end={[0, 1.58, 0]} radius={0.035} />
          <group position={[sample.exampleIndex >= 4 ? -0.45 : 0, 1.58, 0]} rotation={[0.06, 0.12, -0.03]}>
            <Model {...example} scale={1.25} />
          </group>
        </>
      ) : <Model atoms={inventory} />}
      <Inscription text={sample.formula || 'Atome auswählen'} position={[0, 0.36, 1.16]} width={2.25} height={0.36} />
    </group>
  )
}

function MoleculePresets({ sample, setValue }: BenchSceneProps<MoleculeSample>) {
  return (
    <div className="lab-parameter chem-control">
      <label htmlFor="chem-molecule-preset">Molekülbeispiel</label>
      <select id="chem-molecule-preset" value={sample.exampleIndex} onChange={(event) => {
        const example = moleculeExamples[Number(event.currentTarget.value)]
        if (example) moleculeElements.forEach((symbol) => setValue(symbol, example.counts[symbol]))
      }}>
        <option value={-1} disabled>Eigene Zusammensetzung</option>
        {moleculeExamples.map(({ name, formula }, index) => <option value={index} key={formula}>{name} ({formula})</option>)}
      </select>
    </div>
  )
}

const moleculeLabels = { C: 'Kohlenstoff', H: 'Wasserstoff', N: 'Stickstoff', O: 'Sauerstoff' }
const particleFormat = new Intl.NumberFormat('de-DE', { notation: 'scientific', maximumSignificantDigits: 4 })

export const moleculeDefinition: BenchDefinition<MoleculeSample> = {
  parameters: [
    ...moleculeElements.map((symbol) => ({ key: symbol, label: moleculeLabels[symbol], symbol, initial: moleculeExamples[0].counts[symbol], min: 0, max: 6, step: 1 })),
    { key: 'mass', label: 'Probenmasse', symbol: 'm', initial: 18.02, min: 0.1, max: 100, step: 0.01, unit: 'g' },
    { key: 'volume', label: 'Lösungsvolumen', symbol: 'V', initial: 1, min: 0.1, max: 5, step: 0.1, unit: 'L' },
  ],
  sample: (values) => measureMolecule({ C: values.C, H: values.H, N: values.N, O: values.O }, values.mass, values.volume),
  readings: (sample) => [
    { label: 'Summenformel', value: sample.formula || '—' },
    { label: 'Molare Masse', value: sample.formula ? sample.molarMass : '—', unit: 'g/mol', digits: 3 },
    { label: 'Stoffmenge', value: sample.formula ? sample.amount : '—', unit: 'mol', digits: 4 },
    { label: 'Teilchenzahl', value: sample.formula ? particleFormat.format(sample.particles) : '—' },
    { label: 'Konzentration', value: sample.formula ? sample.concentration : '—', unit: 'mol/L', digits: 4 },
  ],
  Scene: MoleculeApparatus,
  Controls: MoleculePresets,
  camera: { position: [3.15, 3.7, 8.8], target: [0, 1.4, 0] },
  notes: [
    'Baue eine Summenformel aus Kohlenstoff, Wasserstoff, Stickstoff und Sauerstoff. Bei den Molekülbeispielen siehst du ein räumliches Kugel-Stab-Modell. Andere Kombinationen zeigt das Labor als lose Atome.',
    'Die molare Masse M ergibt sich aus den Atommassen und den Anzahlen in der Summenformel. Es gilt n = m / M, N = n · Nₐ und c = n / V.',
    'Die Konzentrationsrechnung setzt eine vollständig gelöste Probe voraus. Freie Kombinationen dienen zum Üben der Zusammensetzung.',
  ],
}
