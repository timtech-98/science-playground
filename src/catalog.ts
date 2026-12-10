import { lazy } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import { benchEntry } from './lab/benchEntry'

export type Subject = 'physics' | 'chemistry' | 'thermal'

export const subjects: Record<Subject, { label: string; slug: string }> = {
  physics: { label: 'Physik', slug: 'physik' },
  chemistry: { label: 'Chemie', slug: 'chemie' },
  thermal: { label: 'Wärmelehre', slug: 'waermelehre' },
}

interface ExperimentMetadata {
  id: string
  title: string
  subject: Subject
  category: string
  description: string
}

export interface ExperimentLabProps {
  title: string
  subject: string
  category: string
}

export type ExperimentEntry = ExperimentMetadata & (
  | { status: 'ready'; Lab: LazyExoticComponent<ComponentType<ExperimentLabProps>> }
  | { status: 'planned' }
)

export const experiments: readonly ExperimentEntry[] = [
  {
    id: 'schiefe-ebene',
    title: 'Die schiefe Ebene',
    subject: 'physics',
    category: 'Mechanik',
    description: 'Verändere Neigung und Reibung. Beobachte die Kräfte am Körper und finde seine Haftgrenze.',
    status: 'ready',
    Lab: lazy(() => import('./experiments/incline/InclineLab')),
  },
  {
    id: 'bewegungslabor', title: 'Bewegungslabor', subject: 'physics', category: 'Kinematik',
    description: 'Beobachte einen Messwagen und vergleiche seine synchronen Ort-, Geschwindigkeits- und Beschleunigungsdiagramme.',
    ...benchEntry(() => import('./experiments/motion').then((module) => module.motionDefinition)),
  },
  {
    id: 'brems-und-beschleunigungsversuch', title: 'Brems- und Beschleunigungsversuch', subject: 'physics', category: 'Kinematik',
    description: 'Variiere die Anfangsgeschwindigkeit und bestimme Bremszeit und Bremsweg.',
    ...benchEntry(() => import('./experiments/motion').then((module) => module.brakeDefinition)),
  },
  {
    id: 'fall-und-wurflabor', title: 'Fall- und Wurflabor', subject: 'physics', category: 'Kinematik',
    description: 'Vergleiche freien Fall, waagerechten und schrägen Wurf mit Flugbahn und Geschwindigkeitsvektor.',
    ...benchEntry(() => import('./experiments/motion').then((module) => module.projectileDefinition)),
  },
  {
    id: 'kraefte-werkbank', title: 'Kräfte-Werkbank', subject: 'physics', category: 'Dynamik',
    description: 'Ziehe Kraftvektoren auf der Werkbank und finde die Resultierende oder das Gleichgewicht.',
    ...benchEntry(() => import('./experiments/mechanics').then((module) => module.forcesDefinition)),
  },
  {
    id: 'federlabor', title: 'Federlabor', subject: 'physics', category: 'Dynamik',
    description: 'Belaste eine Feder und beobachte Auslenkung, Rückstellkraft und Federenergie.',
    ...benchEntry(() => import('./experiments/mechanics').then((module) => module.springDefinition)),
  },
  {
    id: 'energie-labor', title: 'Energie-Labor', subject: 'physics', category: 'Arbeit und Energie',
    description: 'Verfolge potenzielle, kinetische und durch Reibung umgewandelte Energie entlang einer Bahn.',
    ...benchEntry(() => import('./experiments/mechanics').then((module) => module.energyDefinition)),
  },
  {
    id: 'stosslabor', title: 'Stoßlabor', subject: 'physics', category: 'Impuls',
    description: 'Lass zwei Kugeln auf einer Führung zusammenstoßen und vergleiche ihren Impuls vor und nach dem Stoß.',
    ...benchEntry(() => import('./experiments/mechanics').then((module) => module.collisionDefinition)),
  },
  {
    id: 'fadenpendel', title: 'Das Fadenpendel', subject: 'physics', category: 'Schwingungen',
    description: 'Untersuche, wie Fadenlänge und Auslenkung die Schwingung eines Pendels beeinflussen.',
    ...benchEntry(() => import('./experiments/mechanics').then((module) => module.pendulumDefinition)),
  },
  {
    id: 'atom-baukasten', title: 'Atom-Baukasten', subject: 'chemistry', category: 'Atombau',
    description: 'Verändere Protonen, Neutronen und Elektronen und bestimme Element, Isotop und Ladung.',
    ...benchEntry(() => import('./experiments/chemistry').then((module) => module.atomDefinition)),
  },
  {
    id: 'periodensystem', title: 'Interaktives Periodensystem', subject: 'chemistry', category: 'Atombau',
    description: 'Wähle eines der 118 Elemente auf der 3D-Tafel und untersuche Gruppe, Periode und Eigenschaften.',
    ...benchEntry(() => import('./experiments/chemistry').then((module) => module.periodicDefinition)),
  },
  {
    id: 'molekuel-und-mol-labor', title: 'Molekül- und Mol-Labor', subject: 'chemistry', category: 'Stoffmengen',
    description: 'Kombiniere Atome und berechne aus der Summenformel molare Masse, Teilchenzahl und Konzentration.',
    ...benchEntry(() => import('./experiments/chemistry').then((module) => module.moleculeDefinition)),
  },
  {
    id: 'reaktionsgleichungs-labor', title: 'Reaktionsgleichungs-Labor', subject: 'chemistry', category: 'Stöchiometrie',
    description: 'Ordne Edukte und Produkte an, passe die Koeffizienten an und kontrolliere die Atombilanz.',
    ...benchEntry(() => import('./experiments/chemistry').then((module) => module.reactionDefinition)),
  },
  {
    id: 'saeuren-und-basen', title: 'Säuren und Basen', subject: 'chemistry', category: 'Säure-Base-Chemie',
    description: 'Verdünne eine starke Säure oder Base und vergleiche pH-Wert und Indikatorfarbe.',
    ...benchEntry(() => import('./experiments/chemistry').then((module) => module.acidDefinition)),
  },
  {
    id: 'kalorimeter', title: 'Kalorimeter', subject: 'thermal', category: 'Wärmekapazität',
    description: 'Kombiniere zwei Proben und untersuche, wie Masse, Material und Temperatur die Wärmebilanz bestimmen.',
    ...benchEntry(() => import('./experiments/thermal').then((module) => module.calorimeterDefinition)),
  },
  {
    id: 'phasenwechsel-labor', title: 'Phasenwechsel-Labor', subject: 'thermal', category: 'Phasenübergänge',
    description: 'Erwärme Eis, bis es schmilzt und siedet. Verfolge Temperatur, Energie und Phasenanteile.',
    ...benchEntry(() => import('./experiments/thermal').then((module) => module.phaseDefinition)),
  },
]

export function experimentImage(id: string) {
  return `${import.meta.env.BASE_URL}visuals/${id}.webp`
}

export function experimentHref(id: string) {
  return `#/labor/${id}`
}

export function libraryHref(subject?: Subject) {
  return subject ? `#/experimente/${subjects[subject].slug}` : '#/experimente'
}
