import { createElement, lazy } from 'react'
import type { ExperimentLabProps } from '../catalog'
import type { BenchDefinition } from './benchTypes'

export function benchEntry<Sample>(getDefinition: () => Promise<BenchDefinition<Sample>>) {
  return {
    status: 'ready' as const,
    Lab: lazy(async () => {
      const [definition, { default: BenchLab }] = await Promise.all([getDefinition(), import('./BenchLab')])
      return { default: (props: ExperimentLabProps) => createElement(BenchLab<Sample>, { ...props, definition }) }
    }),
  }
}
