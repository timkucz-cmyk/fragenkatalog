/* Fragenkatalog – App
   Daten: katalog.json (Fächer, Stufen, Themen) + inhalte/<fach>/<stufe>/<thema>.json + synonyme.json
   Adresse: #<fach>/<stufe>/<thema>/<unterthema>; Niveau und Favoriten im Gerät (localStorage). */
(() => {
  'use strict';

  const AFB = [
    { k: 'I', name: 'AFB I', text: 'Reproduzieren' },
    { k: 'II', name: 'AFB II', text: 'Zusammenhänge herstellen' },
    { k: 'III', name: 'AFB III', text: 'Verallgemeinern und Reflektieren' },
    { k: 'EXP', name: 'Experimentierphasen', text: 'Vertiefung beim praktischen Arbeiten' },
  ];
  const NIVEAU_NAME = { gN: 'grundlegend', eN: 'erhöht' };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Speicher ----------
  const lies = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher weiter */ } };
  const favoriten = new Set(lies('fk-favoriten', []));
  const istFav = (key) => favoriten.has(key);
  function favUmschalten(key) {
    favoriten.has(key) ? favoriten.delete(key) : favoriten.add(key);
    schreib('fk-favoriten', [...favoriten]);
  }

  // ---------- Formeln ----------
  function tx(s) {
    return String(s).split(/(\$[^$]+\$)/g).map((teil) => {
      if (teil.length > 2 && teil.startsWith('$') && teil.endsWith('$')) {
        const tex = teil.slice(1, -1);
        if (window.katex) {
          try { return window.katex.renderToString(tex, { throwOnError: false }); } catch (e) { /* Rohtext */ }
        }
        return '<code>' + esc(tex) + '</code>';
      }
      return esc(teil);
    }).join('');
  }

  // ---------- Zustand ----------
  const Z = {
    katalog: null, themen: {}, synonyme: [],
    fach: 'mathe', stufe: null, thema: null, ut: null,
    niveau: lies('fk-niveau', 'gN'),
    offeneAfb: new Set(lies('fk-offene-afb', [])),
    offeneErw: new Set(),
    suche: '', alleStufen: false,
  };

  const fachDaten = () => Z.katalog.faecher.find((f) => f.id === Z.fach) || Z.katalog.faecher[0];
  const stufeDaten = (fach = fachDaten(), id = Z.stufe) => fach.stufen.find((s) => s.id === id);
  const themaDaten = (datei) => Z.themen[datei];

  // ---------- Adresse ----------
  function adresseLesen() {
    const [fach, stufe, thema, ut] = decodeURIComponent(location.hash.slice(1)).split('/');
    const f = Z.katalog.faecher.find((x) => x.id === fach);
    Z.fach = f ? f.id : (lies('fk-fach', null) || Z.katalog.faecher[0].id);
    const fd = fachDaten();
    Z.stufe = stufeDaten(fd, stufe) ? stufe : (stufeDaten(fd, lies('fk-stufe-' + Z.fach, null)) ? lies('fk-stufe-' + Z.fach, null) : fd.stufen[0].id);
    const sd = stufeDaten(fd);
    Z.thema = sd.themen.some((t) => t.id === thema) ? thema : null;
    Z.ut = Z.thema ? (ut || null) : null;
  }
  function adresseSetzen() {
    const teile = [Z.fach, Z.stufe, Z.thema, Z.ut].filter(Boolean);
    const neu = '#' + teile.join('/');
    if (location.hash !== neu) history.pushState(null, '', neu);
    schreib('fk-fach', Z.fach);
    schreib('fk-stufe-' + Z.fach, Z.stufe);
  }

  // ---------- Hilfen ----------
  const hatNiveau = (stufe) => !!(stufe && stufe.niveau);
  const niveauSchluessel = (thema, stufe) => (hatNiveau(stufe) ? Z.niveau : 'alle');
  function fragenVon(ut, nkey) {
    const n = (ut.fragen || {})[nkey] || {};
    return AFB.map((a) => ({ afb: a, liste: n[a.k] || [] })).filter((x) => x.liste.length);
  }
  const anzahl = (ut, nkey) => fragenVon(ut, nkey).reduce((s, x) => s + x.liste.length, 0);
  const favKey = (fach, stufe, thema, q) => `${fach}/${stufe}/${thema}/${q.id}`;
  const favZuerst = (liste, schluessel) => liste.map((q, i) => ({ q, i, f: istFav(schluessel(q)) ? 0 : 1 }))
    .sort((a, b) => a.f - b.f || a.i - b.i).map((x) => x.q);

  const HERZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.5 0 5.5 3.5 4.4 6.6-1.8 4.8-9.3 9.4-9.3 9.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  function frageHtml(q, key, meta) {
    const offen = Z.offeneErw.has(key);
    const fav = istFav(key);
    return `<article class="frage">
      <div class="f-meta">${meta}${esc(q.art || '')}</div>
      <p class="f-text">${tx(q.f)}</p>
      <button type="button" class="herz" data-fav="${esc(key)}" aria-pressed="${fav}" aria-label="${fav ? 'Favorit entfernen' : 'Als Favorit markieren'}" title="Favorit">${HERZ}</button>
      <details class="erw" data-erw="${esc(key)}"${offen ? ' open' : ''}><summary>Erwartung</summary>
        <div class="erw-inhalt"><ul>${(q.e || []).map((p) => `<li>${tx(p)}</li>`).join('')}</ul>
        ${q.fv ? `<p class="fv"><b>Typische Fehlvorstellung:</b> ${tx(q.fv)}</p>` : ''}</div>
      </details>
    </article>`;
  }

  // ---------- Kopf und Filter ----------
  function kopfZeichnen() {
    document.documentElement.dataset.fach = Z.fach;
    $('faecher').innerHTML = Z.katalog.faecher.map((f) =>
      `<button type="button" data-fach="${esc(f.id)}" aria-pressed="${f.id === Z.fach}">${esc(f.name)}</button>`).join('');
    const fd = fachDaten();
    $('stufen').innerHTML = fd.stufen.map((s) =>
      `<button type="button" data-stufe="${esc(s.id)}" aria-pressed="${s.id === Z.stufe}">${esc(s.kurz || s.name)}</button>`).join('');
    const sd = stufeDaten();
    $('niveaus').innerHTML = hatNiveau(sd) ? ['gN', 'eN'].map((n) =>
      `<button type="button" data-niveau="${n}" aria-pressed="${n === Z.niveau}" title="${NIVEAU_NAME[n]}es Niveau">${n}</button>`).join('') : '';
  }

  // ---------- Ansichten ----------
  function zeichnen() {
    kopfZeichnen();
    const el = $('inhalt');
    if (Z.suche.trim().length >= 2) { el.innerHTML = suchAnsicht(); return; }
    el.innerHTML = Z.thema ? themaAnsicht() : themenAnsicht();
  }

  function themenAnsicht() {
    const sd = stufeDaten();
    const nTxt = hatNiveau(sd) ? ` · ${NIVEAU_NAME[Z.niveau]}es Niveau` : '';
    if (!sd.themen.length) return `<div class="leiste"><h2>${esc(sd.name)}</h2></div><p class="leer">Für diese Stufe gibt es noch keine Fragen.</p>`;
    return `<div class="leiste"><h2>${esc(sd.name)}${esc(nTxt)}</h2><span class="leise">Thema wählen</span></div>
      <div class="karten">${sd.themen.map((t) => {
        const d = themaDaten(t.datei);
        const nk = niveauSchluessel(d, sd);
        const uts = d ? d.unterthemen : [];
        const fertig = uts.filter((u) => anzahl(u, nk) > 0).length;
        const n = uts.reduce((s, u) => s + anzahl(u, nk), 0);
        return `<button type="button" class="karte" data-thema="${esc(t.id)}">
          <h3>${esc(t.titel)}</h3>
          <span class="leise">${uts.length} Unterthemen${fertig < uts.length ? `, davon ${fertig} mit Fragen` : ''} · ${n} Fragen</span>
        </button>`;
      }).join('')}</div>`;
  }

  function themaAnsicht() {
    const sd = stufeDaten();
    const t = sd.themen.find((x) => x.id === Z.thema);
    const d = themaDaten(t.datei);
    if (!d) return '<p class="leer">Thema konnte nicht geladen werden.</p>';
    const nk = niveauSchluessel(d, sd);
    if (!Z.ut || !d.unterthemen.some((u) => u.id === Z.ut)) {
      const erstes = d.unterthemen.find((u) => anzahl(u, nk) > 0) || d.unterthemen[0];
      Z.ut = erstes ? erstes.id : null;
    }
    const phasen = [];
    d.unterthemen.forEach((u) => {
      let p = phasen.find((x) => x.name === (u.phase || ''));
      if (!p) phasen.push(p = { name: u.phase || '', uts: [] });
      p.uts.push(u);
    });
    const liste = phasen.map((p) => `${p.name ? `<h3>${esc(p.name)}</h3>` : ''}${p.uts.map((u) => {
      const n = anzahl(u, nk);
      return `<button type="button" data-ut="${esc(u.id)}" aria-current="${u.id === Z.ut}" class="${n ? '' : 'ohne'}">
        <span class="nr">${esc(u.id)}</span><span>${esc(u.titel)}</span></button>`;
    }).join('')}`).join('');

    const ut = d.unterthemen.find((u) => u.id === Z.ut);
    const nTxt = hatNiveau(sd) ? ` · ${NIVEAU_NAME[Z.niveau]}es Niveau` : '';
    let rechts = '';
    if (ut) {
      const gruppen = fragenVon(ut, nk);
      rechts = `<div class="ut-kopf"><h2>${esc(ut.titel)}</h2><p class="leise">${esc(d.titel)} · ${esc(sd.name)}${esc(nTxt)}</p></div>` +
        (gruppen.length ? gruppen.map(({ afb, liste }) => {
          const schl = (q) => favKey(Z.fach, Z.stufe, Z.thema, q);
          const offen = Z.offeneAfb.has(afb.k);
          return `<details class="afb" data-afb="${afb.k}"${offen ? ' open' : ''}>
            <summary><b>${esc(afb.name)}</b><span>${esc(afb.text)} · ${liste.length} Fragen</span></summary>
            <div class="afb-inhalt">${favZuerst(liste, schl).map((q) => frageHtml(q, schl(q), '')).join('')}</div>
          </details>`;
        }).join('') : `<p class="leer">Zu diesem Unterthema gibt es auf diesem Niveau noch keine Fragen.</p>`);
    }
    return `<button type="button" class="zurueck" data-zurueck>← Alle Themen ${esc(sd.name)}</button>
      <div class="thema"><nav class="block ut-liste" aria-label="Unterthemen">${liste}</nav><div>${rechts}</div></div>`;
  }

  // ---------- Suche ----------
  const norm = (s) => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const ohneTex = (s) => String(s).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_\\]/g, ' ');
  function suchBegriffe(q) {
    return norm(q).split(/\s+/).filter((w) => w.length >= 2).map((w) => {
      const varianten = new Set([w]);
      Z.synonyme.forEach((gruppe) => {
        const g = gruppe.map(norm);
        if (g.some((b) => b.startsWith(w) || w.startsWith(b))) g.forEach((b) => varianten.add(b));
      });
      return [...varianten];
    });
  }
  function suchAnsicht() {
    const begriffe = suchBegriffe(Z.suche);
    if (!begriffe.length) return '';
    const fd = fachDaten();
    const stufen = Z.alleStufen ? fd.stufen : [stufeDaten()];
    const treffer = [];
    stufen.forEach((sd) => sd.themen.forEach((t) => {
      const d = themaDaten(t.datei);
      if (!d) return;
      const nk = niveauSchluessel(d, sd);
      d.unterthemen.forEach((u) => {
        const gruppen = fragenVon(u, nk);
        const kontext = norm(ohneTex([d.titel, u.titel, u.phase].join(' ')));
        const gef = [];
        gruppen.forEach(({ afb, liste }) => {
          const schl = (q) => favKey(fd.id, sd.id, t.id, q);
          const passend = liste.filter((q) => {
            const heu = kontext + ' ' + norm(ohneTex([q.f, q.art, ...(q.e || []), q.fv || ''].join(' ')));
            return begriffe.every((v) => v.some((b) => heu.includes(b)));
          });
          if (passend.length) gef.push({ afb, liste: favZuerst(passend, schl), schl });
        });
        if (gef.length) treffer.push({ sd, t, d, u, nk, gef });
      });
    }));
    const n = treffer.reduce((s, x) => s + x.gef.reduce((a, g) => a + g.liste.length, 0), 0);
    const bereich = Z.alleStufen ? `alle Stufen ${fd.name}` : `${stufeDaten().name}${hatNiveau(stufeDaten()) ? ' ' + Z.niveau : ''}`;
    if (!n) return `<p class="leer">Keine Fragen zu „${esc(Z.suche)}“ in ${esc(bereich)}.${Z.alleStufen ? '' : ' Tipp: „auch andere Stufen“ einschalten.'}</p>`;
    return `<div class="leiste"><h2>${n} ${n === 1 ? 'Frage' : 'Fragen'} zu „${esc(Z.suche)}“</h2><span class="leise">${esc(bereich)}</span></div>
      <div class="such">${treffer.map(({ sd, t, d, u, nk, gef }) => `
        <h3>${esc(u.titel)} <small>${esc(d.titel)} · ${esc(sd.name)}${nk !== 'alle' ? ' ' + nk : ''}</small></h3>
        ${gef.map(({ afb, liste, schl }) => liste.map((q) => frageHtml(q, schl(q), `<span class="kz">${esc(afb.k === 'EXP' ? 'EXP' : 'AFB ' + afb.k)}</span>`)).join('')).join('')}`).join('')}
      </div>`;
  }

  // ---------- Ereignisse ----------
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.fav) {
      favUmschalten(b.dataset.fav);
      zeichnen();
      const neu = document.querySelector(`.herz[data-fav="${CSS.escape(b.dataset.fav)}"]`);
      if (neu) neu.focus();
      return;
    }
    if (b.dataset.fach) { Z.fach = b.dataset.fach; const fd = fachDaten(); const s = lies('fk-stufe-' + Z.fach, null); Z.stufe = stufeDaten(fd, s) ? s : fd.stufen[0].id; Z.thema = Z.ut = null; }
    else if (b.dataset.stufe) { Z.stufe = b.dataset.stufe; Z.thema = Z.ut = null; }
    else if (b.dataset.niveau) { Z.niveau = b.dataset.niveau; schreib('fk-niveau', Z.niveau); }
    else if (b.dataset.thema) { Z.thema = b.dataset.thema; Z.ut = null; }
    else if (b.dataset.ut) { Z.ut = b.dataset.ut; }
    else if ('zurueck' in b.dataset) { Z.thema = Z.ut = null; }
    else return;
    adresseSetzen();
    zeichnen();
    if (b.dataset.ut && window.matchMedia('(max-width: 860px)').matches) {
      const k = document.querySelector('.ut-kopf'); if (k) k.scrollIntoView({ block: 'start' });
    }
  });
  document.addEventListener('toggle', (ev) => {
    const d = ev.target;
    if (d.dataset.afb) {
      d.open ? Z.offeneAfb.add(d.dataset.afb) : Z.offeneAfb.delete(d.dataset.afb);
      schreib('fk-offene-afb', [...Z.offeneAfb]);
    } else if (d.dataset.erw) {
      d.open ? Z.offeneErw.add(d.dataset.erw) : Z.offeneErw.delete(d.dataset.erw);
    }
  }, true);
  let suchUhr = 0;
  $('suche').addEventListener('input', (ev) => {
    clearTimeout(suchUhr);
    suchUhr = setTimeout(() => { Z.suche = ev.target.value; zeichnen(); }, 150);
  });
  $('alleStufen').addEventListener('change', (ev) => { Z.alleStufen = ev.target.checked; zeichnen(); });
  window.addEventListener('popstate', () => { adresseLesen(); zeichnen(); });
  window.addEventListener('hashchange', () => { adresseLesen(); zeichnen(); });

  // ---------- Start ----------
  async function laden() {
    const holen = (url) => fetch(url, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); });
    try {
      Z.katalog = await holen('katalog.json');
      Z.synonyme = await holen('synonyme.json').catch(() => []);
      const dateien = Z.katalog.faecher.flatMap((f) => f.stufen.flatMap((s) => s.themen.map((t) => t.datei)));
      await Promise.all(dateien.map((d) => holen(d).then((j) => { Z.themen[d] = j; }).catch((e) => console.error(e))));
      adresseLesen();
      zeichnen();
    } catch (e) {
      $('inhalt').innerHTML = `<p class="leer">Der Katalog konnte nicht geladen werden (${esc(e.message)}). Die Seite muss über einen Webserver geöffnet werden, nicht als Datei.</p>`;
    }
  }
  laden();
})();
