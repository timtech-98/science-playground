import { formatAngle } from '../../format'
import type { InclineRun } from '../../physics/incline'

export const inclineGuide = (
  <ol className="lab-guide-steps">
    <li><strong>Rampe einstellen.</strong> Ziehe den Griff am oberen Ende der Rampe oder nutze den Winkelregler. Ziehe auf einer freien Stelle, um die Kamera zu drehen. Zoome mit dem Mausrad oder einer Zwei-Finger-Geste.</li>
    <li><strong>Körper loslassen.</strong> Starte die Messung mit der Wiedergabetaste. Ziehe den Zeitregler, um einzelne Zeitpunkte zu untersuchen.</li>
    <li><strong>Kräfte vergleichen.</strong> Die Pfeillängen sind innerhalb einer Einstellung proportional. Vergleiche die Werte in Newton, wenn du die Masse änderst.</li>
    <li><strong>Größen selbst berechnen.</strong> Stelle den Versuch unter „Parameter“ ein. Wähle unter „Unbekannt“ die gesuchten Größen aus und blende sie zum Vergleichen wieder ein.</li>
  </ol>
)

export function InclineFormulas({ run, hideStaticFriction }: { run: InclineRun; hideStaticFriction?: boolean }) {
  return (
    <div className="lab-formulas">
      <div className="lab-equations" aria-label="Modellgleichungen">
        <div><span className="lab-equation-color" style={{ background: '#ae93ff' }} /><i>F<sub>G</sub></i><span>=</span><span><i>m</i> · <i>g</i></span></div>
        <div><span className="lab-equation-color" style={{ background: '#61ddf0' }} /><i>F<sub>N</sub></i><span>=</span><span><i>F<sub>G</sub></i> · cos(<i>α</i>)</span></div>
        <div><span className="lab-equation-color" style={{ background: '#ff797f' }} /><i>F<sub>H</sub></i><span>=</span><span><i>F<sub>G</sub></i> · sin(<i>α</i>)</span></div>
        <div><span className="lab-equation-color" style={{ background: '#ffb366' }} /><i>F<sub>R</sub></i><span>=</span>{run.sliding ? <span><i>μ<sub>G</sub></i> · <i>F<sub>N</sub></i></span> : <span><i>F<sub>H</sub></i></span>}</div>
        <div><span className="lab-equation-color" /><i>a</i><span>=</span><span>(<i>F<sub>H</sub></i> − <i>F<sub>R</sub></i>) / <i>m</i></span></div>
        <div><span className="lab-equation-color" /><i>v</i><span>=</span><span><i>a</i> · <i>t</i></span></div>
        <div><span className="lab-equation-color" /><i>s</i><span>=</span><span>½ · <i>a</i> · <i>t</i>²</span></div>
      </div>
      <div className="lab-formula-note">
        <p><strong>Haftgrenze</strong><span>α<sub>krit</sub> = arctan(μ<sub>H</sub>){!hideStaticFriction && <> ≈ <b>{formatAngle(run.criticalAngleDeg)}</b></>}</span></p>
        <p>Der Körper rutscht, sobald <i>F<sub>H</sub></i> größer als <i>μ<sub>H</sub> · F<sub>N</sub></i> ist. Es gilt <i>g</i> = 9,81 m/s².</p>
      </div>
    </div>
  )
}
