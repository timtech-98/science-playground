import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calorimeterSample, heatingMilestones, heatingSample, HEATING_SECONDS_PER_LAB_SECOND,
} from './thermal'

function closeTo(actual: number, expected: number, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} deviates from ${expected}`)
}

test('an insulated calorimeter conserves heat and converges to the capacity-weighted temperature', () => {
  const a = { massKg: 0.2, temperatureC: 80, specificHeat: 900 }
  const b = { massKg: 0.3, temperatureC: 20, specificHeat: 4186 }
  const start = calorimeterSample(a, b, 0)
  const during = calorimeterSample(a, b, 2)
  const end = calorimeterSample(a, b, 60)
  assert.equal(start.temperatureAC, 80)
  assert.equal(start.temperatureBC, 20)
  assert.ok(during.temperatureAC < start.temperatureAC)
  assert.ok(during.temperatureBC > start.temperatureBC)
  closeTo(during.heatToAJ + during.heatToBJ, 0)
  closeTo(a.massKg * a.specificHeat * (during.temperatureAC - 80) + b.massKg * b.specificHeat * (during.temperatureBC - 20), 0)
  closeTo(end.temperatureAC, 27.52194, 1e-5)
  closeTo(end.temperatureBC, end.temperatureAC)
})

test('heating ice has phase plateaus and accounts for latent heat before temperature increases', () => {
  const input = { massKg: 0.1, initialC: -20, powerW: 500 }
  const milestones = heatingMilestones(input)
  const atEnergy = (energyJ: number) => heatingSample(input, energyJ / input.powerW / HEATING_SECONDS_PER_LAB_SECOND)
  const melting = atEnergy(milestones.meltingStartJ + 16_700)
  const liquid = atEnergy(milestones.meltingEndJ + 20_930)
  const boiling = atEnergy(milestones.boilingStartJ + 112_800)
  assert.equal(melting.phase, 'Schmelzen')
  assert.equal(melting.temperatureC, 0)
  closeTo(melting.waterFraction, 0.5)
  closeTo(liquid.temperatureC, 50)
  assert.equal(boiling.phase, 'Sieden')
  assert.equal(boiling.temperatureC, 100)
  closeTo(boiling.vaporFraction, 0.5)
  closeTo(boiling.iceFraction + boiling.waterFraction + boiling.vaporFraction, 1)
  const end = heatingSample(input, milestones.durationS)
  assert.equal(end.phase, 'Dampf')
  closeTo(end.heatJ, 305_040)
  closeTo(end.physicalTimeS, 610.08)
})

test('doubling the heater power halves the time to deliver the same energy', () => {
  const input = { massKg: 0.12, initialC: -15, powerW: 300 }
  const stronger = { ...input, powerW: 600 }
  closeTo(heatingMilestones(input).durationS, 2 * heatingMilestones(stronger).durationS)
  const slow = heatingSample(input, 5)
  const fast = heatingSample(stronger, 2.5)
  assert.equal(slow.phase, fast.phase)
  closeTo(slow.heatJ, fast.heatJ)
  closeTo(slow.temperatureC, fast.temperatureC)
})
