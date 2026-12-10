import type { ComponentProps } from 'react'
import { formatAngle, formatDecimal } from '../../format'
import { ParameterSlider } from '../../lab/ParameterSlider'
import type { InclineParameters as Parameters } from '../../physics/incline'
import type { InclineUnknowns } from './InclineUnknowns'

interface InclineParameterControlsProps {
  parameters: Parameters
  unknown: InclineUnknowns
  onChange: (next: Parameters) => void
}

interface InclineParameterProps extends ComponentProps<typeof ParameterSlider> {
  unknown?: boolean
  unit?: string
  lockedBy?: string
}

function InclineParameter({ unknown, unit = '', lockedBy, ...slider }: InclineParameterProps) {
  if (!unknown && !lockedBy) return <ParameterSlider {...slider} />

  return (
    <div className="lab-parameter incline-locked-parameter">
      <div className="lab-parameter-caption">
        <span>{slider.label} <i>{slider.symbol}</i></span>
        <output className={unknown ? 'incline-unknown-value' : undefined} aria-label={unknown ? `${slider.label} unbekannt` : undefined}>
          {unknown ? `?${unit}` : slider.display}
        </output>
      </div>
      {!unknown && lockedBy && <small>Zum Ändern zuerst {lockedBy} anzeigen.</small>}
    </div>
  )
}

export function InclineParameterControls({ parameters, unknown, onChange }: InclineParameterControlsProps) {
  return (
    <div className="lab-parameters">
      <InclineParameter id="incline-angle" label="Neigungswinkel" symbol="α" value={parameters.angleDeg} min={0} max={55} step={0.1} display={formatAngle(parameters.angleDeg)} unit="°" unknown={unknown.angleDeg} onChange={(angleDeg) => onChange({ ...parameters, angleDeg })} />
      <InclineParameter id="incline-mass" label="Masse" symbol="m" value={parameters.massKg} min={0.25} max={3} step={0.05} display={`${formatDecimal(parameters.massKg)} kg`} unit=" kg" unknown={unknown.massKg} onChange={(massKg) => onChange({ ...parameters, massKg })} />
      <InclineParameter id="static-friction" label="Haftreibung" symbol={<>μ<sub>H</sub></>} value={parameters.staticFriction} min={0} max={0.8} step={0.01} display={formatDecimal(parameters.staticFriction)} unknown={unknown.staticFriction} lockedBy={unknown.kineticFriction ? 'Gleitreibung' : undefined} onChange={(staticFriction) => onChange({ ...parameters, staticFriction, kineticFriction: Math.min(staticFriction, parameters.kineticFriction) })} />
      <InclineParameter id="kinetic-friction" label="Gleitreibung" symbol={<>μ<sub>G</sub></>} value={parameters.kineticFriction} min={0} max={parameters.staticFriction} step={0.01} display={formatDecimal(parameters.kineticFriction)} unknown={unknown.kineticFriction} lockedBy={unknown.staticFriction ? 'Haftreibung' : undefined} onChange={(kineticFriction) => onChange({ ...parameters, kineticFriction })} />
    </div>
  )
}
