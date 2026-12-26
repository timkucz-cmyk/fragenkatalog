# Fragenkatalog – Regeln für neue Fragen

Diese Datei ist der Maßstab für alle Fragen im Katalog, egal ob Claude oder eine andere KI sie schreibt. Die Regeln stammen aus Tims Entscheidungen und seiner Bewertung von 15 Ankerfragen (Dezember 2026).

## Zweck

Ein Nachschlagewerk für spontane Fragen im Unterricht: im Unterrichtsgespräch, als Einzelauftrag für schnelle Schüler:innen, beim Reinfragen in Gruppenarbeiten und in mündlichen Nachprüfungen. Die Lehrkraft sucht im Moment eine passende Frage und braucht sofort die Erwartung.

## Aufbau

- Fach → Stufe (7, 8, 9, 10, E, Q1, Q2) → Oberthema → Unterthema → Klappen je AFB
- In E, Q1 und Q2 gibt es **zwei getrennte Kataloge**: grundlegendes Niveau (gN) und erhöhtes Niveau (eN). In Klasse 7–10 gibt es kein Niveau.
- **Unterthema = Checklistenpunkt** der Lerntheke zum selben Thema (Lernweg, Phasen und Checkliste in `Lerntheke/inhalte/<stufe>/<thema>/thema.json`). Lücken aus dem Fachcurriculum.
- **4 bis 8 Fragen je Unterthema, AFB und Niveau.** Mehr als 4 nur, wenn weitere Fragen wirklich gut sind und neue Impulsarten oder Kompetenzen erschließen. Im Zweifel 4.
- Physik: zusätzlich zur AFB-Sortierung eine Klappe **„Experimentierphasen“** mit Vertiefungsfragen zum Praktischen (Messung, Aufbau, Fehlerquellen, Auswertung).

## Formulierung der Frage

- **Mit Operator formulieren** (Erläutern Sie, Beschreiben Sie, Begründen Sie, Beurteilen Sie, Nehmen Sie Stellung, Geben Sie … an, Untersuchen Sie …). Keine offenen Wissensfragen wie „Was wissen Sie über …?“ – die laden zum Raten ein, was die Lehrkraft hören will.
- **Eine klare Aufforderung.** Keine angehängten Zusätze („… und was dürfen diese auf keinen Fall sein?“, „Beschreiben Sie Ihren Weg.“), kein „in Worten“.
- **Konkretes Objekt** hilft: eine gegebene Gleichung, eine Schüleraussage zum Beurteilen, ein kleiner Sachkontext. Diese Fragen kamen am besten an.
- **Anrede:** Oberstufe „Sie“, Klasse 7–10 „du“ (wie in den Lerntheken).
- Mündlich vortragbar: kurz, ohne Tabellen, höchstens eine kleine Gleichung oder ein Vektor.
- Fachbegriffe wie im Unterricht (z. B. „Funktion“, nie „Zuordnung“).
- Handregel in Physik immer mit der **linken Hand** und der Elektronenrichtung; bei positiver Ladung zeigt der Daumen entgegen der Bewegung.
- Winkel mit drei Punkten **gegen den Uhrzeigersinn** lesen: $\angle ABC$ hat den Scheitel $B$ und geht von $BA$ gegen den Uhrzeigersinn nach $BC$.

## Erwartung

- **Immer in Stichpunkten**, 2–5 Punkte, kompakt, nicht zu knapp.
- Erst das Ergebnis oder die Kernaussage, dann die Begründung.
- Optional **typische Fehlvorstellung** (ein Satz), wenn es eine echte, häufige gibt.
- Alle Zahlen und Rechnungen sind nachgerechnet.

## AFB-Zuordnung

- Die Angabe ist die **typische** Einstufung. Was im Unterricht schon ähnlich lief, ist höchstens AFB II.
- Begründungen mit starkem verallgemeinerndem Aspekt gehören zu AFB III (Beispiel: Warum beim Winkel Gerade–Ebene der Sinus?).
- **AFB III gN:** weg vom Technischen und Beweislastigen. Stattdessen Randfälle, verallgemeinernde Aussagen, Aussagen beurteilen, Modelle beurteilen (Beispiel: Flugzeug fliegt geradlinig, Hang ist eine Ebene – welche Annahmen, wann versagt das Modell?).
- **eN:** alle Kompetenzen wie im gN (beurteilen, modellieren, argumentieren …), nur auf höherem Niveau: mehr Selbstständigkeit, breitere Beurteilungen, eigene Lösungswege. Aspekte aus AFB III gN dürfen vorkommen. Gelegentlich richtig Technisches ist erlaubt (Beispiele: Darf man beim Skalarprodukt „kürzen“? Ist das Vektorprodukt assoziativ?) – **aber keine Frage, die nur mit einer entscheidenden ersten Idee überhaupt beantwortbar ist.** Jeder nötige Schritt muss ohne Trick erreichbar sein.
- Verdeckte Schwierigkeit: eN liegt grundsätzlich höher, wird aber nicht ausgewiesen.

## Impulsarten

Jede Frage hat genau eine Impulsart. Je Unterthema und AFB möglichst verschiedene. Übliche Werte (erweiterbar):

Bedeutung erläutern · Darstellung lesen · Darstellung wechseln · Verfahren beschreiben · Begründen · Umkehrung · Fehleranalyse · Aussage beurteilen · Ergebnis deuten · Randfall · Grenzen der Regel · Gegenbeispiel · Verallgemeinern · Vernetzen · Verfahren übertragen · Verfahren vergleichen · Modellieren · Modell beurteilen · Modelle vergleichen · Experiment planen · Messung beurteilen

## Kompetenzen

Jede Frage trägt im Feld `k` die Hauptkompetenz (wird nicht angezeigt, dient der Streuung):
- Mathe: K1 Argumentieren, K2 Kommunizieren, K3 Probleme lösen, K4 Modellieren, K5 Darstellungen, K6 Formal/technisch
- Physik: FW (Sachkompetenz), EG (Erkenntnisgewinnung), K (Kommunikation), B (Bewertung)

## Formeln

- KaTeX zwischen `$…$`, im JSON jeden Backslash doppelt (`"$\\vec a\\cdot\\vec b$"`).
- Schreibweise wie in den Lerntheken: Vektoren `\vec a`, **Skalarprodukt `\vec a\circ\vec b`** (`\cdot` nur für Zahl mal Zahl/Vektor), Spaltenvektoren `\begin{pmatrix}1\\\\2\\\\3\end{pmatrix}` (im JSON: `\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}`), Punkte `P(1\mid 2\mid 3)`, Dezimalkomma `2{,}5`, Ebenen `E\colon x_1+2x_2=4`.
- Kein `$` für Geldbeträge o. Ä. – das Zeichen ist für Formeln reserviert.

## Datenformat

Eine Datei je Oberthema: `inhalte/<fach>/<stufe>/<thema>.json`, eingetragen in `katalog.json`.

```json
{
  "fach": "mathe", "stufe": "q1", "titel": "Analytische Geometrie",
  "quelle": "Lerntheke q1/analytische-geometrie (Checkliste)",
  "niveaus": ["gN", "eN"],
  "unterthemen": [
    {
      "id": "c2", "titel": "Skalarprodukt: Orthogonalität, Winkel, Projektion", "phase": "Vektoren und Produkte",
      "fragen": {
        "gN": {
          "I":   [ { "id": "c2-g-1-1", "art": "Bedeutung erläutern", "k": "K6",
                     "f": "Erläutern Sie …", "e": ["…", "…"], "fv": "…" } ],
          "II":  [ … ],
          "III": [ … ]
        },
        "eN": { "I": [ … ], "II": [ … ], "III": [ … ] }
      }
    }
  ]
}
```

- Ohne Niveau (Kl. 7–10): `"niveaus": []` und `"fragen": { "alle": { "I": …, "II": …, "III": … } }`.
- Physik-Experimentierfragen: zusätzlicher Schlüssel `"EXP"` neben `I`, `II`, `III`.
- **IDs sind dauerhaft** (Favoriten hängen daran): `<unterthema>-<g|e|a>-<1|2|3|x>-<lfd. Nr.>`, z. B. `c2-e-3-2`. Nie umnummerieren, neue Fragen bekommen die nächste freie Nummer.
- `fv` ist optional.

## Prüfung vor der Übernahme

1. Jede Rechnung, jeder Zahlenwert und jedes Gegenbeispiel per Code nachrechnen.
2. Regeln oben abhaken (Operator, eine Aufforderung, Anrede, Stichpunkte, AFB, Impulsart verschieden).
3. eN-Fragen: Ist jeder Schritt ohne entscheidende Trick-Idee erreichbar?
4. `node werkzeug/pruefen.mjs` (JSON, IDs eindeutig, Anzahl 4–8, KaTeX fehlerfrei).
