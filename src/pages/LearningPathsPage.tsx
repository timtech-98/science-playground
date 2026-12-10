import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChartNoAxesColumn, ClipboardList, FlaskConical, Lightbulb } from 'lucide-react'
import { experimentHref, experiments } from '../catalog'
import { learningPathHref, learningPaths, learningStages } from '../learning/paths'
import type { LearningPath, LearningStage } from '../learning/paths'
import './pages.css'
import './learning.css'

const stageIcons = {
  understand: BookOpen,
  experiment: FlaskConical,
  predict: Lightbulb,
  evaluate: ChartNoAxesColumn,
  practice: ClipboardList,
} satisfies Record<LearningStage, typeof BookOpen>

function getAvailableExperiments(path: LearningPath) {
  return (path.experimentIds ?? []).flatMap((id) => {
    const experiment = experiments.find((entry) => entry.id === id)
    return experiment?.status === 'ready' ? [experiment] : []
  })
}

function PathOverview() {
  return (
    <div className="public-container learning-container">
      <header className="learning-intro">
        <p className="public-kicker">Naturwissenschaften · SoSe 2026</p>
        <h1>Lernpfade</h1>
        <p className="learning-description">Wähle ein Thema aus deiner Vorlesung. Jeder Pfad führt vom Verstehen zur Anwendung mit deinen eigenen Übungsmaterialien.</p>
      </header>

      <ol className="learning-flow" aria-label="Ablauf eines Lernpfads">
        {learningStages.map(({ id, label }) => {
          const Icon = stageIcons[id]
          return <li key={id}><Icon size={17} aria-hidden="true" /><span>{label}</span></li>
        })}
      </ol>

      <section aria-labelledby="learning-paths-heading">
        <div className="public-section-heading">
          <h2 id="learning-paths-heading">Themen nach Vorlesung</h2>
        </div>
        <div className="learning-path-grid">
          {learningPaths.map((path) => {
            const available = getAvailableExperiments(path).length
            return (
              <a key={path.id} className="learning-path-card" href={learningPathHref(path.id)}>
                <p className="learning-card-meta">
                  <span>{path.lecture}</span>
                  <span className={available ? 'learning-status learning-status-ready' : 'learning-status'}>
                    {available === 1 ? '1 Experiment' : available > 1 ? `${available} Experimente` : 'Themenübersicht'}
                  </span>
                </p>
                <h3>{path.title}</h3>
                <p className="learning-path-topics">{path.topics.slice(0, 3).join(' · ')}</p>
                <ArrowUpRight className="learning-path-arrow" size={20} aria-hidden="true" />
              </a>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function PathDetail({ path }: { path: LearningPath }) {
  const available = getAvailableExperiments(path)
  const includesIncline = available.some(({ id }) => id === 'schiefe-ebene')

  return (
    <div className="public-container learning-container">
      <header className="learning-intro">
        <a className="learning-back" href={learningPathHref()}><ArrowLeft size={15} aria-hidden="true" /> Alle Lernpfade</a>
        <p className="public-kicker">{path.lecture}</p>
        <h1>{path.title}</h1>
        <p className="learning-description">{path.summary}</p>
      </header>

      <div className="learning-detail-grid">
        <aside className="learning-detail-aside learning-path-aside" aria-label="Themen und Versuche">
          {available.length > 0 && (
            <section className="learning-panel" aria-labelledby="learning-experiments-heading">
              <h2 id="learning-experiments-heading">Experimente</h2>
              <ul className="learning-experiment-list">
                {available.map(({ id, title, category }) => (
                  <li key={id}>
                    <a href={experimentHref(id)}>
                      <FlaskConical size={17} aria-hidden="true" />
                      <span><strong>{title}</strong><small>{category}</small></span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="learning-panel learning-topics-panel" aria-labelledby="learning-topics-heading">
            <h2 id="learning-topics-heading">Themen</h2>
            <ul className="learning-topic-list">
              {path.topics.map((topic) => <li key={topic}>{topic}</li>)}
            </ul>
          </section>
        </aside>

        <section className="learning-steps-panel" aria-labelledby="learning-steps-heading">
          <div className="public-section-heading">
            <h2 id="learning-steps-heading">Lernschritte</h2>
          </div>
          <ol className="learning-steps">
            {learningStages.map(({ id, label }) => {
              const Icon = stageIcons[id]
              return (
                <li key={id}>
                  <span className="learning-step-icon"><Icon size={18} aria-hidden="true" /></span>
                  <div>
                    <h3>{label}</h3>
                    <p>{path.steps[id]}</p>
                    {includesIncline && id === 'understand' && (
                      <a className="public-text-link" href="#/wissensbasis">Formeln nachschlagen <ArrowRight size={14} aria-hidden="true" /></a>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </div>
  )
}

export default function LearningPathsPage({ pathId }: { pathId?: string }) {
  const path = learningPaths.find(({ id }) => id === pathId)

  return (
    <main className="public-page learning-page" id="main-content" tabIndex={-1}>
      {path ? <PathDetail path={path} /> : <PathOverview />}
    </main>
  )
}
