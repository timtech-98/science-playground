import type { ComponentType } from 'react'

export type BenchValues = Readonly<Record<string, number>>

export interface BenchParameter {
  key: string
  label: string
  initial: number
  min: number
  max: number
  step: number
  unit?: string
  symbol?: string
  options?: readonly { value: number; label: string }[]
}

export interface BenchReading {
  label: string
  value: number | string
  unit?: string
  digits?: number
}

export interface BenchGraph<Sample> {
  label: string
  unit: string
  value: (sample: Sample) => number
  color?: string
}

export interface BenchSceneProps<Sample> {
  values: BenchValues
  sample: Sample
  timeS: number
  setValue: (key: string, value: number) => void
  preview: boolean
  setDragging: (active: boolean) => void
}

export interface BenchDefinition<Sample> {
  parameters: readonly BenchParameter[]
  duration?: (values: BenchValues) => number
  secondsPerPlaybackSecond?: number
  sample: (values: BenchValues, timeS: number) => Sample
  readings: (sample: Sample, values: BenchValues) => readonly BenchReading[]
  Scene: ComponentType<BenchSceneProps<Sample>>
  Controls?: ComponentType<BenchSceneProps<Sample>>
  notes: readonly string[]
  graphs?: readonly BenchGraph<Sample>[]
  camera?: { position?: [number, number, number]; target?: [number, number, number]; fov?: number }
}

export function initialBenchValues(parameters: readonly BenchParameter[]): BenchValues {
  return Object.fromEntries(parameters.map(({ key, initial }) => [key, initial]))
}
