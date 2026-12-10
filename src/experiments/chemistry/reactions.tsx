import { RoundedBox } from '@react-three/drei'
import type { BenchDefinition, BenchSceneProps } from '../../lab/benchTypes'
import { measureReaction, reactions } from '../../physics/chemistry'
import type { ChemicalSpecies } from '../../physics/chemistry'
import { Inscription, Model, Plate, Rod } from './objects'
import type { Point3 } from './objects'
import './chemistry.css'

type ReactionSample = ReturnType<typeof measureReaction>
const positions = [-2.24, -0.89, 0.89, 2.24]
const coefficientKeys = ['reactantA', 'reactantB', 'productA', 'productB'] as const

function SpeciesModel({ species }: { species: ChemicalSpecies }) {
  const symbols = Object.entries(species.composition).flatMap(([symbol, count]) => Array<string>(count).fill(symbol))
  const atoms = symbols.map((symbol, index) => {
    if (index === 0) return { symbol, position: [0, 0.2, 0] as Point3 }
    const angle = (index - 1) * Math.PI * 2 / (symbols.length - 1)
    const position: Point3 = [Math.cos(angle) * 0.65, -0.13, Math.sin(angle) * 0.57]
    return { symbol, position }
  })
  return <Model atoms={atoms} scale={0.7} />
}

function ReactionApparatus({ sample }: { sample: ReactionSample }) {
  return (
    <group>
      <Plate width={6.3} depth={2.4} />
      {[-2.55, 2.55].map((x) => <Rod key={x} start={[x, 0.2, -0.72]} end={[x, 2.45, -0.72]} radius={0.062} color="#ad946a" />)}
      <RoundedBox args={[5.75, 0.72, 0.12]} position={[0, 2.39, -0.66]} radius={0.048} smoothness={3} castShadow>
        <meshStandardMaterial color="#253544" metalness={0.69} roughness={0.32} />
      </RoundedBox>
      <Inscription text={sample.equation} position={[0, 2.39, -0.59]} width={5.4} height={0.56} color={sample.balanced ? '#b2e7c7' : '#e4eaf1'} />
      {sample.species.map((species, index) => (
        <group position={[positions[index], 0, 0.1]} key={index}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.51, 0.57, 0.16, 32]} />
            <meshStandardMaterial color={index < 2 ? '#4b6c87' : '#7a6748'} metalness={0.68} roughness={0.40} />
          </mesh>
          <Rod start={[0, 0.33, 0]} end={[0, 0.92, 0]} radius={0.045} />
          <group position={[0, 1.1, 0]}>
            <SpeciesModel species={species} />
          </group>
          <Inscription text={`${sample.coefficients[index]} × ${species.formula}`} position={[0, 0.39, 0.64]} width={1.20} height={0.28} />
        </group>
      ))}
    </group>
  )
}

const amountFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 })

function AtomBalance({ sample }: BenchSceneProps<ReactionSample>) {
  const { ratios } = sample
  return (
    <div className="chem-control chem-balance">
      <table>
        <caption>Atombilanz</caption>
        <thead><tr><th scope="col">Element</th><th scope="col">Edukte</th><th scope="col">Produkte</th></tr></thead>
        <tbody>{sample.atoms.map(({ symbol, reactants, products }) => (
          <tr key={symbol} data-mismatch={reactants !== products || undefined}>
            <th scope="row">{symbol}</th><td>{reactants}</td><td>{products}</td>
          </tr>
        ))}</tbody>
      </table>
      {ratios && <p>Stoffmengen nach der ausgeglichenen Gleichung. {sample.species.map(({ formula }, index) => `${formula} ${amountFormat.format(ratios[index])} mol`).join(' · ')}</p>}
    </div>
  )
}

export const reactionDefinition: BenchDefinition<ReactionSample> = {
  parameters: [
    { key: 'reaction', label: 'Reaktion', initial: 0, min: 0, max: reactions.length - 1, step: 1,
      options: reactions.map(({ name }, index) => ({ value: index, label: name })) },
    ...coefficientKeys.map((key, index) => ({ key, label: ['Erstes Edukt', 'Zweites Edukt', 'Erstes Produkt', 'Zweites Produkt'][index], initial: 1, min: 1, max: 6, step: 1 })),
    { key: 'amount', label: 'Stoffmenge des ersten Edukts', initial: 1, min: 0.1, max: 5, step: 0.1, unit: 'mol' },
  ],
  sample: (values) => measureReaction(reactions[values.reaction], [values.reactantA, values.reactantB, values.productA, values.productB], values.amount),
  readings: (sample) => [
    { label: 'Atombilanz', value: sample.balanced ? 'Ausgeglichen' : 'Ungleich' },
    { label: 'Gleichung', value: sample.equation },
    { label: 'Bedarf an ' + sample.reaction.reactants[1].formula, value: sample.ratios?.[1] ?? '—', unit: 'mol', digits: 3 },
    { label: 'Ausbeute an ' + sample.reaction.products[0].formula, value: sample.ratios?.[2] ?? '—', unit: 'mol', digits: 3 },
  ],
  Scene: ReactionApparatus,
  Controls: AtomBalance,
  camera: { position: [2.7, 3.8, 9.6], target: [0, 1.5, 0], fov: 40 },
  notes: [
    'Wähle eine Reaktion und ändere die vier Koeffizienten. Die beiden linken Modelle stehen für die Edukte, die beiden rechten für die Produkte.',
    'Eine Gleichung ist ausgeglichen, wenn für jedes Element links und rechts gleich viele Atome vorkommen. Die Koeffizienten bestimmen dann die Stoffmengenverhältnisse bei vollständigem Umsatz.',
    'Die Kugelanordnung auf den Ständern zeigt die Zusammensetzung einer Formeleinheit schematisch.',
  ],
}
