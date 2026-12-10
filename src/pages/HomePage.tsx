import { ArrowRight, Play } from 'lucide-react'
import { experimentHref, experiments, libraryHref } from '../catalog'
import ExperimentGrid from './ExperimentGrid'
import './pages.css'

const heroImage = `${import.meta.env.BASE_URL}visuals/hero.webp`

export default function HomePage() {
  const available = experiments.find((experiment) => experiment.status === 'ready')
  const featured = ['schiefe-ebene', 'bewegungslabor', 'atom-baukasten']
    .map((id) => experiments.find((experiment) => experiment.id === id))
    .filter((experiment) => experiment !== undefined)

  return (
    <main className="public-page home-page" id="main-content" tabIndex={-1}>
      <section className="home-hero" aria-labelledby="home-title">
        <img className="home-hero-image" src={heroImage} alt="" fetchPriority="high" decoding="async" />
        <div className="public-container home-hero-layout">
          <div className="home-hero-copy">
            <p className="public-kicker">Interaktives 3D-Labor</p>
            <h1 id="home-title">Wissenschaft<br />zum Anfassen.</h1>
            <p className="home-hero-description">Dein virtuelles Labor für Physik, Chemie und Wärmelehre. Verändere die Versuchsbedingungen und überprüfe deine Vorhersagen in 3D.</p>
            <div className="home-hero-actions">
              {available && <a className="public-button public-button-primary" href={experimentHref(available.id)}><Play size={16} fill="currentColor" aria-hidden="true" /> Experiment starten</a>}
              <a className={`public-button ${available ? 'public-button-secondary' : 'public-button-primary'}`} href={libraryHref()}>Bibliothek ansehen <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="public-container home-featured" aria-labelledby="featured-title">
          <div className="public-section-heading">
            <h2 id="featured-title">Experimente entdecken</h2>
            <a className="public-text-link" href={libraryHref()}>Alle Experimente <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
          <ExperimentGrid entries={featured} />
        </section>
      )}
    </main>
  )
}
