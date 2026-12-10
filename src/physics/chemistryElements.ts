// https://iupac.org/what-we-do/periodic-table-of-elements/
// https://www.ciaaw.org/abridged-atomic-weights.htm
// A missing standard atomic weight is kept separate from isotope mass numbers.
const elementRows: readonly (readonly [symbol: string, name: string, weight?: number])[] = [
  ['H', 'Wasserstoff', 1.0080], ['He', 'Helium', 4.0026],
  ['Li', 'Lithium', 6.94], ['Be', 'Beryllium', 9.0122], ['B', 'Bor', 10.81], ['C', 'Kohlenstoff', 12.011],
  ['N', 'Stickstoff', 14.007], ['O', 'Sauerstoff', 15.999], ['F', 'Fluor', 18.998], ['Ne', 'Neon', 20.180],
  ['Na', 'Natrium', 22.990], ['Mg', 'Magnesium', 24.305], ['Al', 'Aluminium', 26.982], ['Si', 'Silicium', 28.085],
  ['P', 'Phosphor', 30.974], ['S', 'Schwefel', 32.06], ['Cl', 'Chlor', 35.45], ['Ar', 'Argon', 39.95],
  ['K', 'Kalium', 39.098], ['Ca', 'Calcium', 40.078], ['Sc', 'Scandium', 44.956], ['Ti', 'Titan', 47.867],
  ['V', 'Vanadium', 50.942], ['Cr', 'Chrom', 51.996], ['Mn', 'Mangan', 54.938], ['Fe', 'Eisen', 55.845],
  ['Co', 'Cobalt', 58.933], ['Ni', 'Nickel', 58.693], ['Cu', 'Kupfer', 63.546], ['Zn', 'Zink', 65.38],
  ['Ga', 'Gallium', 69.723], ['Ge', 'Germanium', 72.630], ['As', 'Arsen', 74.922], ['Se', 'Selen', 78.971],
  ['Br', 'Brom', 79.904], ['Kr', 'Krypton', 83.798],
  ['Rb', 'Rubidium', 85.468], ['Sr', 'Strontium', 87.62], ['Y', 'Yttrium', 88.906], ['Zr', 'Zirconium', 91.222],
  ['Nb', 'Niob', 92.906], ['Mo', 'Molybdän', 95.95], ['Tc', 'Technetium'], ['Ru', 'Ruthenium', 101.07],
  ['Rh', 'Rhodium', 102.91], ['Pd', 'Palladium', 106.42], ['Ag', 'Silber', 107.87], ['Cd', 'Cadmium', 112.41],
  ['In', 'Indium', 114.82], ['Sn', 'Zinn', 118.71], ['Sb', 'Antimon', 121.76], ['Te', 'Tellur', 127.60],
  ['I', 'Iod', 126.90], ['Xe', 'Xenon', 131.29],
  ['Cs', 'Caesium', 132.91], ['Ba', 'Barium', 137.33],
  ['La', 'Lanthan', 138.91], ['Ce', 'Cer', 140.12], ['Pr', 'Praseodym', 140.91], ['Nd', 'Neodym', 144.24],
  ['Pm', 'Promethium'], ['Sm', 'Samarium', 150.36], ['Eu', 'Europium', 151.96], ['Gd', 'Gadolinium', 157.25],
  ['Tb', 'Terbium', 158.93], ['Dy', 'Dysprosium', 162.50], ['Ho', 'Holmium', 164.93], ['Er', 'Erbium', 167.26],
  ['Tm', 'Thulium', 168.93], ['Yb', 'Ytterbium', 173.05], ['Lu', 'Lutetium', 174.97],
  ['Hf', 'Hafnium', 178.49], ['Ta', 'Tantal', 180.95], ['W', 'Wolfram', 183.84], ['Re', 'Rhenium', 186.21],
  ['Os', 'Osmium', 190.23], ['Ir', 'Iridium', 192.22], ['Pt', 'Platin', 195.08], ['Au', 'Gold', 196.97],
  ['Hg', 'Quecksilber', 200.59], ['Tl', 'Thallium', 204.38], ['Pb', 'Blei', 207.2], ['Bi', 'Bismut', 208.98],
  ['Po', 'Polonium'], ['At', 'Astat'], ['Rn', 'Radon'],
  ['Fr', 'Francium'], ['Ra', 'Radium'], ['Ac', 'Actinium'], ['Th', 'Thorium', 232.04], ['Pa', 'Protactinium', 231.04],
  ['U', 'Uran', 238.03], ['Np', 'Neptunium'], ['Pu', 'Plutonium'], ['Am', 'Americium'], ['Cm', 'Curium'],
  ['Bk', 'Berkelium'], ['Cf', 'Californium'], ['Es', 'Einsteinium'], ['Fm', 'Fermium'], ['Md', 'Mendelevium'],
  ['No', 'Nobelium'], ['Lr', 'Lawrencium'],
  ['Rf', 'Rutherfordium'], ['Db', 'Dubnium'], ['Sg', 'Seaborgium'], ['Bh', 'Bohrium'], ['Hs', 'Hassium'],
  ['Mt', 'Meitnerium'], ['Ds', 'Darmstadtium'], ['Rg', 'Röntgenium'], ['Cn', 'Copernicium'], ['Nh', 'Nihonium'],
  ['Fl', 'Flerovium'], ['Mc', 'Moscovium'], ['Lv', 'Livermorium'], ['Ts', 'Tenness'], ['Og', 'Oganesson'],
]

const periodEnds = [2, 10, 18, 36, 54, 86, 118]
const transitionStart = [0, 2, 10, 18, 36, 54, 86]

export type ElementSeries = 'Lanthanoide' | 'Actinoide'

export interface ChemicalElement {
  readonly atomicNumber: number
  readonly symbol: string
  readonly name: string
  readonly standardWeight?: number
  readonly period: number
  readonly group?: number
  readonly series?: ElementSeries
  readonly column: number
  readonly row: number
}

function createElement(row: typeof elementRows[number], index: number): ChemicalElement {
  const atomicNumber = index + 1
  const period = periodEnds.findIndex((end) => atomicNumber <= end) + 1
  const position = atomicNumber - transitionStart[period - 1]
  const [symbol, name, standardWeight] = row
  const common = { atomicNumber, symbol, name, standardWeight, period }
  if (period >= 6 && position >= 3 && position <= 17) {
    const series = period === 6 ? 'Lanthanoide' : 'Actinoide'
    return { ...common, series, column: position, row: period + 2 }
  }
  let group = position
  if (period === 1 && position === 2) group = 18
  if ((period === 2 || period === 3) && position > 2) group += 10
  if (period >= 6 && position > 17) group -= 14
  return { ...common, group, column: group, row: period }
}

export const elements: readonly ChemicalElement[] = elementRows.map(createElement)

export function elementByAtomicNumber(atomicNumber: number) {
  return elements[atomicNumber - 1]
}

export function elementAtGridCell(column: number, row: number) {
  return elements.find((element) => element.column === column && element.row === row)
}
