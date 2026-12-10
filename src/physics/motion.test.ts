import assert from 'node:assert/strict'
import test from 'node:test'
import { GRAVITY } from './incline'
import { brakingRun, linearMotion, motionBounds, projectileAt, projectileRun } from './motion'

test('constant acceleration agrees with the signed velocity and displacement', () => {
  assert.deepEqual(linearMotion(3, -2, 2, 3), { position: 6, velocity: 4, acceleration: 2 })
  const [min, max] = motionBounds(3, -2, 2, 3)
  assert.ok(min < 2 && max > 6)
})

test('the braking model stops exactly at its analytical distance', () => {
  const run = brakingRun(12, 3)
  const end = linearMotion(0, 12, -3, run.durationS)
  assert.equal(run.durationS, 4)
  assert.equal(end.velocity, 0)
  assert.equal(end.position, run.stoppingDistance)
})

test('free fall, horizontal launch and oblique launch share the vertical gravity model', () => {
  const height = 1.8
  const fall = projectileRun(height, 0, 0)
  const horizontal = projectileRun(height, 4, 0)
  const oblique = projectileRun(height, 4, 35)
  assert.equal(fall.durationS, horizontal.durationS)
  assert.ok(oblique.durationS > horizontal.durationS)
  assert.equal(projectileAt(fall, fall.durationS).x, 0)
  const impact = projectileAt(oblique, oblique.durationS)
  assert.equal(impact.y, 0)
  assert.equal(impact.x, oblique.range)
  assert.ok(Math.abs(impact.speed ** 2 - (16 + 2 * GRAVITY * height)) < 1e-10)
})
