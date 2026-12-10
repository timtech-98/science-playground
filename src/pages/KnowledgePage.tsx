import { ArrowRight, FlaskConical } from 'lucide-react'
import { experimentHref } from '../catalog'
import { formatDecimal } from '../format'
import { GRAVITY, TRAVEL_M } from '../physics/incline'
import './pages.css'
import './learning.css'

export default function KnowledgePage() {
  return (
    <main className="public-page learning-page" id="main-content" tabIndex={-1}>
      <div className="public-container learning-container">
        <header className="learning-intro">
          <p className="public-kicker">Physik · Mechanik</p>
          <h1>Wissensbasis</h1>
          <p className="learning-description">Formeln für die schiefe Ebene und Hinweise zum Nachrechnen eigener Aufgaben.</p>
        </header>

        <div className="learning-detail-grid">
          <div className="knowledge-formulas">
            <section className="learning-panel" aria-labelledby="knowledge-forces-heading">
              <h2 id="knowledge-forces-heading">Kräfte an der Rampe</h2>
              <dl className="knowledge-equations">
                <div>
                  <dt>Gewichtskraft</dt>
                  <dd><var>F<sub>G</sub></var> = <var>m</var> · <var>g</var></dd>
                </div>
                <div>
                  <dt>Normalkraft</dt>
                  <dd><var>F<sub>N</sub></var> = <var>F<sub>G</sub></var> · cos(<var>α</var>)</dd>
                </div>
                <div>
                  <dt>Hangabtriebskraft</dt>
                  <dd><var>F<sub>H</sub></var> = <var>F<sub>G</sub></var> · sin(<var>α</var>)</dd>
                </div>
                <div>
                  <dt>Reibung beim Haften</dt>
                  <dd><var>F<sub>R</sub></var> = <var>F<sub>H</sub></var></dd>
                </div>
                <div>
                  <dt>Reibung beim Gleiten</dt>
                  <dd><var>F<sub>R</sub></var> = <var>μ<sub>G</sub></var> · <var>F<sub>N</sub></var></dd>
                </div>
                <div>
                  <dt>Kritischer Winkel</dt>
                  <dd><var>α<sub>krit</sub></var> = arctan(<var>μ<sub>H</sub></var>)</dd>
                </div>
              </dl>
              <p>Der Körper beginnt zu gleiten, sobald der Neigungswinkel <var>α</var> größer als der kritische Winkel ist. <var>μ<sub>H</sub></var> und <var>μ<sub>G</sub></var> sind die Haft- und Gleitreibungskoeffizienten. Mit <var>m</var> in Kilogramm und <var>g</var> = {formatDecimal(GRAVITY)} m/s² ergeben sich die Kräfte in Newton.</p>
            </section>

            <section className="learning-panel" aria-labelledby="knowledge-motion-heading">
              <h2 id="knowledge-motion-heading">Bewegung aus der Ruhe</h2>
              <dl className="knowledge-equations">
                <div>
                  <dt>Beschleunigung</dt>
                  <dd><var>a</var> = (<var>F<sub>H</sub></var> − <var>F<sub>R</sub></var>) / <var>m</var></dd>
                </div>
                <div>
                  <dt>Geschwindigkeit</dt>
                  <dd><var>v</var> = <var>a</var> · <var>t</var></dd>
                </div>
                <div>
                  <dt>Zurückgelegter Weg</dt>
                  <dd><var>s</var> = ½ · <var>a</var> · <var>t</var><sup>2</sup></dd>
                </div>
              </dl>
              <p>Die positive Richtung verläuft hangabwärts. Bei fest eingestellter Neigung und Reibung ist die Beschleunigung konstant. Beim Gleiten endet die Messung nach {formatDecimal(TRAVEL_M)} m und zeigt die Geschwindigkeit am unteren Messpunkt.</p>
            </section>
          </div>

          <aside className="learning-detail-aside" aria-label="Anwendung im Labor">
            <section className="learning-panel knowledge-workflow" aria-labelledby="knowledge-workflow-heading">
              <h2 id="knowledge-workflow-heading">Mit eigenen Aufgaben arbeiten</h2>
              <ol>
                <li>Stelle die Versuchsbedingungen unter <strong>Parameter</strong> ein.</li>
                <li>Öffne <strong>Unbekannt</strong> und markiere die gesuchten Parameter, Kräfte oder Messwerte. Sie erscheinen mit einem Fragezeichen.</li>
                <li>Berechne die gesuchte Größe und führe den Versuch aus. Eine ausgeblendete Eingabe behält ihren eingestellten Wert.</li>
                <li>Zeige den Wert zum Vergleich wieder an oder wähle <strong>Alle anzeigen</strong>.</li>
              </ol>
              <a className="public-button public-button-primary" href={experimentHref('schiefe-ebene')}>
                <FlaskConical size={17} aria-hidden="true" /> Schiefe Ebene öffnen <ArrowRight size={15} aria-hidden="true" />
              </a>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
