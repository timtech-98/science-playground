import { experiments, subjects } from './catalog'
import type { ExperimentEntry, Subject } from './catalog'
import { learningPaths } from './learning/paths'

type Route =
  | { page: 'home' }
  | { page: 'library'; subject?: Subject }
  | { page: 'paths'; pathId?: string }
  | { page: 'knowledge' }
  | { page: 'lab'; experiment: ExperimentEntry }
  | { page: 'missing' }

export function readRoute(hash: string): Route {
  const path = hash.slice(1).replace(/\/$/, '')
  if (path === '') return { page: 'home' }
  if (path === '/experimente') return { page: 'library' }
  if (path === '/lernpfade') return { page: 'paths' }
  if (path === '/wissensbasis') return { page: 'knowledge' }

  const learningPath = learningPaths.find(({ id }) => path === `/lernpfade/${id}`)
  if (learningPath) return { page: 'paths', pathId: learningPath.id }

  const subject = (Object.keys(subjects) as Subject[]).find((key) => path === `/experimente/${subjects[key].slug}`)
  if (subject) return { page: 'library', subject }

  const experiment = experiments.find(({ id }) => path === `/labor/${id}`)
  return experiment ? { page: 'lab', experiment } : { page: 'missing' }
}
