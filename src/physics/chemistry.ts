import { elementByAtomicNumber, elements } from './chemistryElements'

export const AVOGADRO_CONSTANT = 6.02214076e23
export const WATER_ION_PRODUCT = 1e-14
export const TITRATION_SECONDS = 6

export function describeAtom(protons: number, neutrons: number, electrons: number) {
  const element = elementByAtomicNumber(protons)
  const massNumber = protons + neutrons
  const charge = protons - electrons
  return { element, massNumber, charge, protons, neutrons, electrons }
}

const subscriptDigits = '₀₁₂₃₄₅₆₇₈₉'

export function subscript(number: number) {
  return String(number).replace(/\d/g, (digit) => subscriptDigits[Number(digit)])
}

export const moleculeElements = ['C', 'H', 'N', 'O'] as const
export type MoleculeElement = typeof moleculeElements[number]
export type MoleculeCounts = Record<MoleculeElement, number>

export const moleculeExamples = [
  { name: 'Wasser', formula: 'H₂O', counts: { C: 0, H: 2, N: 0, O: 1 } },
  { name: 'Methan', formula: 'CH₄', counts: { C: 1, H: 4, N: 0, O: 0 } },
  { name: 'Kohlenstoffdioxid', formula: 'CO₂', counts: { C: 1, H: 0, N: 0, O: 2 } },
  { name: 'Ammoniak', formula: 'NH₃', counts: { C: 0, H: 3, N: 1, O: 0 } },
  { name: 'Sauerstoff', formula: 'O₂', counts: { C: 0, H: 0, N: 0, O: 2 } },
  { name: 'Stickstoff', formula: 'N₂', counts: { C: 0, H: 0, N: 2, O: 0 } },
  { name: 'Wasserstoff', formula: 'H₂', counts: { C: 0, H: 2, N: 0, O: 0 } },
] as const

const atomicWeights = Object.fromEntries(
  elements.filter(({ standardWeight }) => standardWeight !== undefined).map(({ symbol, standardWeight }) => [symbol, standardWeight]),
) as Readonly<Record<string, number>>

export function measureMolecule(counts: MoleculeCounts, sampleMassG: number, volumeL: number) {
  const exampleIndex = moleculeExamples.findIndex(({ counts: example }) => moleculeElements.every((symbol) => counts[symbol] === example[symbol]))
  const example = moleculeExamples[exampleIndex]
  const ordered = counts.C > 0 ? moleculeElements : (['H', 'C', 'N', 'O'] as const)
  const formula = example?.formula ?? ordered.filter((symbol) => counts[symbol] > 0).map((symbol) =>
    symbol + (counts[symbol] > 1 ? subscript(counts[symbol]) : ''),
  ).join('')
  const molarMass = moleculeElements.reduce((sum, symbol) => sum + counts[symbol] * atomicWeights[symbol], 0)
  const amount = molarMass > 0 ? sampleMassG / molarMass : 0

  return { counts, exampleIndex, formula, molarMass, amount, particles: amount * AVOGADRO_CONSTANT, concentration: amount / volumeL }
}

export interface ChemicalSpecies {
  formula: string
  composition: Readonly<Record<string, number>>
}

export interface ReactionCase {
  name: string
  reactants: readonly [ChemicalSpecies, ChemicalSpecies]
  products: readonly [ChemicalSpecies, ChemicalSpecies]
  balancedCoefficients: readonly [number, number, number, number]
}

export const reactions: readonly ReactionCase[] = [
  {
    name: 'Methanverbrennung',
    reactants: [{ formula: 'CH₄', composition: { C: 1, H: 4 } }, { formula: 'O₂', composition: { O: 2 } }],
    products: [{ formula: 'CO₂', composition: { C: 1, O: 2 } }, { formula: 'H₂O', composition: { H: 2, O: 1 } }],
    balancedCoefficients: [1, 2, 1, 2],
  },
  {
    name: 'Magnesium mit Salzsäure',
    reactants: [{ formula: 'Mg', composition: { Mg: 1 } }, { formula: 'HCl', composition: { H: 1, Cl: 1 } }],
    products: [{ formula: 'MgCl₂', composition: { Mg: 1, Cl: 2 } }, { formula: 'H₂', composition: { H: 2 } }],
    balancedCoefficients: [1, 2, 1, 1],
  },
  {
    name: 'Neutralisation',
    reactants: [{ formula: 'HCl', composition: { H: 1, Cl: 1 } }, { formula: 'NaOH', composition: { Na: 1, O: 1, H: 1 } }],
    products: [{ formula: 'NaCl', composition: { Na: 1, Cl: 1 } }, { formula: 'H₂O', composition: { H: 2, O: 1 } }],
    balancedCoefficients: [1, 1, 1, 1],
  },
  {
    name: 'Ammoniakoxidation',
    reactants: [{ formula: 'NH₃', composition: { N: 1, H: 3 } }, { formula: 'O₂', composition: { O: 2 } }],
    products: [{ formula: 'NO', composition: { N: 1, O: 1 } }, { formula: 'H₂O', composition: { H: 2, O: 1 } }],
    balancedCoefficients: [4, 5, 4, 6],
  },
]

export function measureReaction(reaction: ReactionCase, coefficients: readonly [number, number, number, number], firstAmount: number) {
  const species = [...reaction.reactants, ...reaction.products]
  const symbols = [...new Set(species.flatMap(({ composition }) => Object.keys(composition)))].sort()
  const atoms = symbols.map((symbol) => ({
    symbol,
    reactants: (species[0].composition[symbol] ?? 0) * coefficients[0] + (species[1].composition[symbol] ?? 0) * coefficients[1],
    products: (species[2].composition[symbol] ?? 0) * coefficients[2] + (species[3].composition[symbol] ?? 0) * coefficients[3],
  }))
  const balanced = atoms.every((atom) => atom.reactants === atom.products)
  const formulaTerms = species.map(({ formula }, index) => `${coefficients[index] > 1 ? `${coefficients[index]} ` : ''}${formula}`)
  const equation = `${formulaTerms[0]} + ${formulaTerms[1]} → ${formulaTerms[2]} + ${formulaTerms[3]}`
  const ratios = balanced ? coefficients.map((coefficient) => firstAmount * coefficient / coefficients[0]) : undefined
  return { reaction, species, coefficients, atoms, balanced, equation, ratios }
}

export function measureTitration(acidConcentration: number, acidMl: number, baseConcentration: number, addedBaseMl: number) {
  const acidMoles = acidConcentration * acidMl / 1000
  const baseMoles = baseConcentration * addedBaseMl / 1000
  const volumeMl = acidMl + addedBaseMl
  const excess = (acidMoles - baseMoles) / (volumeMl / 1000)
  const discriminant = Math.hypot(excess, 2 * Math.sqrt(WATER_ION_PRODUCT))
  // These equivalent quadratic roots avoid subtracting nearly equal numbers.
  const hydronium = excess >= 0 ? (excess + discriminant) / 2 : 2 * WATER_ION_PRODUCT / (discriminant - excess)
  const ph = -Math.log10(hydronium)
  const indicator = ph < 6 ? { label: 'Gelb', color: '#edca2a' }
    : ph > 7.6 ? { label: 'Blau', color: '#2978c5' }
      : { label: 'Grün', color: '#48a94e' }

  return { ph, hydronium, hydroxide: WATER_ION_PRODUCT / hydronium, volumeMl, addedBaseMl, indicator }
}
