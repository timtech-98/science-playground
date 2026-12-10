import assert from 'node:assert/strict'
import test from 'node:test'
import { AVOGADRO_CONSTANT, describeAtom, measureMolecule, measureReaction, measureTitration, reactions, WATER_ION_PRODUCT } from './chemistry'
import { elementAtGridCell, elementByAtomicNumber, elements } from './chemistryElements'

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) <= Math.max(1e-12, Math.abs(expected) * 1e-8))

test('the periodic table contains every atomic number in a distinct grid cell', () => {
  assert.equal(elements.length, 118)
  assert.equal(new Set(elements.map((element) => `${element.column}/${element.row}`)).size, 118)
  assert.equal(elementAtGridCell(18, 1)?.symbol, 'He')
  assert.equal(elementAtGridCell(4, 6)?.symbol, 'Hf')
  assert.equal(elementAtGridCell(3, 8)?.symbol, 'La')
  assert.equal(elementByAtomicNumber(118).symbol, 'Og')
  assert.equal(elementByAtomicNumber(43).standardWeight, undefined)
})

test('changing neutrons changes the isotope while changing electrons changes only the charge', () => {
  const ion = describeAtom(6, 8, 7)
  const neutral = describeAtom(6, 8, 6)
  assert.equal(ion.element.symbol, 'C')
  assert.equal(ion.massNumber, 14)
  assert.equal(neutral.massNumber, 14)
  assert.equal(ion.charge, -1)
  assert.equal(neutral.charge, 0)
})

test('one mole of water has the expected mass, particle count and concentration', () => {
  const sample = measureMolecule({ C: 0, H: 2, N: 0, O: 1 }, 18.015, 2)
  assert.equal(sample.formula, 'H₂O')
  near(sample.molarMass, 18.015)
  near(sample.amount, 1)
  near(sample.particles, AVOGADRO_CONSTANT)
  near(sample.concentration, 0.5)
  assert.equal(measureMolecule({ C: 0, H: 3, N: 1, O: 0 }, 1, 1).formula, 'NH₃')
})

test('methane combustion supplies stoichiometry only for a balanced equation', () => {
  const unbalanced = measureReaction(reactions[0], [1, 1, 1, 1], 0.5)
  assert.equal(unbalanced.balanced, false)
  assert.equal(unbalanced.ratios, undefined)
  const balanced = measureReaction(reactions[0], [1, 2, 1, 2], 0.5)
  assert.equal(balanced.balanced, true)
  assert.deepEqual(balanced.ratios, [0.5, 1, 0.5, 1])
  for (const reaction of reactions) assert.equal(measureReaction(reaction, reaction.balancedCoefficients, 1).balanced, true)
})

test('strong acid and base titration respects equivalence and the ion product of water', () => {
  const acidic = measureTitration(0.01, 50, 0.01, 0)
  const neutral = measureTitration(0.01, 50, 0.01, 50)
  const basic = measureTitration(0.01, 50, 0.01, 75)
  near(acidic.ph, 2)
  near(neutral.ph, 7)
  near(basic.ph, 14 + Math.log10(0.002))
  assert.deepEqual([acidic.indicator.label, neutral.indicator.label, basic.indicator.label], ['Gelb', 'Grün', 'Blau'])
  assert.equal(neutral.volumeMl, 100)
  near(basic.hydronium * basic.hydroxide / WATER_ION_PRODUCT, 1)
})
