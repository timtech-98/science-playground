# Science Playground

> 🚧 **Noch in Entwicklung.** Das Labor lässt sich schon ausprobieren, es ist aber noch nicht fertig. Versuche und Funktionen können sich noch ändern.

Ein 3D-Labor im Browser: bisher 16 interaktive Versuche aus Physik, Chemie und Wärmelehre, zum Ausprobieren und Nachrechnen.

**[Direkt im Browser ausprobieren](https://timtech-98.github.io/science-playground/)**

![Versuch Die schiefe Ebene mit eingeblendeten Kraftpfeilen](docs/schiefe-ebene.webp)

## Warum es das gibt

Physik und Chemie versteht man am besten, wenn man etwas ausprobiert. Statt nur Formeln zu lernen, wollte ich selbst an den Werten drehen und sehen, was sich dadurch ändert.

Für jede Aufgabe einen echten Versuch aufzubauen, ist aber ziemlich aufwendig. Deshalb gibt es das Labor jetzt im Browser, gebaut mithilfe von Coding-Agenten. Vielleicht hilft es irgendwann auch anderen Studierenden.

## Was man damit machen kann

- **Experimentieren:** Parameter wie Winkel, Masse oder Temperatur ändern und die Wirkung in 3D beobachten.
- **Nachvollziehen:** Messwerte, Diagramme und Formeln einblenden, die Messung pausieren oder in Zeitlupe ansehen.
- **Üben:** Bei der schiefen Ebene einzelne Größen verdecken und daraus eigene Aufgaben machen.
- **Lernen:** Sieben Lernpfade führen durch die Themen.

| Fach | Versuche |
| --- | --- |
| **Physik** | Schiefe Ebene, Bewegungslabor, Brems- und Beschleunigungsversuch, Fall- und Wurflabor, Kräfte-Werkbank, Federlabor, Energie-Labor, Stoßlabor, Fadenpendel |
| **Chemie** | Atom-Baukasten, Periodensystem, Molekül- und Mol-Labor, Reaktionsgleichungs-Labor, Säuren und Basen |
| **Wärmelehre** | Kalorimeter, Phasenwechsel-Labor |

![Experimentbibliothek mit Vorschaubildern](docs/experimente.webp)

## Selbst starten

Du brauchst [Node.js](https://nodejs.org) 22.12 oder neuer (oder 20.19+) und einen Browser mit WebGL 2.

```sh
git clone https://github.com/timtech-98/science-playground.git
cd science-playground
npm ci
npm run dev
```

Danach läuft das Labor unter <http://127.0.0.1:5173>.

| Befehl | Was er macht |
| --- | --- |
| `npm test` | prüft die Berechnungen |
| `npm run build` | prüft die Typen und baut die fertige Version nach `dist/` |
| `npm run preview` | zeigt die fertige Version lokal an |

## Technik

React 19, TypeScript, Three.js mit React Three Fiber und Vite. Es gibt kein Backend, die App besteht nur aus statischen Dateien.

```
src/
  physics/      Berechnungen und ihre Tests, unabhängig von der Oberfläche
  experiments/  die einzelnen Versuche
  lab/          gemeinsame Laboroberfläche: Parameter, Messwerte, Zeitachse
  scene/        3D-Raum, Licht und Materialien
  learning/     Lernpfade
  pages/        Startseite, Bibliothek, Wissensbasis
  catalog.ts    Liste aller Versuche
```

<details>
<summary><b>Einen Versuch ergänzen</b></summary>

1. Unter `src/experiments/` eine [`BenchDefinition`](src/lab/benchTypes.ts) mit Parametern, Modell, Messwerten und 3D-Aufbau anlegen. Beispiele stehen in [`src/experiments/motion/`](src/experiments/motion/).
2. Die Berechnung als eigenes Modul in `src/physics/` schreiben.
3. Den Versuch in [`src/catalog.ts`](src/catalog.ts) eintragen und ein Vorschaubild als `public/visuals/<id>.webp` ablegen.
4. Bei Bedarf in [`src/learning/paths.ts`](src/learning/paths.ts) einem Lernpfad zuordnen.

</details>

## Wie gerechnet wird

Die Versuche sind vereinfachte Modelle, wie man sie aus der Vorlesung kennt. Bei der schiefen Ebene bleibt der Körper liegen, solange die Haftreibung reicht:

$$mg\sin\alpha \le \mu_H mg\cos\alpha$$

Sonst rutscht er mit

$$a = g(\sin\alpha - \mu_G\cos\alpha)$$

Luftwiderstand und Drehung sind dabei vernachlässigt.

Grundlagen: OpenStax University Physics zu [Reibung](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction), [Wurf](https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion), [Pendel](https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums), [Kalorimetrie](https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry) und [Phasenübergängen](https://openstax.org/books/university-physics-volume-2/pages/1-5-phase-changes), dazu das [IUPAC-Periodensystem](https://iupac.org/what-we-do/periodic-table-of-elements/) und die [Atomgewichte der CIAAW](https://www.ciaaw.org/abridged-atomic-weights.htm).

## Quellen

Holztexturen und Umgebungslicht stammen von Poly Haven (CC0), Details stehen in der [Materialübersicht](public/materials/ATTRIBUTION.md).
