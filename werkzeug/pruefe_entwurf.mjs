// Prüft einzelne Entwurfsdateien (.arbeit/entwurf/<id>.json) nach den Regeln von werkzeug/pruefen.mjs.
// Aufruf: node werkzeug/pruefe_entwurf.mjs <entwurf.json> [...]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const katex = createRequire(import.meta.url)(wurzel + '/vendor/katex/katex.min.js');
const TABU = [/Zuordnung/, /Was wissen Sie/i, /in Worten/i, /Beschreiben Sie Ihren Weg/i, /Trainingsstunde|Trainingswoche/];
let fehler = 0, n = 0;
const melde = (s) => { fehler++; console.log('FEHLER:', s); };
for (const pfad of process.argv.slice(2)) {
  const u = JSON.parse(readFileSync(pfad, 'utf8'));
  const ids = new Set();
  for (const nk of ['gN', 'eN']) for (const ak of ['I', 'II', 'III']) {
    const liste = u.fragen?.[nk]?.[ak] || [];
    if (liste.length < 4 || liste.length > 8) melde(`${u.id}/${nk}/${ak}: ${liste.length} Fragen`);
    if (new Set(liste.map(q => q.art)).size < Math.min(3, liste.length)) console.log(`Hinweis: ${u.id}/${nk}/${ak} wenig verschiedene Impulsarten`);
    for (const q of liste) {
      n++;
      const pre = `${u.id}-${nk[0] === 'g' ? 'g' : 'e'}-${ak.length}-`;
      if (!q.id?.startsWith(pre)) melde(`${q.id}: ID passt nicht (${pre}…)`);
      if (ids.has(q.id)) melde(`${q.id}: doppelt`); ids.add(q.id);
      if (!q.f || !q.art || !q.k) melde(`${q.id}: f/art/k fehlt`);
      if (!Array.isArray(q.e) || q.e.length < 2 || q.e.length > 5) melde(`${q.id}: e braucht 2–5 Stichpunkte`);
      for (const s of [q.f, ...(q.e || []), q.fv || '']) {
        if ((s.match(/\$/g) || []).length % 2) melde(`${q.id}: $ nicht paarig`);
        for (const m of s.matchAll(/\$([^$]+)\$/g)) {
          try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { melde(`${q.id}: KaTeX ${e.message.split('\n')[0]}`); }
        }
        for (const re of TABU) if (re.test(s)) melde(`${q.id}: Tabu ${re}`);
        if (/\cdot\s*\vec/.test(s) && /\vec\s*\w\s*\cdot/.test(s)) console.log(`Hinweis: ${q.id}: \cdot zwischen Vektoren? (Skalarprodukt = \circ)`);
      }
      if (/\b(du|dein\w*|dir|dich)\b/i.test(q.f)) melde(`${q.id}: „du“`);
    }
  }
}
console.log(`${n} Fragen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
