/* predict.js — stockage des pronostics + rendu du double tableau.
   Règles métier : engine.js. Ici : persistance (localStorage versionné) et DOM. */
'use strict';

const Predict = (() => {
  const KEY = 'onirlcs.picks.v1';
  const VERDICT = { none: 'Sans prono', pending: 'En attente', hit: '✓ Juste', miss: '✕ Raté', stale: 'Prono à refaire', void: 'Annulé / reporté' };
  const $ = id => document.getElementById(id);
  let saveError = false;

  /* ---------- Stockage ---------- */
  const emptyDb = () => ({ version: 1, picks: {}, seeded: {} });
  function isDb(x) { return x && x.version === 1 && x.picks && typeof x.picks === 'object' && x.seeded && typeof x.seeded === 'object'; }
  let db = (() => {
    try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return isDb(d) ? d : emptyDb(); }
    catch (err) { console.error('[Predict] stockage illisible, démarrage à vide :', err); return emptyDb(); }
  })();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); saveError = false; }
    catch (err) { saveError = true; console.error('[Predict] sauvegarde impossible :', err); }
    return !saveError;
  }
  const picksOf = id => db.picks[id] || {};

  /** Prépare un événement manuel : migre les anciens pronos (une seule fois) puis recalcule score et état. */
  function hydrate(ev) {
    try {
      if (!db.seeded[ev.id]) {
        db.picks[ev.id] = Engine.seedPicks(ev, picksOf(ev.id));
        db.seeded[ev.id] = true;
        persist();
      }
      ev.issues = Engine.validate(ev);
      Engine.derive(ev, picksOf(ev.id));
    } catch (err) {
      ev.issues = [`Données invalides : ${err.message}`];
      console.error(`[Predict] ${ev.id} :`, err);
    }
  }

  /* ---------- Rendu ---------- */
  const teamImg = name => { const l = logoFor(name); return l ? `<img src="${escAttr(l)}" class="team-logo" alt="" loading="lazy">` : ''; };

  function stagesOf(rows, ev) {
    const g = new Map();
    ev.matches.forEach((m, i) => { const k = m.stage || 'Matchs'; (g.get(k) || g.set(k, []).get(k)).push([m, rows[i]]); });
    return g;
  }

  function bracketHTML(ev, grade, view) {
    return [...stagesOf(grade.rows, ev)].map(([stage, list]) => `
      <div class="bracket-round">
        <div class="bracket-round-title">${escText(stage)}</div>
        ${list.map(([m, row]) => view === 'pred' ? predMatch(m, row) : realMatch(m, row)).join('')}
      </div>`).join('');
  }

  function predMatch(m, row) {
    const open = row.status === 'open';
    const btn = side => {
      const name = row.pred[side], pick = row.pred.side === side;
      const off = !open || Engine.isPlaceholder(name);
      return `<button type="button" class="team-btn${pick ? ' is-pick' : ''}" data-p="pick" data-side="${side}"
                aria-pressed="${pick}" ${off ? 'disabled' : ''} title="${open ? 'Pronostiquer ' + escAttr(name) : 'Pronostic verrouillé'}">
                <span class="team-name">${escText(name)}</span>${teamImg(name)}</button>`;
    };
    return `<div class="matchup" data-mid="${escAttr(m.id)}" data-verdict="${row.verdict}">${btn('a')}${btn('b')}
      <div class="matchup-footer"><span class="matchup-status">${VERDICT[row.verdict]}</span>${m.format ? `<span class="matchup-fmt">${escText(m.format)}</span>` : ''}</div></div>`;
  }

  function realMatch(m, row) {
    const t = side => `<div class="team-btn team-display${row.real.side === side ? ' is-winner' : ''}"><span class="team-name">${escText(row.real[side])}</span>${teamImg(row.real[side])}</div>`;
    return `<div class="matchup">${t('a')}${t('b')}${m.format ? `<div class="matchup-footer"><span class="matchup-fmt">${escText(m.format)}</span></div>` : ''}</div>`;
  }

  function panelHTML(ev) {
    let g;
    try { g = Engine.grade(ev, picksOf(ev.id)); } catch (err) { return `<p class="pred-empty" role="alert">Événement illisible : ${escText(err.message)}</p>`; }
    const source = ev.source ? `<a class="pred-link" href="${escAttr(ev.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : '';
    const issues = (ev.issues || []).length ? `<ul class="pred-issues" role="alert">${ev.issues.map(i => `<li>${escText(i)}</li>`).join('')}</ul>` : '';
    const rate = g.of ? ` · ${Math.round(100 * g.hit / g.of)} % de réussite` : '';
    const block = (cls, title, view) => `
      <div class="table-block ${cls}">
        <div class="table-header"><h4 class="table-header-title">${title}</h4></div>
        <div class="bracket-container"><div class="bracket">${g.total ? bracketHTML(ev, g, view) : '<div class="pred-empty">Aucun match.</div>'}</div></div>
      </div>`;
    return `
      <section class="pred" data-pid="${escAttr(ev.id)}" aria-label="Pronostics">
        <div class="pred-head">
          <h3 class="pred-title">${escText(ev.name)}</h3>
          <p class="pred-summary">${g.total} matchs · ${g.of} résolus · ${g.hit} justes${rate} · ${g.unpicked} à pronostiquer</p>
          <div class="pred-tools">${source}</div>
        </div>
        <p class="pred-save${saveError ? ' is-error' : ''}" role="status">${saveError ? 'Échec de sauvegarde : tes pronostics ne sont PAS conservés. Exporte-les.' : 'Pronostics enregistrés dans ce navigateur uniquement (pense à exporter).'}</p>
        ${issues}
        <div class="tables-grid">${block('is-predictions', '🎯 Mes Prédictions', 'pred')}${block('is-results', '🏆 Résultats Officiels', 'real')}</div>
      </section>`;
  }

  /* ---------- Actions ---------- */
  function refresh(id) {
    const ev = State.find(id), old = $('event-' + id);
    if (!ev || !old) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = Blocks.event(ev).trim();
    const fresh = tpl.content.firstElementChild;
    if (old.classList.contains('is-active')) fresh.classList.add('is-active');
    fresh.classList.add('no-anim');
    old.replaceWith(fresh);
    Screen.buildRail();
    Screen.buildTicker();
  }

  function onPick(e) {
    const btn = e.target.closest('[data-p="pick"]');
    if (!btn) return;
    const ev = State.find(btn.closest('[data-pid]')?.dataset.pid);
    const mid = btn.closest('[data-mid]')?.dataset.mid;
    const match = ev?.custom && ev.matches.find(x => x.id === mid);
    if (!match || Engine.status(match) !== 'open') return;

    const picks = picksOf(ev.id), side = btn.dataset.side;
    const team = Engine.resolve(ev, picks, 'pred').get(mid)[side];
    if (Engine.isPlaceholder(team)) return;
    const next = { ...picks };
    if (picks[mid]?.side === side && Engine.sameTeam(picks[mid].team, team)) delete next[mid];
    else next[mid] = { side, team, at: Date.now() };
    db.picks[ev.id] = next;
    persist();
    Engine.derive(ev, next);
    refresh(ev.id);
  }

  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `onirlcs-pronostics-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData(file) {
    try {
      const next = JSON.parse(await file.text());
      if (!isDb(next)) throw new Error('format inconnu (version 1 attendue)');
      db = next;
      persist();
      EVENTS.filter(e => e.custom).forEach(ev => { hydrate(ev); refresh(ev.id); });
      alert('Pronostics importés.');
    } catch (err) { alert(`Import refusé, rien n'a été modifié : ${err.message}`); }
  }

  document.addEventListener('click', e => {
    onPick(e);
    const t = e.target.closest('[data-p="export"],[data-p="import"]');
    if (t?.dataset.p === 'export') exportData();
    if (t?.dataset.p === 'import') $('data-import-file')?.click();
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'data-import-file' && e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; }
  });

  EVENTS.filter(e => e.custom).forEach(hydrate);   // avant State (data.js) : tally/état déjà calculés

  return { panelHTML, derive: ev => Engine.derive(ev, picksOf(ev.id)), counts: ev => Engine.grade(ev, picksOf(ev.id)) };
})();