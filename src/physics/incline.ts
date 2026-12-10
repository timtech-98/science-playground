export const GRAVITY = 9.81;
export const TRAVEL_M = 2.4;

const RADIANS_PER_DEGREE = Math.PI / 180;

export interface InclineParameters {
  angleDeg: number;
  massKg: number;
  staticFriction: number;
  kineticFriction: number;
}

export const DEFAULT_PARAMETERS: Readonly<InclineParameters> = {
  angleDeg: 30,
  massKg: 1,
  staticFriction: 0.35,
  kineticFriction: 0.25,
};

export interface InclineRun {
  /** Force magnitudes in newtons. Friction points upslope. */
  forces: {
    gravity: number;
    normal: number;
    parallel: number;
    friction: number;
  };
  sliding: boolean;
  accelerationMps2: number;
  durationS: number;
  criticalAngleDeg: number;
}

export interface InclineSample {
  timeS: number;
  distanceM: number;
  speedMps: number;
  finished: boolean;
}

/**
 * A block released from rest on a fixed incline with Coulomb friction.
 * Downslope displacement is positive. Rotation, drag and impact are outside
 * the model. The run ends at the lower measurement point.
 */
export function createInclineRun(parameters: InclineParameters): InclineRun {
  const { angleDeg, massKg, staticFriction, kineticFriction } = parameters;
  if (!Number.isFinite(angleDeg) || angleDeg < 0 || angleDeg > 90) {
    throw new RangeError('The incline angle must be between 0 and 90 degrees.');
  }
  const gravity = massKg * GRAVITY;
  if (!Number.isFinite(gravity) || massKg <= 0) {
    throw new RangeError('The mass must be positive with a finite weight.');
  }
  if (!Number.isFinite(staticFriction) || !Number.isFinite(kineticFriction)
    || kineticFriction < 0 || staticFriction < kineticFriction) {
    throw new RangeError('Friction coefficients must be finite with 0 ≤ kinetic ≤ static.');
  }

  const slopeRatio = Math.sin(angleDeg * RADIANS_PER_DEGREE);
  const normalRatio = Math.sin((90 - angleDeg) * RADIANS_PER_DEGREE);
  const staticLimit = staticFriction * normalRatio;
  // Compare the mass-independent terms with a tolerance for roundoff at equality.
  const tolerance = 4 * Number.EPSILON * Math.max(slopeRatio, staticLimit);
  const sliding = slopeRatio - staticLimit > tolerance;
  const frictionRatio = sliding ? kineticFriction * normalRatio : slopeRatio;
  const normal = gravity * normalRatio;
  const parallel = gravity * slopeRatio;
  const accelerationMps2 = GRAVITY * (slopeRatio - frictionRatio);
  const durationS = sliding ? Math.sqrt(2 * TRAVEL_M) / Math.sqrt(accelerationMps2) : 0;

  return {
    forces: { gravity, normal, parallel, friction: gravity * frictionRatio },
    sliding,
    accelerationMps2,
    durationS,
    criticalAngleDeg: Math.atan(staticFriction) / RADIANS_PER_DEGREE,
  };
}

/** Sample the analytical motion. The last sample retains the speed at the measurement point. */
export function sampleIncline(run: InclineRun, requestedTimeS: number): InclineSample {
  if (!Number.isFinite(requestedTimeS)) {
    throw new RangeError('The sample time must be finite.');
  }
  if (!run.sliding) {
    return { timeS: 0, distanceM: 0, speedMps: 0, finished: false };
  }

  const timeS = Math.min(run.durationS, Math.max(0, requestedTimeS));
  const progress = timeS / run.durationS;
  return {
    timeS,
    distanceM: TRAVEL_M * progress ** 2,
    speedMps: run.accelerationMps2 * timeS,
    finished: timeS === run.durationS,
  };
}
