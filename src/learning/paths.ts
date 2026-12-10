export const learningStages = [
  { id: 'understand', label: 'Verstehen' },
  { id: 'experiment', label: 'Experimentieren' },
  { id: 'predict', label: 'Vorhersagen' },
  { id: 'evaluate', label: 'Auswerten' },
  { id: 'practice', label: 'Aufgaben lösen' },
] as const

export type LearningStage = (typeof learningStages)[number]['id']

export interface LearningPath {
  id: string
  title: string
  lecture: string
  summary: string
  topics: readonly string[]
  steps: Record<LearningStage, string>
  experimentIds?: readonly string[]
}

export const learningPaths: readonly LearningPath[] = [
  {
    id: 'grundlagen-und-messen',
    title: 'Grundlagen & Messen',
    lecture: 'VL 01',
    summary: 'Arbeite mit Messwerten aus deiner Vorlesung. Rechne Einheiten um und begründe, wie genau du ein Ergebnis angeben kannst.',
    topics: ['Physikalische Größen', 'SI-Einheiten', 'Einheitenumrechnung', 'Dichte', 'Signifikante Stellen', 'Messunsicherheit'],
    steps: {
      understand: 'Ordne physikalischen Größen ihre Einheiten zu und unterscheide Messwert und Messunsicherheit.',
      experiment: 'Erfasse Masse und Volumen eines Körpers mit Messgeräten oder Messdaten aus deinem Übungsblatt.',
      predict: 'Schätze vor der Rechnung, in welcher Größenordnung die Dichte liegen sollte.',
      evaluate: 'Berechne die Dichte, gib die Einheit an und begründe die Stellenzahl des Ergebnisses.',
      practice: 'Rechne die Einheiten aus deinem Übungsblatt um und vergleiche die Ergebnisse.',
    },
  },
  {
    id: 'kinematik',
    title: 'Kinematik',
    lecture: 'VL 01, 03, 04',
    summary: 'Verfolge die Bewegung eines Wagens und eines Wurfkörpers. Vergleiche deine Vorhersagen mit den Diagrammen.',
    topics: ['Gleichförmige und beschleunigte Bewegung', 'Geschwindigkeit', 'Beschleunigung', 'Diagramme', 'Freier Fall', 'Wurfbewegungen'],
    steps: {
      understand: 'Beschreibe eine Bewegung mit Ort, Zeit, Geschwindigkeit und Beschleunigung.',
      experiment: 'Variiere im Bewegungslabor die Anfangsgeschwindigkeit und Beschleunigung. Starte im Wurflabor einen Körper mit unterschiedlichen Abwurfwinkeln.',
      predict: 'Skizziere die Ort-Zeit-Kurve bei konstanter Geschwindigkeit und bei konstanter Beschleunigung. Sage voraus, wie sich der Bremsweg bei höherem Starttempo ändert.',
      evaluate: 'Vergleiche deine Skizzen mit den synchronen Messkurven. Lies den Bremsweg am Stillstand ab und überprüfe die Flugzeit im Wurflabor.',
      practice: 'Bestimme eine fehlende Bewegungsgröße aus den Angaben deines Übungsblatts und prüfe sie in einem passenden Versuch.',
    },
    experimentIds: ['bewegungslabor', 'brems-und-beschleunigungsversuch', 'fall-und-wurflabor'],
  },
  {
    id: 'dynamik-und-kraefte',
    title: 'Dynamik & Kräfte',
    lecture: 'VL 05/06',
    summary: 'Untersuche Kraftvektoren, Reibung und Schwingungen an einer Rampe, einer Feder und einem Pendel.',
    topics: ['Newtonsche Gesetze', 'Kräfteaddition', 'Kräftezerlegung', 'Reibung', 'Federkraft', 'Gravitation', 'Schiefe Ebene'],
    steps: {
      understand: 'Zerlege Kräfte in Komponenten. Bestimme die Kraft entlang der Rampe und die rücktreibende Kraft bei Feder und Pendel.',
      experiment: 'Verändere die Kraftvektoren an der Werkbank. Stelle anschließend Winkel und Reibung an der Rampe oder Masse und Federkonstante am Federlabor ein.',
      predict: 'Wähle eine Größe aus deinem Übungsblatt. Markiere sie an der schiefen Ebene als unbekannt und berechne sie aus den gegebenen Werten.',
      evaluate: 'Zeige die gesuchte Größe wieder an und vergleiche sie mit deinem Ergebnis. Untersuche beim Pendel, wie sich eine längere Aufhängung auf die Schwingungsdauer auswirkt.',
      practice: 'Finde eine Einstellung, bei der sich die Kraftvektoren aufheben. Begründe das Gleichgewicht anhand ihrer Komponenten.',
    },
    experimentIds: ['schiefe-ebene', 'kraefte-werkbank', 'federlabor', 'fadenpendel'],
  },
  {
    id: 'arbeit-energie-und-impuls',
    title: 'Arbeit, Energie & Impuls',
    lecture: 'VL 07/08',
    summary: 'Stelle Energie- und Impulsbilanzen für eine Bewegung mit Reibung und für einen Zusammenstoß auf.',
    topics: ['Mechanische Arbeit', 'Energieumwandlung', 'Energieerhaltung', 'Leistung', 'Impuls', 'Stöße'],
    steps: {
      understand: 'Ordne einer Situation die passenden Größen zu. Unterscheide zwischen Arbeit, Energie, Leistung und Impuls.',
      experiment: 'Variiere im Energie-Labor die Reibung. Ändere im Stoßlabor Massen und Geschwindigkeiten und vergleiche die Messwerte vor und nach dem Kontakt.',
      predict: 'Schätze, welche Energieformen sich ändern oder in welche Richtung sich ein Körper nach dem Stoß bewegt.',
      evaluate: 'Prüfe die Gesamtenergie im Energie-Labor. Vergleiche beim Stoß den Gesamtimpuls und die kinetische Energie vor und nach dem Kontakt.',
      practice: 'Berechne eine fehlende Größe aus einem Energie- oder Stoßbeispiel deines Übungsblatts.',
    },
    experimentIds: ['energie-labor', 'stosslabor'],
  },
  {
    id: 'stoffe-und-atome',
    title: 'Chemie – Stoffe & Atome',
    lecture: 'VL 09',
    summary: 'Baue Atome und Ionen aus ihren Teilchen auf und ordne die zugehörigen Elemente im Periodensystem ein.',
    topics: ['Elemente', 'Verbindungen', 'Atombau', 'Isotope', 'Ionen', 'Periodensystem', 'Chemische Bindungen'],
    steps: {
      understand: 'Ordne Elemente im Periodensystem ein und unterscheide zwischen Atom, Isotop und Ion.',
      experiment: 'Variiere im Atom-Baukasten die Teilchenzahlen und schlage das gewählte Element im interaktiven Periodensystem nach.',
      predict: 'Sage voraus, was sich ändert, wenn die Protonen-, Neutronen- oder Elektronenzahl variiert.',
      evaluate: 'Prüfe mit dem Periodensystem, welches Element vorliegt. Vergleiche anschließend Massenzahl und Ladung.',
      practice: 'Ergänze fehlende Teilchenzahlen oder Elementsymbole auf deinem Übungsblatt.',
    },
    experimentIds: ['atom-baukasten', 'periodensystem'],
  },
  {
    id: 'stoffmengen-und-reaktionen',
    title: 'Chemie – Stoffmengen & Reaktionen',
    lecture: 'VL 10',
    summary: 'Verbinde Summenformeln mit Stoffmengen, gleiche Reaktionsgleichungen aus und untersuche den pH-Wert bei einer Titration.',
    topics: ['Chemische Formeln', 'Mol', 'Molare Masse', 'Konzentration', 'Reaktionsgleichungen', 'Stöchiometrie'],
    steps: {
      understand: 'Lies Summenformeln und unterscheide zwischen Stoffmenge, Masse und Konzentration.',
      experiment: 'Vergleiche Molekülformeln und Stoffmengen im Mol-Labor. Verändere im Reaktionsgleichungs-Labor die Koeffizienten von Edukten und Produkten.',
      predict: 'Schätze die Mengenverhältnisse, indem du die Atome auf beiden Seiten zählst.',
      evaluate: 'Prüfe die Atombilanz und leite die Stoffmengenverhältnisse aus den Koeffizienten ab. Vergleiche im Säure-Base-Labor Konzentration und pH-Wert.',
      practice: 'Berechne eine Stoffmenge, Masse oder Konzentration aus deinem Übungsblatt und prüfe einen passenden Fall im Labor.',
    },
    experimentIds: ['molekuel-und-mol-labor', 'reaktionsgleichungs-labor', 'saeuren-und-basen'],
  },
  {
    id: 'waermelehre',
    title: 'Wärmelehre',
    lecture: 'VL 11',
    summary: 'Miss den Temperaturausgleich zwischen zwei Proben und beobachte, was beim Schmelzen und Sieden mit der zugeführten Wärme geschieht.',
    topics: ['Wärme', 'Temperatur', 'Innere Energie', 'Wärmekapazität', 'Mischungstemperatur', 'Phasenübergänge'],
    steps: {
      understand: 'Unterscheide Wärme, Temperatur und innere Energie. Ordne die Wärmekapazität dem betrachteten Körper zu.',
      experiment: 'Wähle im Kalorimeter zwei Materialien mit unterschiedlichen Starttemperaturen. Variiere danach im Phasenwechsel-Labor die Heizleistung.',
      predict: 'Schätze, wie sich die Temperatur beim Mischen oder bei weiterer Energiezufuhr entwickelt.',
      evaluate: 'Vergleiche deine Vorhersage mit den Messwerten. Begründe auffällige Abschnitte der Temperaturkurve.',
      practice: 'Berechne eine Mischungstemperatur oder die benötigte Wärme aus den Angaben deines Übungsblatts.',
    },
    experimentIds: ['kalorimeter', 'phasenwechsel-labor'],
  },
]

export function learningPathHref(pathId?: string) {
  return pathId ? `#/lernpfade/${pathId}` : '#/lernpfade'
}
