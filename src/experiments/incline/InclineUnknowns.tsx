import type { InclineParameters, InclineRun } from '../../physics/incline'

export type InclineQuantity = keyof InclineParameters | keyof InclineRun['forces']
  | 'timeS' | 'distanceM' | 'speedMps' | 'accelerationMps2'

export type InclineUnknowns = Partial<Record<InclineQuantity, boolean>>

const quantityGroups = [
  {
    label: 'Parameter',
    quantities: [
      ['angleDeg', 'Neigungswinkel'],
      ['massKg', 'Masse'],
      ['staticFriction', 'Haftreibung'],
      ['kineticFriction', 'Gleitreibung'],
    ],
  },
  {
    label: 'Kräfte',
    quantities: [
      ['gravity', 'Gewichtskraft'],
      ['normal', 'Normalkraft'],
      ['parallel', 'Hangabtriebskraft'],
      ['friction', 'Reibungskraft'],
    ],
  },
  {
    label: 'Messwerte',
    quantities: [
      ['timeS', 'Zeit'],
      ['distanceM', 'Weg'],
      ['speedMps', 'Geschwindigkeit'],
      ['accelerationMps2', 'Beschleunigung'],
    ],
  },
] as const satisfies readonly { label: string; quantities: readonly (readonly [InclineQuantity, string])[] }[]

interface InclineUnknownControlsProps {
  unknown: InclineUnknowns
  onToggle: (quantity: InclineQuantity) => void
  onRevealAll: () => void
}

export function InclineUnknownControls({ unknown, onToggle, onRevealAll }: InclineUnknownControlsProps) {
  return (
    <div className="incline-unknown-controls">
      <p>Stelle zuerst die Parameter ein. Markiere dann die Größen, die du selbst berechnen möchtest.</p>
      {quantityGroups.map(({ label, quantities }) => (
        <fieldset key={label}>
          <legend>{label}</legend>
          <div className="incline-unknown-options">
            {quantities.map(([quantity, name]) => (
              <label key={quantity}>
                <input type="checkbox" checked={Boolean(unknown[quantity])} onChange={() => onToggle(quantity)} />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button type="button" className="lab-secondary" disabled={!Object.values(unknown).some(Boolean)} onClick={onRevealAll}>
        Alle anzeigen
      </button>
    </div>
  )
}
