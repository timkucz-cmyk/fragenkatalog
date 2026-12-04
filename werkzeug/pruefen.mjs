// Prüft alle Themendateien aus katalog.json.
// Aufruf: node werkzeug/pruefen.mjs   → Fehler (Abbruch) und Hinweise
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const katex = createRequire(import.meta.url)(join(wurzel, 'vendor/katex/katex.min.js'));
const json = (p) => JSON.parse(readFileSync(join(wurzel, p), 'utf8'));

const AFB = ['I', 'II', 'III', 'EXP'];
const TABU = [/Zuordnung/, /Was wissen Sie/i, /in Worten/i, /Beschreiben Sie Ihren Weg/i, /Trainingsstunde|Trainingswoche/];
const fehler = []; const hinweise = [];
let fragenGesamt = 0;

const katalog = json('katalog.json');
for (const fach of katalog.faecher) for (const stufe of fach.stufen) for (const t of stufe.themen) {
  const ort = `${fach.id}/${stufe.id}/${t.id}`;
  let d;
  try { d = json(t.datei); } catch (e) { fehler.push(`${ort}: Datei nicht lesbar (${e.message})`); continue; }
  const niveaus = stufe.niveau ? ['gN', 'eN'] : ['alle'];
  const ids = new Set();
  for (const u of d.unterthemen) {
    for (const [nk, n] of Object.entries(u.fragen || {})) {
      if (!niveaus.includes(nk)) fehler.push(`${ort}/${u.id}: unbekanntes Niveau „${nk}“`);
      for (const [ak, liste] of Object.entries(n)) {
        if (!AFB.includes(ak)) { fehler.push(`${ort}/${u.id}/${nk}: unbekannter Bereich „${ak}“`); continue; }
        if (ak !== 'EXP' && (liste.length < 4 || liste.length > 8)) hinweise.push(`${ort}/${u.id}/${nk}/${ak}: ${liste.length} Fragen (Soll 4–8)`);
        const arten = liste.map((q) => q.art);
        if (new Set(arten).size < Math.min(3, arten.length)) hinweise.push(`${ort}/${u.id}/${nk}/${ak}: wenig verschiedene Impulsarten`);
        for (const q of liste) {
          fragenGesamt++;
          const wo = `${ort}/${q.id}`;
          const nkKurz = { gN: 'g', eN: 'e', alle: 'a' }[nk];
          const akKurz = { I: '1', II: '2', III: '3', EXP: 'x' }[ak];
          if (!q.id || !q.id.startsWith(`${u.id}-${nkKurz}-${akKurz}-`)) fehler.push(`${wo}: ID passt nicht zu ${u.id}/${nk}/${ak}`);
          if (ids.has(q.id)) fehler.push(`${wo}: ID doppelt`); ids.add(q.id);
          if (!q.f) fehler.push(`${wo}: Frage fehlt`);
          if (!q.art) fehler.push(`${wo}: Impulsart fehlt`);
          if (!q.k) hinweise.push(`${wo}: Kompetenz k fehlt`);
          if (!Array.isArray(q.e) || q.e.length < 2 || q.e.length > 5) fehler.push(`${wo}: Erwartung muss 2–5 Stichpunkte haben`);
          const texte = [q.f, ...(q.e || []), q.fv || ''];
          for (const s of texte) {
            if (((s.match(/\$/g) || []).length) % 2) fehler.push(`${wo}: $ nicht paarig in „${s.slice(0, 40)}…“`);
            for (const m of s.matchAll(/\$([^$]+)\$/g)) {
              try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { fehler.push(`${wo}: KaTeX-Fehler ${e.message.split('\n')[0]}`); }
            }
            for (const re of TABU) if (re.test(s)) fehler.push(`${wo}: Tabu ${re}`);
            if (/[\u0000-\u001f]/.test(s)) fehler.push(`${wo}: Steuerzeichen (Backslash nicht verdoppelt?)`);
          }
          if (stufe.niveau && /\b(du|dein\w*|dir|dich)\b/i.test(q.f)) fehler.push(`${wo}: Oberstufe mit „du“`);
        }
      }
    }
  }
}
hinweise.forEach((h) => console.log('Hinweis:', h));
fehler.forEach((f) => console.log('FEHLER:', f));
console.log(`${fragenGesamt} Fragen geprüft, ${fehler.length} Fehler, ${hinweise.length} Hinweise`);
process.exit(fehler.length ? 1 : 0);
