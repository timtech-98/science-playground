import { Activity, ChartNoAxesCombined, FunctionSquare, RotateCcw, SlidersHorizontal, Timer } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import type { ExperimentLabProps } from '../catalog'
import { BenchStage } from '../scene/BenchStage'
import { BenchGraphView } from './BenchGraphs'
import { LabTransport } from './LabTransport'
import { LabPanel, LabViewport } from './LabViewport'
import type { LabTool } from './LabViewport'
import { ParameterSlider } from './ParameterSlider'
import { initialBenchValues } from './benchTypes'
import type { BenchDefinition, BenchReading, BenchSceneProps } from './benchTypes'
import { usePlayback } from './usePlayback'
import './bench.css'

type Panel = 'parameters' | 'readings' | 'graphs' | 'model'

function compactViewport() {
  const route = document.querySelector('.lab-route')
  return (route?.clientWidth ?? window.innerWidth) <= 1080 || (route?.clientHeight ?? window.innerHeight) <= 540
}

const formatters = new Map<number, Intl.NumberFormat>()

function formatValue(value: number | string, digits = 2) {
  if (typeof value === 'string') return value
  if (!Number.isFinite(value)) return '–'
  if (!formatters.has(digits)) formatters.set(digits, new Intl.NumberFormat('de-DE', { maximumFractionDigits: digits }))
  return formatters.get(digits)!.format(value)
}

function BenchReadings({ values, compact = false }: { values: readonly BenchReading[]; compact?: boolean }) {
  return <dl className={compact ? 'lab-measurements bench-measurements' : 'bench-reading-list'} aria-label="Messwerte"
    style={compact ? { gridTemplateColumns: `repeat(${Math.min(4, values.length)}, minmax(0, 1fr))` } : undefined}>
    {(compact ? values.slice(0, 4) : values).map(({ label, value, unit, digits }) => (
      <div className={compact ? 'lab-measurement' : undefined} key={label}>
        <dt>{label}</dt><dd>{formatValue(value, digits)}{unit && <span> {unit}</span>}</dd>
      </div>
    ))}
  </dl>
}

export default function BenchLab<Sample>({ definition, title, subject, category }: ExperimentLabProps & { definition: BenchDefinition<Sample> }) {
  const [values, setValues] = useState(() => initialBenchValues(definition.parameters))
  const [activePanel, setActivePanel] = useState<Panel | null>(() => compactViewport() ? null : 'parameters')
  const [transportOpen, setTransportOpen] = useState(true)
  const [cameraReset, setCameraReset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const duration = definition.duration?.(values) ?? 0
  const run = useMemo(() => ({ durationS: duration, values }), [duration, values])
  const clock = usePlayback(run)
  const sample = definition.sample(values, clock.timeS)
  const readings = definition.readings(sample, values)
  const { Scene, Controls, graphs } = definition

  const setValue = useCallback((key: string, value: number) => {
    const parameter = definition.parameters.find((item) => item.key === key)
    if (!parameter || !Number.isFinite(value)) return
    const bounded = Math.min(parameter.max, Math.max(parameter.min, value))
    const snapped = parameter.min + Math.round((bounded - parameter.min) / parameter.step) * parameter.step
    const next = Number(Math.min(parameter.max, Math.max(parameter.min, snapped)).toFixed(10))
    setValues((current) => current[key] === next ? current : { ...current, [key]: next })
  }, [definition])

  const sceneProps: BenchSceneProps<Sample> = { values, sample, timeS: clock.timeS, setValue, preview: false, setDragging }

  const graphSamples = useMemo(() => graphs && duration > 0
    ? Array.from({ length: 121 }, (_, index) => definition.sample(values, duration * index / 120))
    : [], [definition, duration, graphs, values])

  function togglePanel(panel: Panel) {
    setActivePanel((current) => current === panel ? null : panel)
  }

  const tools: LabTool[] = [
    { id: 'parameters', label: 'Parameter', icon: SlidersHorizontal, expanded: activePanel === 'parameters', onToggle: () => togglePanel('parameters') },
    { id: 'readings', label: 'Messwerte', icon: Activity, expanded: activePanel === 'readings', onToggle: () => togglePanel('readings') },
    { id: 'model', label: 'Modell', icon: FunctionSquare, expanded: activePanel === 'model', onToggle: () => togglePanel('model') },
  ]
  if (graphs?.length) tools.splice(2, 0, { id: 'graphs', label: 'Diagramme', icon: ChartNoAxesCombined, expanded: activePanel === 'graphs', onToggle: () => togglePanel('graphs') })
  if (duration > 0) tools.push({ id: 'transport', label: 'Zeitachse', icon: Timer, expanded: transportOpen, onToggle: () => setTransportOpen((open) => !open) })

  return <LabViewport title={title} subject={subject} category={category} tools={tools} onCameraReset={() => setCameraReset((count) => count + 1)}
    hint="Ziehen zum Drehen · Scrollen zum Zoomen"
    guide={<ol className="lab-guide-steps"><li>Stelle unter <strong>Parameter</strong> die Versuchsbedingungen ein.</li><li>{duration > 0 ? 'Starte die Simulation oder wähle einen Zeitpunkt auf der Zeitachse.' : 'Verändere die Anordnung und beobachte die Messwerte.'}</li><li>Unter <strong>Modell</strong> findest du Gleichungen und Annahmen zum Versuch.</li></ol>}
    scene={<BenchStage camera={definition.camera} reset={cameraReset} dragging={dragging}><Scene {...sceneProps} /></BenchStage>}
    transport={duration > 0 ? <LabTransport clock={clock} durationS={duration} secondsPerPlaybackSecond={definition.secondsPerPlaybackSecond} status={clock.playing ? 'Läuft' : clock.timeS >= duration ? 'Messende' : clock.timeS > 0 ? 'Pausiert' : 'Bereit'} open={transportOpen}>
      <BenchReadings values={readings} compact />
    </LabTransport> : <section className="lab-transport lab-glass bench-static-dock"><BenchReadings values={readings} compact /></section>}>
    <LabPanel id="parameters" label="Parameter" icon={SlidersHorizontal} side="right" open={activePanel === 'parameters'} onClose={() => togglePanel('parameters')}
      actions={<button type="button" className="lab-icon" aria-label="Parameter zurücksetzen" title="Parameter zurücksetzen" onClick={() => setValues(initialBenchValues(definition.parameters))}><RotateCcw size={16} aria-hidden="true" /></button>}>
      <div className="lab-parameters bench-controls">
        {definition.parameters.map((parameter) => parameter.options ? (
          <label className="bench-select" key={parameter.key}>{parameter.label}
            <select value={values[parameter.key]} onChange={(event) => setValue(parameter.key, Number(event.target.value))}>
              {parameter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        ) : <ParameterSlider key={parameter.key} id={`bench-${parameter.key}`} label={parameter.label} symbol={parameter.symbol}
          value={values[parameter.key]} min={parameter.min} max={parameter.max} step={parameter.step}
          display={`${formatValue(values[parameter.key], 6)}${parameter.unit ? ` ${parameter.unit}` : ''}`}
          onChange={(value) => setValue(parameter.key, value)} />)}
        {Controls && <Controls {...sceneProps} />}
      </div>
    </LabPanel>
    <LabPanel id="readings" label="Messwerte" icon={Activity} side="left" open={activePanel === 'readings'} onClose={() => togglePanel('readings')}>
      <BenchReadings values={readings} />
    </LabPanel>
    {graphs?.length ? <LabPanel id="graphs" label="Diagramme" icon={ChartNoAxesCombined} side="right" open={activePanel === 'graphs'} onClose={() => togglePanel('graphs')}>
      {duration > 0 ? <div className="bench-graphs">{graphs.map((graph) => <BenchGraphView key={graph.label} graph={graph} samples={graphSamples}
        currentSample={sample} duration={duration} secondsPerPlaybackSecond={definition.secondsPerPlaybackSecond}
        progress={clock.timeS / duration} onSeek={clock.seek} />)}</div>
        : <p className="bench-model">Bei dieser Einstellung bleibt der Aufbau in Ruhe.</p>}
    </LabPanel> : null}
    <LabPanel id="model" label="Modell" icon={FunctionSquare} side="right" open={activePanel === 'model'} onClose={() => togglePanel('model')}>
      <div className="bench-model">{definition.notes.map((note) => <p key={note}>{note}</p>)}</div>
    </LabPanel>
  </LabViewport>
}
