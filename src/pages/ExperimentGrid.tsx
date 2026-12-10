import type { ExperimentEntry } from '../catalog'
import ExperimentCard from './ExperimentCard'

export default function ExperimentGrid({ entries, heading }: {
  entries: readonly ExperimentEntry[]
  heading?: 'h2' | 'h3'
}) {
  return <div className="catalog-grid">
    {entries.map((experiment) => <ExperimentCard key={experiment.id} experiment={experiment} heading={heading} />)}
  </div>
}
