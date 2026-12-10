import { createInclineRun, GRAVITY, sampleIncline, TRAVEL_M } from './incline'

const RADIANS_PER_DEGREE = Math.PI / 180

export function degreesToRadians(degrees: number) {
  return degrees * RADIANS_PER_DEGREE
}

export function radiansToDegrees(radians: number) {
  return radians / RADIANS_PER_DEGREE
}

function forceComponents(magnitude: number, angleDeg: number) {
  const angle = degreesToRadians(angleDeg)
  return { x: magnitude * Math.cos(angle), y: magnitude * Math.sin(angle) }
}

export function sumForces(magnitudeA: number, angleA: number, magnitudeB: number, angleB: number) {
  const forceA = forceComponents(magnitudeA, angleA)
  const forceB = forceComponents(magnitudeB, angleB)
  const x = forceA.x + forceB.x
  const y = forceA.y + forceB.y
  const magnitude = Math.hypot(x, y)
  const balanced = magnitude < 1e-8
  return { forceA, forceB, x, y, magnitude, balanced, angleDeg: balanced ? 0 : radiansToDegrees(Math.atan2(y, x)) }
}

export function springPeriod(massKg: number, stiffness: number) {
  return 2 * Math.PI * Math.sqrt(massKg / stiffness)
}

export function sampleSpring(massKg: number, stiffness: number, amplitudeM: number, timeS: number) {
  const frequency = Math.sqrt(stiffness / massKg)
  const equilibriumM = massKg * GRAVITY / stiffness
  const offsetM = amplitudeM * Math.cos(frequency * timeS)
  const velocityMps = -amplitudeM * frequency * Math.sin(frequency * timeS)
  const extensionM = equilibriumM + offsetM
  return {
    equilibriumM,
    extensionM,
    offsetM,
    velocityMps,
    springForceN: -stiffness * extensionM,
    elasticJ: 0.5 * stiffness * extensionM ** 2,
    kineticJ: 0.5 * massKg * velocityMps ** 2,
    periodS: 2 * Math.PI / frequency,
  }
}

export function createEnergyRun(massKg: number, angleDeg: number, friction: number) {
  return createInclineRun({ massKg, angleDeg, staticFriction: friction, kineticFriction: friction })
}

export function sampleEnergy(massKg: number, angleDeg: number, friction: number, timeS: number) {
  const run = createEnergyRun(massKg, angleDeg, friction)
  const { distanceM, speedMps } = sampleIncline(run, timeS)
  const heightM = (TRAVEL_M - distanceM) * Math.sin(degreesToRadians(angleDeg))
  const potentialJ = massKg * GRAVITY * heightM
  const kineticJ = 0.5 * massKg * speedMps ** 2
  const thermalJ = run.forces.friction * distanceM
  return { distanceM, speedMps, heightM, potentialJ, kineticJ, thermalJ, totalJ: potentialJ + kineticJ + thermalJ, sliding: run.sliding }
}

export const COLLISION_RADIUS_M = 0.26
export const COLLISION_STOP_X_M = 3.37
export const COLLISION_STOP_WIDTH_M = 0.19
const INITIAL_CENTER_M = 1.55
const END_CENTER_M = COLLISION_STOP_X_M - COLLISION_STOP_WIDTH_M / 2 - COLLISION_RADIUS_M

export function createCollision(massA: number, massB: number, initialA: number, initialB: number, restitution: number) {
  const approachSpeed = initialA - initialB
  const contactTimeS = 2 * (INITIAL_CENTER_M - COLLISION_RADIUS_M) / approachSpeed
  const contactA = -INITIAL_CENTER_M + initialA * contactTimeS
  const contactB = INITIAL_CENTER_M + initialB * contactTimeS
  const impulse = (1 + restitution) * approachSpeed / (1 / massA + 1 / massB)
  const finalA = initialA - impulse / massA
  const finalB = initialB + impulse / massB
  const endTime = (position: number, velocity: number) => velocity === 0
    ? Infinity
    : (Math.sign(velocity) * END_CENTER_M - position) / velocity
  const durationS = contactTimeS + Math.min(1.8, endTime(contactA, finalA), endTime(contactB, finalB))
  return { massA, massB, initialA, initialB, finalA, finalB, contactA, contactB, contactTimeS, durationS }
}

export function sampleCollision(run: ReturnType<typeof createCollision>, requestedTimeS: number) {
  const timeS = Math.max(0, Math.min(requestedTimeS, run.durationS))
  const after = timeS >= run.contactTimeS
  const elapsed = timeS - run.contactTimeS
  const velocityA = after ? run.finalA : run.initialA
  const velocityB = after ? run.finalB : run.initialB
  const momentumA = run.massA * velocityA
  const momentumB = run.massB * velocityB
  const kineticJ = 0.5 * (run.massA * velocityA ** 2 + run.massB * velocityB ** 2)
  return {
    after,
    positionA: run.contactA + velocityA * elapsed,
    positionB: run.contactB + velocityB * elapsed,
    velocityA,
    velocityB,
    momentumA,
    momentumB,
    momentum: momentumA + momentumB,
    kineticJ,
    contactTimeS: run.contactTimeS,
  }
}

/** Exact period of the ideal pendulum via the complete elliptic integral K. */
export function pendulumPeriod(lengthM: number, amplitudeDeg: number) {
  let arithmetic = 1
  let geometric = Math.cos(degreesToRadians(amplitudeDeg) / 2)
  while (Math.abs(arithmetic - geometric) > 1e-14) {
    const midpoint = (arithmetic + geometric) / 2
    geometric = Math.sqrt(arithmetic * geometric)
    arithmetic = midpoint
  }
  return 2 * Math.PI * Math.sqrt(lengthM / GRAVITY) / arithmetic
}

/** Runge–Kutta integration of θ″ = −(g/ℓ) sin θ for a pendulum released from rest. */
export function samplePendulum(lengthM: number, amplitudeDeg: number, timeS: number) {
  const periodS = pendulumPeriod(lengthM, amplitudeDeg)
  const elapsed = Math.max(0, timeS) % periodS
  const steps = Math.ceil(elapsed * 120)
  const stepS = steps === 0 ? 0 : elapsed / steps
  const acceleration = (angle: number) => -(GRAVITY / lengthM) * Math.sin(angle)
  let angleRad = degreesToRadians(amplitudeDeg)
  let angularSpeed = 0

  for (let step = 0; step < steps; step += 1) {
    const angle1 = angularSpeed
    const velocity1 = acceleration(angleRad)
    const angle2 = angularSpeed + velocity1 * stepS / 2
    const velocity2 = acceleration(angleRad + angle1 * stepS / 2)
    const angle3 = angularSpeed + velocity2 * stepS / 2
    const velocity3 = acceleration(angleRad + angle2 * stepS / 2)
    const angle4 = angularSpeed + velocity3 * stepS
    const velocity4 = acceleration(angleRad + angle3 * stepS)

    angleRad += stepS * (angle1 + 2 * angle2 + 2 * angle3 + angle4) / 6
    angularSpeed += stepS * (velocity1 + 2 * velocity2 + 2 * velocity3 + velocity4) / 6
  }

  return { angleRad, angleDeg: radiansToDegrees(angleRad), angularSpeed, speedMps: Math.abs(angularSpeed * lengthM), periodS }
}
