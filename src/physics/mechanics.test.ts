import assert from 'node:assert/strict'
import test from 'node:test'
import { GRAVITY } from './incline'
import { COLLISION_RADIUS_M, COLLISION_STOP_WIDTH_M, COLLISION_STOP_X_M, createCollision, createEnergyRun, degreesToRadians, pendulumPeriod, sampleCollision, sampleEnergy, samplePendulum, sampleSpring, springPeriod, sumForces } from './mechanics'

function closeTo(actual: number, expected: number, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`)
}

test('adds orthogonal force components and detects balance', () => {
  const perpendicular = sumForces(3, 0, 4, 90)
  closeTo(perpendicular.x, 3)
  closeTo(perpendicular.y, 4)
  closeTo(perpendicular.magnitude, 5)
  assert.equal(sumForces(9, 45, 9, -135).balanced, true)
})

test('vertical spring satisfies force balance and trades displacement for speed', () => {
  const mass = 0.6
  const stiffness = 24
  const period = springPeriod(mass, stiffness)
  const midpoint = sampleSpring(mass, stiffness, 0.12, period / 4)
  closeTo(midpoint.extensionM, mass * GRAVITY / stiffness)
  closeTo(midpoint.springForceN, -mass * GRAVITY)
  closeTo(midpoint.velocityMps, -0.12 * Math.sqrt(stiffness / mass))
  closeTo(midpoint.elasticJ, 0.5 * stiffness * midpoint.extensionM ** 2)
})

test('energy remains constant as the sliding body gains kinetic and thermal energy', () => {
  const run = createEnergyRun(1.2, 31, 0.2)
  const initial = sampleEnergy(1.2, 31, 0.2, 0)
  const finished = sampleEnergy(1.2, 31, 0.2, run.durationS)
  closeTo(finished.totalJ, initial.totalJ)
  closeTo(finished.potentialJ, 0)
  assert.ok(finished.kineticJ > 0 && finished.thermalJ > 0)
  const blocked = sampleEnergy(1.2, 12, 0.5, 5)
  assert.equal(blocked.sliding, false)
  closeTo(blocked.thermalJ, 0)
})

test('elastic collision exchanges equal-mass speeds and preserves contact geometry', () => {
  const run = createCollision(1, 1, 2, -0.5, 1)
  const initial = sampleCollision(run, 0)
  const contact = sampleCollision(run, run.contactTimeS)
  closeTo(contact.velocityA, -0.5)
  closeTo(contact.velocityB, 2)
  closeTo(contact.kineticJ, initial.kineticJ)
  closeTo(contact.momentum, initial.momentum)
  closeTo(contact.positionB - contact.positionA, 2 * COLLISION_RADIUS_M)
})

test('perfectly inelastic collision preserves momentum while reducing kinetic energy', () => {
  const run = createCollision(0.4, 1.4, 1.8, -0.2, 0)
  const initial = sampleCollision(run, 0)
  const final = sampleCollision(run, run.durationS)
  closeTo(final.velocityA, final.velocityB)
  closeTo(final.momentum, initial.momentum)
  assert.ok(final.kineticJ < initial.kineticJ)
})

test('the fast rebound reaches the inner face of the stop without overlap', () => {
  const run = createCollision(0.3, 2.4, 2.5, -1.5, 1)
  const final = sampleCollision(run, run.durationS)
  closeTo(-final.positionA + COLLISION_RADIUS_M, COLLISION_STOP_X_M - COLLISION_STOP_WIDTH_M / 2)
})

test('nonlinear pendulum takes longer at large amplitude and preserves energy', () => {
  const length = 0.93
  const amplitude = 54
  const period = pendulumPeriod(length, amplitude)
  assert.ok(period > pendulumPeriod(length, 2))
  const middle = samplePendulum(length, amplitude, period / 4)
  closeTo(middle.angleDeg, 0, 1e-5)
  const expectedEnergyPerKg = GRAVITY * length * (1 - Math.cos(degreesToRadians(amplitude)))
  closeTo(0.5 * middle.speedMps ** 2, expectedEnergyPerKg, 1e-6)
  closeTo(samplePendulum(length, amplitude, period / 2).angleDeg, -amplitude, 1e-5)
})
