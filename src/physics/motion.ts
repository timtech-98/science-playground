import { GRAVITY } from './incline'

export interface MotionSample {
  position: number
  velocity: number
  acceleration: number
}

export function linearMotion(start: number, velocity: number, acceleration: number, timeS: number): MotionSample {
  return {
    position: start + velocity * timeS + acceleration * timeS ** 2 / 2,
    velocity: velocity + acceleration * timeS,
    acceleration,
  }
}

export function motionBounds(start: number, velocity: number, acceleration: number, durationS: number): [number, number] {
  const end = linearMotion(start, velocity, acceleration, durationS).position
  const reversalTime = acceleration === 0 ? 0 : Math.max(0, Math.min(durationS, -velocity / acceleration))
  const reversal = linearMotion(start, velocity, acceleration, reversalTime).position
  const min = Math.min(start, end, reversal)
  const max = Math.max(start, end, reversal)
  const padding = Math.max(0.4, (max - min) * 0.08)
  return [min - padding, max + padding]
}

export function brakingRun(velocity: number, deceleration: number) {
  return { durationS: velocity / deceleration, stoppingDistance: velocity ** 2 / (2 * deceleration) }
}

export interface ProjectileRun {
  height: number
  vx: number
  initialVy: number
  durationS: number
  range: number
  apex: number
}

export function projectileRun(height: number, speed: number, angleDeg: number): ProjectileRun {
  const angle = angleDeg * Math.PI / 180
  const vx = speed * Math.cos(angle)
  const initialVy = speed * Math.sin(angle)
  const durationS = (initialVy + Math.sqrt(initialVy ** 2 + 2 * GRAVITY * height)) / GRAVITY
  return { height, vx, initialVy, durationS, range: vx * durationS, apex: height + Math.max(0, initialVy) ** 2 / (2 * GRAVITY) }
}

export function projectileAt(run: ProjectileRun, timeS: number) {
  const time = Math.max(0, Math.min(run.durationS, timeS))
  const vy = run.initialVy - GRAVITY * time
  return {
    x: run.vx * time,
    y: time === run.durationS ? 0 : Math.max(0, run.height + run.initialVy * time - GRAVITY * time ** 2 / 2),
    vx: run.vx,
    vy,
    speed: Math.hypot(run.vx, vy),
  }
}
