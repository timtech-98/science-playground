import type { CSSProperties, ReactNode } from 'react'

interface ParameterSliderProps {
  id: string
  label: string
  symbol: ReactNode
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (value: number) => void
}

export function ParameterSlider({ id, label, symbol, value, min, max, step, display, onChange }: ParameterSliderProps) {
  const progress = max > min ? (value - min) / (max - min) * 100 : 0

  return (
    <div className="lab-parameter">
      <div className="lab-parameter-caption">
        <label htmlFor={id}>{label} <i>{symbol}</i></label>
        <output htmlFor={id}>{display}</output>
      </div>
      <input id={id} type="range" className="lab-range" min={min} max={max} step={step} value={value} aria-valuetext={display} disabled={max === min} style={{ '--progress': `${progress}%` } as CSSProperties} onChange={(event) => onChange(event.currentTarget.valueAsNumber)} />
    </div>
  )
}
