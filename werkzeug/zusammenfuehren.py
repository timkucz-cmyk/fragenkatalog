"""Fügt Entwürfe einzelner Unterthemen in die Themendatei ein.

Aufruf:  python werkzeug/zusammenfuehren.py .arbeit/gerueste/q1-analytische-geometrie.json inhalte/mathe/q1/analytische-geometrie.json .arbeit/entwurf/c2.json [...]

- Gerüst: Reihenfolge, Titel und Phasen aller Unterthemen (Checkliste der Lerntheke).
- Bestehende Themendatei: vorhandene Fragen bleiben erhalten.
- Entwürfe: je Datei ein Unterthema-Objekt; dessen "fragen" ersetzen die bisherigen Fragen dieses Unterthemas.
"""
import json
import pathlib
import sys

geruest_pfad, ziel_pfad, *entwuerfe = sys.argv[1:]
geruest = json.loads(pathlib.Path(geruest_pfad).read_text(encoding="utf-8"))
ziel = pathlib.Path(ziel_pfad)
alt = json.loads(ziel.read_text(encoding="utf-8")) if ziel.exists() else {"unterthemen": []}
alte_fragen = {u["id"]: u.get("fragen", {}) for u in alt["unterthemen"]}

neue_fragen = {}
for pfad in entwuerfe:
    e = json.loads(pathlib.Path(pfad).read_text(encoding="utf-8"))
    neue_fragen[e["id"]] = e["fragen"]

ergebnis = {k: v for k, v in geruest.items() if k != "unterthemen"}
ergebnis["unterthemen"] = []
for u in geruest["unterthemen"]:
    eintrag = dict(u)
    eintrag["fragen"] = neue_fragen.get(u["id"], alte_fragen.get(u["id"], {}))
    ergebnis["unterthemen"].append(eintrag)

unbekannt = set(neue_fragen) - {u["id"] for u in geruest["unterthemen"]}
if unbekannt:
    sys.exit(f"Unterthemen nicht im Gerüst: {sorted(unbekannt)}")

ziel.parent.mkdir(parents=True, exist_ok=True)
ziel.write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
print(f"{ziel}: {len(neue_fragen)} Unterthemen eingefügt")
