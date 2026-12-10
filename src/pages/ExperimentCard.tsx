import { ArrowUpRight, Atom, FlaskConical, Thermometer } from 'lucide-react'
import { useState } from 'react'
import { experimentHref, experimentImage, subjects } from '../catalog'
import type { ExperimentEntry } from '../catalog'

const subjectIcons = { physics: Atom, chemistry: FlaskConical, thermal: Thermometer }

function ExperimentPreview({ experiment }: { experiment: ExperimentEntry }) {
  const [failed, setFailed] = useState(false)
  const Icon = subjectIcons[experiment.subject]

  return <div className="catalog-card-media" data-subject={experiment.subject}>
    <div className="catalog-media-fallback" aria-hidden="true"><Icon size={38} strokeWidth={1.2} /></div>
    {!failed && <img src={experimentImage(experiment.id)} alt="" decoding="async" onError={() => setFailed(true)} />}
    {experiment.status === 'planned' && <span className="catalog-status"><span aria-hidden="true" />In Vorbereitung</span>}
  </div>
}

export default function ExperimentCard({ experiment, heading: Heading = 'h3' }: {
  experiment: ExperimentEntry
  heading?: 'h2' | 'h3'
}) {
  const ready = experiment.status === 'ready'
  const content = (
    <>
      <ExperimentPreview experiment={experiment} />
      <div className="catalog-card-body">
        <p className="catalog-card-discipline">
          <span>{subjects[experiment.subject].label}</span><span aria-hidden="true">·</span>{experiment.category}
        </p>
        <Heading className="catalog-card-title">{experiment.title}</Heading>
        <p className="catalog-card-description">{experiment.description}</p>
        {ready && <span className="catalog-card-arrow"><ArrowUpRight size={19} aria-hidden="true" /></span>}
      </div>
    </>
  )

  return (
    <article className={`catalog-card${ready ? ' catalog-card-ready' : ''}`}>
      {ready
        ? <a className="catalog-card-content" href={experimentHref(experiment.id)} aria-label={`${experiment.title} öffnen`}>{content}</a>
        : <div className="catalog-card-content">{content}</div>}
    </article>
  )
}
