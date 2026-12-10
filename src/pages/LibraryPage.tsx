import { Atom, FlaskConical, LayoutGrid, Thermometer } from 'lucide-react'
import { experiments, libraryHref, subjects } from '../catalog'
import type { Subject } from '../catalog'
import ExperimentGrid from './ExperimentGrid'
import './pages.css'

const subjectIcons = { physics: Atom, chemistry: FlaskConical, thermal: Thermometer }
const subjectFilters = [
  { key: undefined, label: 'Alle', icon: LayoutGrid },
  ...(Object.keys(subjects) as Subject[]).map((key) => ({ key, label: subjects[key].label, icon: subjectIcons[key] })),
]

export default function LibraryPage({ subject }: { subject?: Subject }) {
  const visibleExperiments = experiments.filter((experiment) => !subject || experiment.subject === subject)

  return (
    <main className="public-page library-page" id="main-content" tabIndex={-1}>
      <div className="public-container library-container">
        <div className="library-intro">
          <h1>Experimentbibliothek</h1>
          <p>Wähle ein 3D-Experiment aus Physik, Chemie oder Wärmelehre.</p>
        </div>

        <nav className="library-filters" aria-label="Experimente nach Fach">
          {subjectFilters.map(({ key, label, icon: Icon }) => (
            <a key={label} href={libraryHref(key)} aria-current={subject === key ? 'page' : undefined}>
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" /> {label}
            </a>
          ))}
        </nav>

        <section aria-label={subject ? `${subjects[subject].label}-Experimente` : 'Alle Experimente'}>
          {visibleExperiments.length > 0
            ? <ExperimentGrid entries={visibleExperiments} heading="h2" />
            : <p className="library-empty">Für dieses Fach sind noch keine Experimente eingetragen.</p>}
        </section>
      </div>
    </main>
  )
}
