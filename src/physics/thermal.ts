export const THERMAL_MATERIALS = [
  { id: 'water', label: 'Wasser', specificHeat: 4186, color: '#4d9bc7' },
  { id: 'aluminum', label: 'Aluminium', specificHeat: 900, color: '#aebbc4' },
  { id: 'copper', label: 'Kupfer', specificHeat: 387, color: '#c17c4b' },
  { id: 'iron', label: 'Eisen', specificHeat: 452, color: '#606b73' },
] as const

export type ThermalMaterial = typeof THERMAL_MATERIALS[number]

export interface ThermalBody {
  massKg: number
  temperatureC: number
  specificHeat: number
}

export const CALORIMETER_DURATION_S = 12
export const CALORIMETER_TIME_CONSTANT_S = 1.6

export function calorimeterSample(a: ThermalBody, b: ThermalBody, timeS: number) {
  const capacityA = a.massKg * a.specificHeat
  const capacityB = b.massKg * b.specificHeat
  const equilibriumC = (capacityA * a.temperatureC + capacityB * b.temperatureC) / (capacityA + capacityB)
  const mixedFraction = -Math.expm1(-Math.max(0, timeS) / CALORIMETER_TIME_CONSTANT_S)
  const exchangedJ = capacityA * (equilibriumC - a.temperatureC) * mixedFraction

  return {
    temperatureAC: a.temperatureC + exchangedJ / capacityA,
    temperatureBC: b.temperatureC - exchangedJ / capacityB,
    equilibriumC,
    heatToAJ: exchangedJ,
    heatToBJ: -exchangedJ,
  }
}

// Representative specific heats and latent heats at normal atmospheric pressure.
// OpenStax University Physics Volume 2, sections 1.4 and 1.5.
export const ICE_SPECIFIC_HEAT = 2090
export const WATER_SPECIFIC_HEAT = 4186
export const FUSION_J_PER_KG = 334_000
export const VAPORIZATION_J_PER_KG = 2_256_000
export const HEATING_SECONDS_PER_LAB_SECOND = 90

export interface HeatingInput {
  massKg: number
  initialC: number
  powerW: number
}

export function heatingMilestones(input: HeatingInput) {
  const { massKg, initialC, powerW } = input
  const meltingStartJ = massKg * ICE_SPECIFIC_HEAT * -initialC
  const meltingEndJ = meltingStartJ + massKg * FUSION_J_PER_KG
  const boilingStartJ = meltingEndJ + massKg * WATER_SPECIFIC_HEAT * 100
  const boilingEndJ = boilingStartJ + massKg * VAPORIZATION_J_PER_KG

  return {
    meltingStartJ,
    meltingEndJ,
    boilingStartJ,
    boilingEndJ,
    durationS: boilingEndJ / powerW / HEATING_SECONDS_PER_LAB_SECOND,
  }
}

type WaterPhase = 'Eis' | 'Schmelzen' | 'Wasser' | 'Sieden' | 'Dampf'

interface HeatingSample {
  phase: WaterPhase
  temperatureC: number
  iceFraction: number
  waterFraction: number
  vaporFraction: number
  heatJ: number
  physicalTimeS: number
}

export function heatingSample(input: HeatingInput, timeS: number): HeatingSample {
  const { massKg, initialC, powerW } = input
  const { meltingStartJ, meltingEndJ, boilingStartJ, boilingEndJ, durationS } = heatingMilestones(input)
  const elapsedS = Math.max(0, Math.min(timeS, durationS))
  const heatJ = elapsedS === durationS ? boilingEndJ : elapsedS * HEATING_SECONDS_PER_LAB_SECOND * powerW
  const measurement = { heatJ, physicalTimeS: heatJ / powerW }

  if (heatJ < meltingStartJ) {
    return { ...measurement, phase: 'Eis', temperatureC: initialC + heatJ / (massKg * ICE_SPECIFIC_HEAT), iceFraction: 1, waterFraction: 0, vaporFraction: 0 }
  }
  if (heatJ < meltingEndJ) {
    const waterFraction = (heatJ - meltingStartJ) / (meltingEndJ - meltingStartJ)
    return { ...measurement, phase: 'Schmelzen', temperatureC: 0, iceFraction: 1 - waterFraction, waterFraction, vaporFraction: 0 }
  }
  if (heatJ < boilingStartJ) {
    return { ...measurement, phase: 'Wasser', temperatureC: (heatJ - meltingEndJ) / (massKg * WATER_SPECIFIC_HEAT), iceFraction: 0, waterFraction: 1, vaporFraction: 0 }
  }
  if (heatJ < boilingEndJ) {
    const vaporFraction = (heatJ - boilingStartJ) / (boilingEndJ - boilingStartJ)
    return { ...measurement, phase: 'Sieden', temperatureC: 100, iceFraction: 0, waterFraction: 1 - vaporFraction, vaporFraction }
  }
  return { ...measurement, phase: 'Dampf', temperatureC: 100, iceFraction: 0, waterFraction: 0, vaporFraction: 1 }
}
