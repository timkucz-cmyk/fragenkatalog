"""Baut ein Gerüst (Reihenfolge, Phasen, Titel) aus der Checkliste einer Lerntheke.

Aufruf: python werkzeug/geruest.py <fach> <stufe> <thema> <titel.json> [niveau ...]
- Lerntheke: ../Lerntheke/inhalte/<stufe>/<thema>/thema.json
- titel.json: {"g1": "Kurztitel", ...}; fehlende Titel = Checklistentext
- Ausgabe: .arbeit/gerueste/<fach>-<stufe>-<thema>.json
"""
import json, sys, pathlib

fach, stufe, thema, titeldatei, *niveaus = sys.argv[1:]
FK = pathlib.Path(__file__).resolve().parent.parent
lt = json.loads((FK.parent / 'Lerntheke' / 'inhalte' / stufe / thema / 'thema.json').read_text(encoding='utf-8'))
titel = json.loads(pathlib.Path(titeldatei).read_text(encoding='utf-8')) if titeldatei != '-' else {}
nur_gn = niveaus == ['gN']  # eA-Punkte (niveau 'ea') entfallen, wenn nur gN gebaut wird
cl = {c['id']: c['text'] for c in lt['checkliste'] if not (nur_gn and c.get('niveau') == 'ea')}
ut, gesehen = [], set()
for p in lt['phasen']:
    for cid in p['checkliste']:
        if cid in cl and cid not in gesehen:
            ut.append({'id': cid, 'phase': p['name'], 'titel': titel.get(cid, cl[cid])})
            gesehen.add(cid)
for cid in cl:
    if cid not in gesehen:
        ut.append({'id': cid, 'phase': 'Weitere', 'titel': titel.get(cid, cl[cid])})
g = {'fach': fach, 'stufe': stufe, 'titel': lt['titel'],
     'quelle': f'Lerntheke {stufe}/{thema} (Checkliste)', 'niveaus': niveaus, 'unterthemen': ut}
ziel = FK / '.arbeit' / 'gerueste' / f'{fach}-{stufe}-{thema}.json'
ziel.write_text(json.dumps(g, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{ziel.name}: {len(ut)} Unterthemen')
