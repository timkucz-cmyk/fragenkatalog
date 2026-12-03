# Fragenkatalog

Nachschlagewerk mit Impulsfragen für den Mathe- und Physikunterricht (LMG Uetersen), sortiert nach Fach, Stufe, Thema, Unterthema und Anforderungsbereich. Gedacht für das Unterrichtsgespräch, Einzelaufträge, Gruppenarbeiten und mündliche Prüfungen – jede Frage mit kurzer Erwartung.

**Online:** https://timkucz-cmyk.github.io/fragenkatalog/

## Bedienung

- Fach oben rechts, Stufe und (in E, Q1, Q2) Niveau gN/eN im Auswahlblock
- Thema wählen → Unterthema links → Klappen AFB I/II/III (Physik zusätzlich „Experimentierphasen“)
- Suche: durchsucht Fragen, Erwartungen und Themen der aktuellen Stufe; Synonyme (`synonyme.json`) werden mitgesucht; „auch andere Stufen“ erweitert auf das ganze Fach
- Herz = Favorit (nur auf diesem Gerät); Favoriten stehen innerhalb ihres AFB oben

## Aufbau

```
index.html, style.css, app.js     App (ohne Build, ohne externe Quellen)
katalog.json                      Fächer → Stufen → Themen (Pfad zur Themendatei)
inhalte/<fach>/<stufe>/<thema>.json   Fragen eines Oberthemas
synonyme.json                     Begriffsgruppen für die Suche
STIL.md                           Regeln für neue Fragen und Datenformat
werkzeug/pruefen.mjs              Prüfung aller Inhalte (node werkzeug/pruefen.mjs)
werkzeug/zusammenfuehren.py       Entwürfe einzelner Unterthemen einfügen
vendor/katex, fonts/              lokale Kopien (kein CDN)
```

Lokal testen: `python -m http.server 8132` im Projektordner, dann http://localhost:8132 (als Datei geöffnet lädt der Katalog nicht).
