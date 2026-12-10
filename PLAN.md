# Science Playground · Umsetzungsplan

1. **Projektbasis.** Eine lokal ausführbare Vite-Anwendung mit React 19, TypeScript und React Three Fiber. Alle Laufzeit-Assets liegen im Projekt. Der Produktionsbuild besteht aus statischen Dateien.
2. **Physikmodell.** Ein reines TypeScript-Modul berechnet Gewicht, Normalkraft, Hangabtrieb, Coulomb-Reibung und die analytische Bewegung aus der Ruhe. Haft- und Gleitreibung werden getrennt parametrisiert. Die Simulation endet am unteren Messpunkt. Automatisierte Prüfungen decken die Reibungsgrenze, Bewegung und das Messende ab.
3. **Versuchsaufbau.** Eine echte WebGL-Szene mit einer gelenkig gelagerten Holzrampe, einem Metallkörper und einem Labortisch. Lokale PBR-Texturen, Umgebungsreflexionen und gerichtetes Licht erzeugen die Materialwirkung. Der Winkel lässt sich an der Rampe ziehen oder über einen Regler einstellen. Die Kamera bleibt drehbar.
4. **Bedienung.** Ein fokussierter Experimentbildschirm kombiniert 3D-Ansicht, Kraftlegende, Wiedergabe und Zeitachse mit Parametern, Messwerten und Formeln. Kraftvektoren bleiben am Körper verankert. Die Formelansicht erklärt Haftgrenze und Modellannahmen.
5. **Lernaufgabe.** Lernende sagen den kritischen Winkel für einen vorgegebenen Haftreibungskoeffizienten voraus und überprüfen die Schwelle im Versuch. Der Browser speichert eine gelöste Aufgabe lokal.
6. **Abnahme.** Typprüfung, Produktionsbuild und Physiktests ausführen. Die Darstellung, Regler, Ziehbedienung, Zeitleiste, Kraftschalter und Aufgabe im Browser prüfen. Die Startbefehle und Modellgrenzen dokumentieren.
