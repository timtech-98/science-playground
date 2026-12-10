import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { formatDecimal } from '../../format'
import { LabTransport } from '../../lab/LabTransport'
import { createInclineRun, DEFAULT_PARAMETERS, sampleIncline } from '../../physics/incline'
import { InclineParameterControls } from './InclineParameters'
import { InclineForces, InclineMeasurements } from './InclineReadings'
import { InclineFormulas } from './learning'

test('masked inputs and forces omit their values from the rendered controls', () => {
  const parameters = { ...DEFAULT_PARAMETERS, massKg: 2.35, staticFriction: 0.41 }
  const run = createInclineRun(parameters)
  const unknown = { massKg: true, staticFriction: true, parallel: true }

  const inputs = renderToStaticMarkup(<InclineParameterControls parameters={parameters} unknown={unknown} onChange={() => {}} />)
  assert.match(inputs, /Masse unbekannt/)
  assert.match(inputs, /Haftreibung unbekannt/)
  assert.doesNotMatch(inputs, /2,35|0,41|id="(?:incline-mass|static-friction|kinetic-friction)"/)
  assert.match(inputs, /id="incline-angle"/)

  const forces = renderToStaticMarkup(<InclineForces forces={run.forces} unknown={unknown} />)
  assert.match(forces, /Hangabtriebskraft unbekannt/)
  assert.ok(!forces.includes(formatDecimal(run.forces.parallel)))
  assert.ok(forces.includes(formatDecimal(run.forces.normal)))

  const formulas = renderToStaticMarkup(<InclineFormulas run={run} hideStaticFriction />)
  assert.match(formulas, /Haftgrenze/)
  assert.doesNotMatch(formulas, /\d°/)
})

test('the hidden clock still exposes progress and shows measured times when revealed', () => {
  const run = createInclineRun(DEFAULT_PARAMETERS)
  const sample = sampleIncline(run, 0.53)
  const clock = {
    timeS: sample.timeS,
    playing: false,
    slow: false,
    seek: () => {},
    togglePlaying: () => {},
    toggleSpeed: () => {},
  }

  function renderMeasurements(hideTime: boolean) {
    return renderToStaticMarkup(
      <LabTransport clock={clock} durationS={run.durationS} status="Pausiert" hideTime={hideTime} open>
        <InclineMeasurements sample={sample} acceleration={run.accelerationMps2} unknown={{ timeS: hideTime }} />
      </LabTransport>,
    )
  }

  const hidden = renderMeasurements(true)
  assert.match(hidden, /aria-label="Versuchsfortschritt" aria-valuetext="\d+ Prozent"/)
  assert.match(hidden, /Zeit unbekannt/)
  assert.doesNotMatch(hidden, /0,53|1,31/)
  assert.ok(hidden.includes(formatDecimal(sample.speedMps)))

  const visible = renderMeasurements(false)
  assert.match(visible, /aria-label="Simulationszeit" aria-valuetext="0,53 Sekunden"/)
  assert.match(visible, /1,31 s/)
})
