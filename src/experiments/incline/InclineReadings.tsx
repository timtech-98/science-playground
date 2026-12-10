import { Gauge, Ruler, Timer, Zap } from 'lucide-react'
import { formatDecimal } from '../../format'
import type { InclineRun, InclineSample } from '../../physics/incline'
import type { InclineUnknowns } from './InclineUnknowns'

const forceRows = [
  { key: 'gravity', label: 'Gewichtskraft', symbol: 'G', color: '#ae93ff' },
  { key: 'normal', label: 'Normalkraft', symbol: 'N', color: '#61ddf0' },
  { key: 'parallel', label: 'Hangabtriebskraft', symbol: 'H', color: '#ff797f' },
  { key: 'friction', label: 'Reibungskraft', symbol: 'R', color: '#ffb366' },
] as const

export function InclineForces({ forces, unknown }: { forces: InclineRun['forces']; unknown: InclineUnknowns }) {
  return (
    <dl className="lab-forces">
      {forceRows.map(({ key, label, symbol, color }) => (
        <div className="lab-force-row" key={key}>
          <dt><span className="lab-force-dot" style={{ background: color }} />{label}</dt>
          <dd className={unknown[key] ? 'incline-unknown-value' : undefined} aria-label={unknown[key] ? `${label} unbekannt` : undefined}>
            <i>F<sub>{symbol}</sub></i>{unknown[key] ? '?' : formatDecimal(forces[key])} <span>N</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function InclineMeasurements({ sample, acceleration, unknown }: { sample: InclineSample; acceleration: number; unknown: InclineUnknowns }) {
  const rows = [
    { key: 'timeS', Icon: Timer, label: 'Zeit', symbol: 't', unit: 's', value: sample.timeS },
    { key: 'distanceM', Icon: Ruler, label: 'Weg', symbol: 's', unit: 'm', value: sample.distanceM },
    { key: 'speedMps', Icon: Gauge, label: sample.finished ? 'Tempo am Messende' : 'Geschwindigkeit', symbol: 'v', unit: 'm/s', value: sample.speedMps },
    { key: 'accelerationMps2', Icon: Zap, label: 'Beschleunigung', symbol: 'a', unit: 'm/s²', value: acceleration },
  ] as const

  return (
    <dl className="lab-measurements" aria-label="Messwerte">
      {rows.map(({ key, Icon, label, symbol, unit, value }) => (
        <div className="lab-measurement" key={key}>
          <dt><Icon size={14} aria-hidden="true" /> {label} <i>{symbol}</i></dt>
          <dd className={unknown[key] ? 'incline-unknown-value' : undefined} aria-label={unknown[key] ? `${label} unbekannt` : undefined}>
            {unknown[key] ? '?' : formatDecimal(value)} <span>{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
