// Prüft einzelne Entwurfsdateien (.arbeit/entwurf/.../<id>.json) nach den Regeln von werkzeug/pruefen.mjs.
// Aufruf: node werkzeug/pruefe_entwurf.mjs <entwurf.json> [...]
// Geprüft werden die Niveaus und Bereiche, die im Entwurf vorkommen (z. B. nur eN, Physik mit EXP).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const katex = createRequire(import.meta.url)(wurzel + '/vendor/katex/katex.min.js');
const TABU = [/Zuordnung/, /Was wissen Sie/i, /in Worten/i, /Beschreiben Sie Ihren Weg/i, /Trainingsstunde|Trainingswoche/];
const NK = { gN: 'g', eN: 'e', alle: 'a' };
const AK = { I: '1', II: '2', III: '3', EXP: 'x' };
let fehler = 0, n = 0;
const melde = (s) => { fehler++; console.log('FEHLER:', s); };
for (const pfad of process.argv.slice(2)) {
  const u = JSON.parse(readFileSync(pfad, 'utf8'));
  const ids = new Set();
  const niveaus = Object.keys(u.fragen || {});
  if (!niveaus.length) melde(`${u.id}: keine Fragen`);
  for (const nk of niveaus) {
    if (!NK[nk]) { melde(`${u.id}: unbekanntes Niveau ${nk}`); continue; }
    for (const ak of ['I', 'II', 'III']) if (!u.fragen[nk][ak]) melde(`${u.id}/${nk}: Bereich ${ak} fehlt`);
    for (const [ak, liste] of Object.entries(u.fragen[nk])) {
      if (!AK[ak]) { melde(`${u.id}/${nk}: unbekannter Bereich ${ak}`); continue; }
      if (liste.length < 4 || liste.length > 8) melde(`${u.id}/${nk}/${ak}: ${liste.length} Fragen (Soll 4–8)`);
      if (new Set(liste.map(q => q.art)).size < Math.min(3, liste.length)) console.log(`Hinweis: ${u.id}/${nk}/${ak} wenig verschiedene Impulsarten`);
      for (const q of liste) {
        n++;
        const pre = `${u.id}-${NK[nk]}-${AK[ak]}-`;
        if (!q.id?.startsWith(pre)) melde(`${q.id}: ID passt nicht (${pre}…)`);
        if (ids.has(q.id)) melde(`${q.id}: doppelt`); ids.add(q.id);
        if (!q.f || !q.art || !q.k) melde(`${q.id}: f/art/k fehlt`);
        if (!Array.isArray(q.e) || q.e.length < 2 || q.e.length > 5) melde(`${q.id}: e braucht 2–5 Stichpunkte`);
        for (const s of [q.f, ...(q.e || []), q.fv || '']) {
          if ((s.match(/\$/g) || []).length % 2) melde(`${q.id}: $ nicht paarig`);
          for (const m of s.matchAll(/\$([^$]+)\$/g)) {
            try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { melde(`${q.id}: KaTeX ${e.message.split('\n')[0]}`); }
          }
          // Steuerzeichen entstehen aus einfach maskierten Backslashes (Tab aus \text, Seitenvorschub aus \frac)
          if (/[\u0000-\u001f]/.test(s)) melde(`${q.id}: Steuerzeichen (Backslash nicht verdoppelt?)`);
          const aussen = s.replace(/\$[^$]*\$/g, '');
          if (/[\\^_]/.test(aussen)) melde(`${q.id}: Formelzeichen außerhalb von $…$: „${aussen.slice(0, 60)}…“`);
          for (const re of TABU) if (re.test(s)) melde(`${q.id}: Tabu ${re}`);
        }
        if (nk !== 'alle' && /\b(du|dein\w*|dir|dich)\b/i.test(q.f)) melde(`${q.id}: Oberstufe mit „du“`);
        // „Sie“ am Satzanfang kann auch „sie“ (Plural) sein, daher nur Formen mitten im Satz
        if (nk === 'alle' && /\s(Sie|Ihr\w*|Ihnen)\b/.test(q.f)) melde(`${q.id}: Kl. 7–10 mit „Sie“`);
      }
    }
  }
}
console.log(`${n} Fragen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
