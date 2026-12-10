import { Activity, EyeOff, FunctionSquare, RotateCcw, SlidersHorizontal, Timer } from 'lucide-react'
import { lazy, useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import type { ExperimentLabProps } from '../../catalog'
import { LabPanel, LabViewport } from '../../lab/LabViewport'
import { LabTransport } from '../../lab/LabTransport'
import { usePlayback } from '../../lab/usePlayback'
import { createInclineRun, DEFAULT_PARAMETERS, sampleIncline } from '../../physics/incline'
import type { InclineParameters } from '../../physics/incline'
import { InclineParameterControls } from './InclineParameters'
import { InclineForces, InclineMeasurements } from './InclineReadings'
import { InclineUnknownControls } from './InclineUnknowns'
import type { InclineQuantity, InclineUnknowns } from './InclineUnknowns'
import { InclineFormulas, inclineGuide } from './learning'
import './incline.css'

const InclineScene = lazy(() => import('../../scene/InclineScene'))
type DetailPanel = 'parameters' | 'formulas' | 'unknowns'
type Panel = DetailPanel | 'forces'

function subscribeToLayout(listener: () => void) {
  const route = document.querySelector('.lab-route')
  const observer = new ResizeObserver(listener)
  if (route) observer.observe(route)
  window.addEventListener('resize', listener)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', listener)
  }
}

function isCompactLayout() {
  const width = document.querySelector('.lab-route')?.clientWidth ?? window.innerWidth
  return width <= 1080 || window.innerHeight <= 540
}

export default function InclineLab({ title, subject, category }: ExperimentLabProps) {
  const [parameters, setParameters] = useState<InclineParameters>(DEFAULT_PARAMETERS)
  const [unknown, setUnknown] = useState<InclineUnknowns>({})
  const [vectors, setVectors] = useState(true)
  const [cameraReset, setCameraReset] = useState(0)
  const [forcesOpen, setForcesOpen] = useState(true)
  const [detailPanel, setDetailPanel] = useState<DetailPanel | null>('parameters')
  const [compactPanel, setCompactPanel] = useState<Panel | null>(null)
  const [transportOpen, setTransportOpen] = useState(true)
  const compact = useSyncExternalStore(subscribeToLayout, isCompactLayout)
  const run = useMemo(() => createInclineRun(parameters), [parameters])
  const clock = usePlayback(run)
  const sample = sampleIncline(run, clock.timeS)
  const status = !run.sliding ? 'Körper haftet' : sample.finished ? 'Messende' : clock.playing ? 'Läuft' : sample.timeS > 0 ? 'Pausiert' : 'Bereit'

  const changeAngle = useCallback((angleDeg: number) => {
    if (unknown.angleDeg) return
    setParameters((current) => current.angleDeg === angleDeg ? current : { ...current, angleDeg })
  }, [unknown.angleDeg])

  function resetParameters() {
    const lockFriction = unknown.staticFriction || unknown.kineticFriction
    setParameters((current) => {
      const next = {
        angleDeg: unknown.angleDeg ? current.angleDeg : DEFAULT_PARAMETERS.angleDeg,
        massKg: unknown.massKg ? current.massKg : DEFAULT_PARAMETERS.massKg,
        staticFriction: lockFriction ? current.staticFriction : DEFAULT_PARAMETERS.staticFriction,
        kineticFriction: lockFriction ? current.kineticFriction : DEFAULT_PARAMETERS.kineticFriction,
      }
      return next.angleDeg === current.angleDeg && next.massKg === current.massKg
        && next.staticFriction === current.staticFriction && next.kineticFriction === current.kineticFriction
        ? current : next
    })
  }

  function toggleUnknown(quantity: InclineQuantity) {
    setUnknown((current) => ({ ...current, [quantity]: !current[quantity] }))
  }

  function panelOpen(panel: Panel) {
    if (compact) return compactPanel === panel
    return panel === 'forces' ? forcesOpen : detailPanel === panel
  }

  function togglePanel(panel: Panel) {
    if (compact) setCompactPanel((open) => open === panel ? null : panel)
    else if (panel === 'forces') setForcesOpen((open) => !open)
    else setDetailPanel((open) => open === panel ? null : panel)
  }

  return (
    <LabViewport
      title={title}
      subject={subject}
      category={category}
      guide={inclineGuide}
      hint={unknown.angleDeg ? 'Ziehen zum Drehen' : 'Ziehen zum Drehen · Griff ziehen für Winkel'}
      onCameraReset={() => setCameraReset((reset) => reset + 1)}
      scene={<InclineScene angleDeg={parameters.angleDeg} distanceM={sample.distanceM} forces={run.forces} showForces={vectors} onAngleChange={changeAngle} cameraReset={cameraReset} hidden={unknown} />}
      tools={[
        { id: 'parameters', label: 'Parameter', icon: SlidersHorizontal, expanded: panelOpen('parameters'), onToggle: () => togglePanel('parameters') },
        { id: 'forces', label: 'Kräfte', icon: Activity, expanded: panelOpen('forces'), onToggle: () => togglePanel('forces') },
        { id: 'formulas', label: 'Formeln', icon: FunctionSquare, expanded: panelOpen('formulas'), onToggle: () => togglePanel('formulas') },
        { id: 'unknowns', label: 'Unbekannt', icon: EyeOff, expanded: panelOpen('unknowns'), onToggle: () => togglePanel('unknowns') },
        { id: 'transport', label: 'Zeitachse', icon: Timer, expanded: transportOpen, onToggle: () => setTransportOpen((open) => !open) },
      ]}
      transport={<LabTransport clock={clock} durationS={run.durationS} blocked={!run.sliding} status={status} hideTime={unknown.timeS} open={transportOpen}>
        <InclineMeasurements sample={sample} acceleration={run.accelerationMps2} unknown={unknown} />
      </LabTransport>}
    >
      <LabPanel id="forces" label="Kräfte" icon={Activity} side="left" open={panelOpen('forces')} onClose={() => togglePanel('forces')} actions={
        <button type="button" className="lab-switch" role="switch" aria-checked={vectors} aria-label="Kraftvektoren anzeigen" title="Kraftvektoren anzeigen" onClick={() => setVectors((shown) => !shown)}><span /></button>
      }>
        <InclineForces forces={run.forces} unknown={unknown} />
      </LabPanel>

      <LabPanel id="parameters" label="Parameter" icon={SlidersHorizontal} side="right" open={panelOpen('parameters')} onClose={() => togglePanel('parameters')} actions={
        <button type="button" className="lab-icon" aria-label="Parameter zurücksetzen" title="Parameter zurücksetzen" onClick={resetParameters}><RotateCcw size={16} aria-hidden="true" /></button>
      }>
        <InclineParameterControls parameters={parameters} unknown={unknown} onChange={setParameters} />
      </LabPanel>

      <LabPanel id="formulas" label="Formeln" icon={FunctionSquare} side="right" open={panelOpen('formulas')} onClose={() => togglePanel('formulas')}>
        <InclineFormulas run={run} hideStaticFriction={unknown.staticFriction} />
      </LabPanel>

      <LabPanel id="unknowns" label="Unbekannte Größen" icon={EyeOff} side="right" open={panelOpen('unknowns')} onClose={() => togglePanel('unknowns')}>
        <InclineUnknownControls unknown={unknown} onToggle={toggleUnknown} onRevealAll={() => setUnknown({})} />
      </LabPanel>
    </LabViewport>
  )
}
