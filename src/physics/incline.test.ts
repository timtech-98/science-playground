import assert from 'node:assert/strict';
import test from 'node:test';
import { createInclineRun, DEFAULT_PARAMETERS, GRAVITY, sampleIncline, TRAVEL_M } from './incline';

function closeTo(actual: number, expected: number, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);
}

test('resolves the forces on the default sliding block', () => {
  const run = createInclineRun(DEFAULT_PARAMETERS);
  const normal = GRAVITY * Math.sqrt(3) / 2;
  assert.equal(run.sliding, true);
  closeTo(run.forces.gravity, GRAVITY);
  closeTo(run.forces.normal, normal);
  closeTo(run.forces.parallel, GRAVITY / 2);
  closeTo(run.forces.friction, 0.25 * normal);
  closeTo(run.accelerationMps2, run.forces.parallel - run.forces.friction);
});

test('static friction balances only the actual downhill force', () => {
  const run = createInclineRun({ ...DEFAULT_PARAMETERS, angleDeg: 10 });
  assert.equal(run.sliding, false);
  assert.equal(run.forces.friction, run.forces.parallel);
  assert.ok(run.forces.friction < DEFAULT_PARAMETERS.staticFriction * run.forces.normal);
  assert.equal(run.accelerationMps2, 0);
  assert.equal(run.durationS, 0);
  assert.deepEqual(sampleIncline(run, 10), { timeS: 0, distanceM: 0, speedMps: 0, finished: false });
});

test('a block stays at rest at the critical angle and slides immediately above it', () => {
  const staticFriction = Math.tan(Math.PI / 6);
  const threshold = createInclineRun({ ...DEFAULT_PARAMETERS, staticFriction });
  closeTo(threshold.criticalAngleDeg, 30);
  assert.equal(threshold.sliding, false);
  const above = createInclineRun({ ...DEFAULT_PARAMETERS, staticFriction, angleDeg: 30.000001 });
  assert.equal(above.sliding, true);
});

test('equal friction coefficients produce a continuous onset of sliding', () => {
  const coefficient = 0.5;
  const angleDeg = Math.atan(coefficient) * 180 / Math.PI;
  const parameters = { ...DEFAULT_PARAMETERS, angleDeg, staticFriction: coefficient, kineticFriction: coefficient };
  const threshold = createInclineRun(parameters);
  const below = createInclineRun({ ...parameters, angleDeg: angleDeg - 0.000001 });
  const above = createInclineRun({ ...parameters, angleDeg: angleDeg + 0.000001 });

  assert.equal(below.sliding, false);
  assert.equal(threshold.sliding, false);
  assert.equal(threshold.accelerationMps2, 0);
  assert.equal(above.sliding, true);
  assert.ok(above.accelerationMps2 > 0 && above.accelerationMps2 < 0.000001);
  assert.ok(Number.isFinite(above.durationS));
  closeTo(above.forces.friction, coefficient * above.forces.normal);
});

test('friction and acceleration respect the horizontal and vertical limits', () => {
  const horizontal = createInclineRun({ ...DEFAULT_PARAMETERS, angleDeg: 0 });
  assert.equal(horizontal.forces.parallel, 0);
  assert.equal(horizontal.forces.friction, 0);
  assert.equal(horizontal.sliding, false);
  const vertical = createInclineRun({ ...DEFAULT_PARAMETERS, angleDeg: 90 });
  assert.equal(vertical.forces.normal, 0);
  assert.equal(vertical.forces.friction, 0);
  assert.equal(vertical.accelerationMps2, GRAVITY);
});

test('a frictionless 30-degree run follows constant-acceleration motion', () => {
  const run = createInclineRun({ ...DEFAULT_PARAMETERS, staticFriction: 0, kineticFriction: 0 });
  const timeS = 0.5;
  const sample = sampleIncline(run, timeS);
  assert.equal(run.criticalAngleDeg, 0);
  assert.equal(run.forces.friction, 0);
  closeTo(run.accelerationMps2, GRAVITY / 2);
  closeTo(sample.speedMps, GRAVITY * timeS / 2);
  closeTo(sample.distanceM, GRAVITY * timeS ** 2 / 4);
});

test('mass scales the forces while the trajectory remains the same', () => {
  const light = createInclineRun(DEFAULT_PARAMETERS);
  const heavy = createInclineRun({ ...DEFAULT_PARAMETERS, massKg: 3 });
  closeTo(heavy.forces.friction, 3 * light.forces.friction);
  assert.equal(heavy.accelerationMps2, light.accelerationMps2);
  assert.deepEqual(sampleIncline(heavy, 0.5), sampleIncline(light, 0.5));
});

test('kinetic energy equals the potential energy lost minus work against friction', () => {
  const massKg = 2.5;
  const kineticFriction = 0.2;
  const run = createInclineRun({ ...DEFAULT_PARAMETERS, angleDeg: 45, massKg, kineticFriction });
  for (const timeS of [run.durationS / 3, run.durationS]) {
    const sample = sampleIncline(run, timeS);
    const potentialEnergyLost = massKg * GRAVITY * sample.distanceM / Math.SQRT2;
    const workAgainstFriction = kineticFriction * massKg * GRAVITY * sample.distanceM / Math.SQRT2;
    const kineticEnergy = massKg * sample.speedMps ** 2 / 2;
    closeTo(kineticEnergy, potentialEnergyLost - workAgainstFriction);
  }
});

test('the analytical trajectory clamps at the measurement point and preserves the measured speed', () => {
  const run = createInclineRun(DEFAULT_PARAMETERS);
  assert.deepEqual(sampleIncline(run, -1), { timeS: 0, distanceM: 0, speedMps: 0, finished: false });
  const midpointInTime = sampleIncline(run, run.durationS / 2);
  closeTo(midpointInTime.distanceM, TRAVEL_M / 4);
  assert.equal(midpointInTime.finished, false);
  const end = sampleIncline(run, run.durationS);
  assert.equal(end.timeS, run.durationS);
  assert.equal(end.distanceM, TRAVEL_M);
  closeTo(end.speedMps, Math.sqrt(2 * run.accelerationMps2 * TRAVEL_M));
  assert.equal(end.finished, true);
  assert.deepEqual(sampleIncline(run, run.durationS + 1), end);
  assert.deepEqual(sampleIncline(run, run.durationS / 2), midpointInTime);
});

test('rejects parameters outside the supported domain', () => {
  const invalidParameters = [
    { angleDeg: -1 }, { angleDeg: 90.01 }, { angleDeg: NaN },
    { massKg: 0 }, { massKg: -1 }, { massKg: Number.MAX_VALUE },
    { kineticFriction: -0.1 }, { kineticFriction: 0.6 }, { staticFriction: Infinity },
  ];
  for (const parameters of invalidParameters) {
    assert.throws(() => createInclineRun({ ...DEFAULT_PARAMETERS, ...parameters }), RangeError);
  }
  const run = createInclineRun(DEFAULT_PARAMETERS);
  for (const timeS of [NaN, Infinity, -Infinity]) {
    assert.throws(() => sampleIncline(run, timeS), RangeError);
  }
});
