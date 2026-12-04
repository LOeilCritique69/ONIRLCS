/* app.js — OniRLCS v2 : stockage, vues, routeur. Règles de calcul : engine.js. */
'use strict';

/* ---------- Utilitaires ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Compat : URL du logo ou null (résolution complète dans Logos, id.js). */
const logoFor = name => Logos.url(name);
const logoOf = name => logoFor(name);
const pct = t => t && t.of ? Math.round(100 * t.hit / t.of) : 0;
const isCanon = ev => ev.canon !== false;
const byId = id => (Array.isArray(EVENTS) ? EVENTS : []).find(e => e && e.id === id);
const hasInteractiveMatches = ev => Boolean(
  ev?.custom ||
  ev?.matches?.length ||
  ev?.stages?.some(s => s.matches?.length || s.standings?.length)
);
const manualEvents = () => (Array.isArray(EVENTS) ? EVENTS : []).filter(e => e && hasInteractiveMatches(e));
const manual = () => (Array.isArray(EVENTS) ? EVENTS : []).filter(e => e && e.custom);

const openPickCount = ev => {
  if (!ev?.matches?.length) return 0;
  try {
    const g = Engine.grade(ev, Store.picks(ev.id));
    return g.rows.filter(r =>
      r.verdict === 'none' &&
      r.status === 'open' &&
      !Engine.isPlaceholder(r.pred.a) &&
      !Engine.isPlaceholder(r.pred.b)
    ).length;
  } catch {
    return 0;
  }
};

/* ---------- Toast non bloquant ---------- */
let toastTimer = null;
function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('is-err', Boolean(isError));
  el.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-open'), 3400);
}

/* ---------- Stockage (même clé que la v1 : tes pronostics sont conservés) ---------- */
const Store = (() => {
  const KEY = typeof APP !== 'undefined' && APP.STORAGE_KEY ? APP.STORAGE_KEY : 'onirlcs.picks.v1';
  const fresh = () => ({ version: 1, picks: {}, seeded: {} });
  const ok = d => d && d.version === 1 && d.picks && d.seeded;
  let db, failed = false;
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    db = ok(d) ? d : fresh();
  } catch (e) {
    console.error('[Store] lecture impossible :', e);
    db = fresh();
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      failed = false;
    } catch (e) {
      failed = true;
      console.error('[Store] sauvegarde impossible :', e);
    }
  };
  return {
    picks: id => db.picks[id] || {},
    set(id, picks) { db.picks[id] = picks; save(); },
    seed(ev) {
      if (!ev || !ev.id || db.seeded[ev.id]) return;
      db.picks[ev.id] = Engine.seedPicks(ev, db.picks[ev.id]);
      db.seeded[ev.id] = true;
      save();
    },
    get failed() { return failed; },
    dump: () => JSON.stringify(db, null, 2),
    load(text) {
      const d = JSON.parse(text);
      if (!ok(d)) throw new Error('format inconnu (version 1 attendue)');
      db = d;
      save();
    },
  };
})();

function hydrate(ev) {
  if (!ev || typeof ev !== 'object') return;
  try {
    Store.seed(ev);
    ev.issues = Engine.validate(ev);
    Engine.derive(ev, Store.picks(ev.id));
  } catch (e) {
    ev.issues = [`Données invalides : ${e.message}`];
    console.error(ev.id, e);
  }
}

/* ---------- Gabarits ---------- */
const badge = ev => `<span class="badge${ev.state === 'live' ? ' live' : ''}">${esc(STATUS_TEXT[ev.state] || ev.state)}</span>`;
const kindBadge = ev => `<span class="badge">${esc(KIND_TEXT[ev.kind] || ev.kind)}</span>`;
const scoreHTML = ev => ev.tally?.of
  ? `<span class="score">${ev.tally.hit}/${ev.tally.of} <small>${pct(ev.tally)} %</small></span>`
  : `<span class="dim">—</span>`;

const evCard = ev => {
  const todoCount = openPickCount(ev);
  const todoTag = todoCount ? `<span class="badge todo-tag">${todoCount} à pronostiquer</span>` : '';
  return `
  <a class="ev" href="#/event/${encodeURIComponent(ev.id)}">
    ${ev.banner ? `<img src="${esc(ev.banner)}" alt="" loading="lazy" onerror="this.removeAttribute('src')">` : '<img alt="">'}
    <div>
      <h3>${esc(ev.name)}</h3>
      <span class="dim">${esc(ev.dates || '')}</span>
      ${pickHTML(ev.pick)}
      <div class="row"><span class="row-badges">${kindBadge(ev)} ${badge(ev)} ${todoTag}</span>${scoreHTML(ev)}</div>
    </div>
  </a>`;
};

const team = (name, extra = '', tag = 'div', attrs = '') =>
  `<${tag} class="team ${extra}" ${attrs}>${Logos.html(name)}<span>${esc(name)}</span><span class="mk"></span></${tag}>`;

const pk = (name, cls = '') => name && !Engine.isPlaceholder(name)
  ? `<span class="pk ${cls}">${Logos.html(name)}<b>${esc(name)}</b></span>` : '';

function pickHTML(p) {
  if (!p?.mine || Engine.isPlaceholder(p.mine)) return '';
  if (!p.actual) return `<div class="picks"><span class="pk-tag">Prono</span>${pk(p.mine, 'mine')}<span class="pk-v dim">En attente</span></div>`;
  const ok = Logos.same(p.mine, p.actual);
  return `<div class="picks"><span class="pk-tag">Prono</span>${pk(p.mine, 'mine')}<span class="pk-arrow" aria-hidden="true">→</span>`
    + `<span class="pk-tag">Réel</span>${pk(p.actual, 'real')}<span class="pk-v ${ok ? 'v-hit' : 'v-miss'}">${ok ? '✓ Juste' : '✕ Raté'}</span></div>`;
}

/* ---------- Vues ---------- */
let homeFilter = 'all';

function resolveShots(stage, ev) {
  if (stage.id !== 'ALL') return stage.shots ?? [];
  const seen = new Set();
  return [...(stage.shots ?? []), ...(ev.stages || []).filter(s => s.id !== 'ALL').flatMap(s => s.shots ?? [])]
    .filter(sh => !seen.has(sh.src) && seen.add(sh.src));
}

const stageLabel = t => {
  const p = String(t).split(' — ');
  return p.length === 2 ? `<small>${esc(p[0])}</small>${esc(p[1])}` : esc(t);
};

function getSeasons() {
  const list = Array.isArray(EVENTS) ? EVENTS : [];
  return [...new Set(list.filter(e => e && e.season != null).map(e => String(e.season)))].sort().reverse();
}

function recentVerdictsHTML() {
  const items = [];
  for (const ev of manualEvents()) {
    if (!ev.matches?.length) continue;
    let g;
    try { g = Engine.grade(ev, Store.picks(ev.id)); } catch { continue; }
    ev.matches.forEach((m, i) => {
      const r = g.rows?.[i];
      if (!r || (r.verdict !== 'hit' && r.verdict !== 'miss')) return;
      const mineSide = r.pred?.side;
      const realSide = r.real?.side;
      const mineName = mineSide ? r.pred[mineSide] : Store.picks(ev.id)?.[m.id]?.team;
      const realName = realSide ? r.real[realSide] : null;
      if (!mineName || !realName || Engine.isPlaceholder(mineName) || Engine.isPlaceholder(realName)) return;
      items.push({
        ev,
        match: m,
        row: r,
        mineName,
        realName,
        at: Store.picks(ev.id)?.[m.id]?.at || 0,
      });
    });
  }
  const latest = items.sort((a, b) => b.at - a.at).slice(0, 6);
  if (!latest.length) return '';

  const cards = latest.map(({ ev, match, row, mineName, realName }) => {
    const isHit = row.verdict === 'hit';
    const stageHref = match.stage
      ? `#/event/${encodeURIComponent(ev.id)}/${encodeURIComponent(match.stage)}`
      : `#/event/${encodeURIComponent(ev.id)}`;
    return `
      <a class="rv-card is-${row.verdict}" href="${stageHref}">
        <div class="rv-top">
          <span class="rv-ev">${esc(ev.name)}</span>
          <span class="rv-badge ${isHit ? 'v-hit' : 'v-miss'}">${isHit ? '✓ Juste' : '✕ Raté'}</span>
        </div>
        <div class="rv-line">
          ${pk(mineName, 'mine')}
          <span class="pk-arrow" aria-hidden="true">→</span>
          ${pk(realName, 'real')}
        </div>
        <div class="rv-sub">
          <span>${esc(match.stage || 'Match')}</span>
          ${match.format ? `<span>${esc(match.format)}</span>` : ''}
        </div>
      </a>`;
  }).join('');

  return `
    <section class="home-sec">
      <div class="sec-head">
        <h2>Derniers pronostics jugés</h2>
        <a class="sec-more" href="#/history">Tout l'historique →</a>
      </div>
      <div class="rv-grid">${cards}</div>
    </section>`;
}

function applySeasonFilter(list) {
  if (homeFilter === 'todo') return list.filter(e => openPickCount(e) > 0);
  if (homeFilter === 'live') return list.filter(e => e.state === 'live');
  if (homeFilter === 'done') return list.filter(e => e.state === 'done');
  if (homeFilter === 'soon') return list.filter(e => e.state === 'soon');
  return list;
}

function home(seasonArg) {
  const validEvents = (Array.isArray(EVENTS) ? EVENTS : []).filter(e => e && typeof e === 'object');
  const canon = validEvents.filter(e => isCanon(e) && e.tally?.of);
  const hit = canon.reduce((s, e) => s + e.tally.hit, 0);
  const of = canon.reduce((s, e) => s + e.tally.of, 0);

  const todo = manualEvents().map(ev => {
    const n = openPickCount(ev);
    return n
      ? `<a class="todo" href="#/event/${encodeURIComponent(ev.id)}"><span><b>${n}</b> match${n > 1 ? 's' : ''} à pronostiquer — ${esc(ev.name)}</span><span aria-hidden="true">→</span></a>`
      : '';
  }).join('');

  const feat = validEvents.find(e => e.state === 'live') || validEvents.find(e => e.state === 'soon');
  const seasons = getSeasons();
  const lastEventSeason = validEvents.at(-1)?.season;
  const fallbackSeason = typeof APP !== 'undefined' && APP.START_SEASON ? APP.START_SEASON : '2026';
  const defaultSeason = String((feat || {}).season ?? lastEventSeason ?? fallbackSeason);
  const season = seasons.includes(seasonArg) ? seasonArg : defaultSeason;

  const list = validEvents.filter(e => String(e.season) === season);
  const filteredList = applySeasonFilter(list);
  const sTally = list
    .filter(e => isCanon(e) && e.tally?.of)
    .reduce((t, e) => ({ hit: t.hit + e.tally.hit, of: t.of + e.tally.of }), { hit: 0, of: 0 });

  const seasonPills = seasons.map(s => {
    const sEvents = validEvents.filter(e => String(e.season) === s);
    const sScore = sEvents
      .filter(e => isCanon(e) && e.tally?.of)
      .reduce((t, e) => ({ hit: t.hit + e.tally.hit, of: t.of + e.tally.of }), { hit: 0, of: 0 });
    return `<a class="s-chip" href="#/season/${encodeURIComponent(s)}" ${s === season ? 'aria-current="true"' : ''}>
      <b>${esc(s)}</b>
      <small>${sScore.of ? `${pct(sScore)} % · ${sScore.hit}/${sScore.of}` : `${sEvents.length} évt${sEvents.length > 1 ? 's' : ''}`}</small>
    </a>`;
  }).join('');

  const filters = [
    ['all', `Tous (${list.length})`],
    ['todo', `À pronostiquer (${list.filter(e => openPickCount(e) > 0).length})`],
    ['live', `En cours (${list.filter(e => e.state === 'live').length})`],
    ['done', `Terminés (${list.filter(e => e.state === 'done').length})`],
    ['soon', `À venir (${list.filter(e => e.state === 'soon').length})`],
  ].filter(([k]) => k === 'all' || list.some(e => (k === 'todo' ? openPickCount(e) > 0 : e.state === k)))
    .map(([k, label]) => `<button type="button" class="f-chip" data-filter="${k}" aria-pressed="${homeFilter === k}">${esc(label)}</button>`)
    .join('');

  return `
    <section class="intro">
      <div class="intro-top">
        <div>
          <p class="kicker">Rocket League Championship Series</p>
          <h1>Carnet de pronostics</h1>
          <p>Suivi de tes pronostics RLCS, comparaison face aux résultats officiels et historique par saison.</p>
        </div>
        <div class="home-actions">
          <button type="button" class="btn" data-act="export">Exporter JSON</button>
          <button type="button" class="btn" data-act="import">Importer JSON</button>
        </div>
      </div>

      <div class="stats">
        <div class="stat main"><b>${of ? `${Math.round((100 * hit) / of)} %` : '—'}</b><span>réussite globale</span></div>
        <div class="stat"><b>${hit}/${of}</b><span>pronos justes</span></div>
        <div class="stat"><b>${canon.length}</b><span>événements notés</span></div>
      </div>
    </section>

    ${todo ? `<div class="todos">${todo}</div>` : ''}

    ${feat ? `
      <a class="feat" href="#/event/${encodeURIComponent(feat.id)}">
        ${feat.banner ? `<img src="${esc(feat.banner)}" data-banner alt="" onerror="this.remove()">` : ''}
        <div>
          <span class="kicker">${feat.state === 'live' ? 'En cours' : 'Prochain événement'}</span>
          <h2>${esc(feat.name)}</h2>
          <span>${esc(feat.dates || '')}</span>
        </div>
      </a>` : ''}

    ${recentVerdictsHTML()}

    <section class="home-sec">
      <div class="sec-head">
        <h2>Saison ${esc(season)}</h2>
        ${seasonPills ? `<div class="season-chips" aria-label="Choisir une saison">${seasonPills}</div>` : ''}
      </div>
      <div class="season-bar">
        <p class="dim sline">${list.length} événement${list.length > 1 ? 's' : ''}${sTally.of ? ` · ${sTally.hit}/${sTally.of} justes · ${pct(sTally)} %` : ''}</p>
        ${filters ? `<div class="filter-chips" role="group" aria-label="Filtrer les événements">${filters}</div>` : ''}
      </div>
      <div class="grid">${filteredList.map(evCard).join('') || '<div class="empty">Aucun événement pour ce filtre.</div>'}</div>
    </section>`;
}

const pinned = new Map();

function matchesHTML(ev, stageArg) {
  let g;
  try { g = Engine.grade(ev, Store.picks(ev.id)); } catch (e) { return `<p class="note err" role="alert">Événement illisible : ${esc(e.message)}</p>`; }
  const rounds = new Map();
  (ev.matches || []).forEach((m, i) => {
    const k = m.stage || 'Matchs';
    (rounds.get(k) || rounds.set(k, []).get(k)).push([m, g.rows[i]]);
  });
  const names = [...rounds.keys()];
  const toPick = l => l.some(([, r]) => r.verdict === 'none' && r.status === 'open' && !Engine.isPlaceholder(r.pred.a) && !Engine.isPlaceholder(r.pred.b));
  const auto = names.find(n => toPick(rounds.get(n))) || names.find(n => rounds.get(n).some(([, r]) => r.status !== 'done')) || names.at(-1);
  const sel = rounds.has(stageArg) ? stageArg : (rounds.has(pinned.get(ev.id)) ? pinned.get(ev.id) : auto);
  pinned.set(ev.id, sel);
  const list = rounds.get(sel) || [];
  const VERDICT = { none: 'Sans prono', pending: 'En attente', hit: '✓ Juste', miss: '✕ Raté', stale: 'Prono à refaire', void: 'Annulé / reporté' };
  const col = view => `<div class="matches">${list.map(([m, r]) => {
    const open = r.status === 'open';
    const body = view === 'pred'
      ? ['a', 'b'].map(s => team(r.pred[s], '', 'button', `type="button" data-pick="${s}" data-mid="${esc(m.id)}" aria-pressed="${r.pred.side === s}" ${open && !Engine.isPlaceholder(r.pred[s]) ? '' : 'disabled'}`)).join('')
      : ['a', 'b'].map(s => team(r.real[s], r.real.side === s ? 'win' : '')).join('');
    const foot = view === 'pred' ? `<span class="v-${r.verdict}">${VERDICT[r.verdict]}</span>` : `<span>${r.status === 'done' ? 'Terminé' : 'À jouer'}</span>`;
    return `<div class="match">${body}<div class="foot">${foot}<span>${esc(m.format || '')}</span></div></div>`;
  }).join('')}</div>`;
  const tabs = names.map(n => {
    const l = rounds.get(n), d = l.filter(([, r]) => r.status === 'done').length;
    return `<a href="#/event/${encodeURIComponent(ev.id)}/${encodeURIComponent(n)}" ${n === sel ? 'aria-current="true"' : ''}>${esc(n)}<small>${d}/${l.length}</small></a>`;
  }).join('');
  const issues = ev.issues?.length ? `<div class="note err" role="alert"><b>Données à vérifier :</b><ul>${ev.issues.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>` : '';
  return `${issues}
    <nav class="tabs scroll" aria-label="Phases">${tabs}</nav>
    <div class="pair"><section><div class="col-t m">Mes pronostics</div>${col('pred')}</section><section><div class="col-t r">Résultats officiels</div>${col('real')}</section></div>
    <p class="note" role="status">${Store.failed ? '<b>Sauvegarde impossible : tes pronostics ne sont pas conservés.</b>' : 'Pronostics enregistrés dans ce navigateur uniquement.'}
      <button type="button" data-act="export">Exporter</button> <button type="button" data-act="import">Importer</button></p>`;
}

let shotList = [];
function shotsHTML(ev, stageId) {
  const stages = ev.stages || [];
  if (!stages.length) return `<div class="empty">Aucune capture pour cet événement.</div>`;
  const cur = stages.find(s => s.id === stageId) || stages[0];
  const tabs = stages.map(s => `<a href="#/event/${encodeURIComponent(ev.id)}/${encodeURIComponent(s.id)}" ${s === cur ? 'aria-current="true"' : ''}>${stageLabel(s.title)}</a>`).join('');
  shotList = resolveShots(cur, ev);
  const shots = shotList.length
    ? shotList.map((s, i) => `<figure><a href="${esc(s.src)}" data-shot="${i}"><img src="${esc(s.src)}" alt="${esc(s.caption || '')}" loading="lazy"></a><figcaption>${esc(s.caption || '')}${s.flag ? `<span class="flag">${esc(s.flag)}</span>` : ''}</figcaption></figure>`).join('')
    : `<div class="empty">Pas encore de capture pour « ${esc(cur.title)} ».</div>`;
  return `<nav class="tabs scroll" aria-label="Phases">${tabs}</nav><div class="shots">${shots}</div>`;
}

function eventView(id, stageId) {
  const ev = byId(id);
  if (!ev) return `<h1>Introuvable</h1><p class="dim">Cet événement n'existe pas. <a href="#/">Retour à l'accueil</a></p>`;
  return `
    <p><a class="back-link" href="#/">← Accueil</a></p>
    <header class="hero"><img src="${esc(ev.banner || '')}" alt="" onerror="this.removeAttribute('src')">
      <div class="hero-in"><div class="meta">${kindBadge(ev)} ${badge(ev)} <span>${esc(ev.dates || '')}</span></div>
        <h1>${esc(ev.name)}</h1>
        ${pickHTML(ev.pick)}
        <div class="meta">${scoreHTML(ev)} ${ev.source ? `<a href="${esc(ev.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}</div></div></header>
    ${ev.custom ? matchesHTML(ev, stageId) : shotsHTML(ev, stageId)}`;
}

function history() {
  const list = Array.isArray(EVENTS) ? EVENTS.filter(e => e && typeof e === 'object') : [];
  const rows = list.filter(e => e.state !== 'soon' || e.tally);
  const agg = key => {
    const m = new Map();
    list.filter(e => isCanon(e) && e.tally?.of).forEach(e => {
      const k = key(e), t = m.get(k) || { hit: 0, of: 0 };
      t.hit += e.tally.hit;
      t.of += e.tally.of;
      m.set(k, t);
    });
    return [...m];
  };
  const line = ([k, t]) => `<tr><td>${esc(k)}</td><td class="n">${t.hit}/${t.of}</td><td class="n">${pct(t)} %<span class="bar"><i style="width:${pct(t)}%"></i></span></td></tr>`;
  const table = (title, data) => `<h2>${title}</h2><div class="tw"><table><thead><tr><th>Groupe</th><th>Justes</th><th>Réussite</th></tr></thead><tbody>${data.map(line).join('') || '<tr><td colspan="3" class="dim">Aucune donnée</td></tr>'}</tbody></table></div>`;
  return `
    <h1>Historique</h1>
    <p class="dim">Chaque chiffre vient du score de l'événement ; les tournois manuels sont recalculés depuis leurs matchs. Hors circuit officiel (EWC) exclu des regroupements.</p>
    ${table('Par saison', agg(e => e.season))}${table('Par type', agg(e => KIND_TEXT[e.kind] || e.kind))}
    <h2>Tous les événements</h2>
    <div class="tw"><table><thead><tr><th>Événement</th><th>Saison</th><th>Type</th><th>Mon vainqueur</th><th>Vainqueur réel</th><th>Score</th></tr></thead><tbody>
      ${rows.map(e => `<tr><td><a href="#/event/${encodeURIComponent(e.id)}">${esc(e.name)}</a></td><td class="n">${esc(e.season)}</td><td>${esc(KIND_TEXT[e.kind] || e.kind)}</td>
        <td>${pk(e.pick?.mine, 'mine') || '—'}</td><td>${pk(e.pick?.actual, 'real') || '—'}</td><td class="n">${e.tally?.of ? `${e.tally.hit}/${e.tally.of} · ${pct(e.tally)} %` : '—'}</td></tr>`).join('')}
    </tbody></table></div>`;
}

function renderSeasonsNav(activeSeason) {
  const nav = document.getElementById('years');
  if (!nav) return;
  const seasons = getSeasons();
  nav.innerHTML = seasons.map(s =>
    `<a href="#/season/${encodeURIComponent(s)}" ${s === String(activeSeason) ? 'aria-current="true"' : ''}>${esc(s)}</a>`
  ).join('');
}

/* ---------- Routeur ---------- */
const safeDecode = s => { try { return decodeURIComponent(s); } catch { return s; } };
function render() {
  const [, route, id, stage] = location.hash.split('/').map(safeDecode);
  let html, nav = 'home', title = 'OniRLCS — Carnet de pronostics RLCS';
  let activeSeason = id;
  try {
    if (route === 'event') {
      const ev = byId(id);
      activeSeason = ev?.season ?? '';
      html = eventView(id, stage);
      nav = '';
      title = `${ev?.name || 'Introuvable'} — OniRLCS`;
    } else if (route === 'history') {
      html = history();
      nav = 'history';
      title = 'Historique — OniRLCS';
    } else if (route === 'season') {
      html = home(id);
    } else {
      html = home();
    }
  } catch (e) {
    console.error(e);
    html = `<h1>Erreur</h1><p class="note err" role="alert">Impossible d'afficher cette page : ${esc(e.message)}</p>`;
  }
  const appEl = document.getElementById('app');
  if (appEl) appEl.innerHTML = html;
  document.title = title;
  renderSeasonsNav(activeSeason);
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let pageKey = '';
window.addEventListener('hashchange', () => {
  const [, route, id] = location.hash.split('/');
  const isSeasonSwitch = route === 'season';
  const key = isSeasonSwitch ? 'season' : `${route}/${id}`;
  const moved = key !== pageKey;
  if (moved) homeFilter = 'all';
  pageKey = key;
  const y = scrollY;
  render();
  if (moved && !isSeasonSwitch) {
    scrollTo(0, 0);
    document.getElementById('app')?.focus({ preventScroll: true });
  } else {
    scrollTo(0, y);
  }
});
pageKey = location.hash.split('/')[1] === 'season'
  ? 'season'
  : location.hash.split('/').slice(1, 3).join('/');

/* ---------- Visionneuse ---------- */
const lb = document.getElementById('lb');
let shotIdx = 0;
let lastShotEl = null;
function showShot(i) {
  if (!lb || !shotList.length) return;
  shotIdx = (i + shotList.length) % shotList.length;
  const s = shotList[shotIdx];
  lb.querySelector('img').src = s.src;
  lb.querySelector('img').alt = s.caption || '';
  lb.querySelector('p').textContent = `${s.caption || ''}${s.flag ? ' — ' + s.flag : ''} (${shotIdx + 1}/${shotList.length})`;
}
document.addEventListener('keydown', e => {
  if (lb?.open) {
    if (e.key === 'ArrowLeft') showShot(shotIdx - 1);
    if (e.key === 'ArrowRight') showShot(shotIdx + 1);
    return;
  }
  if (e.altKey && !e.ctrlKey && !e.metaKey) {
    const k = e.key.toLowerCase();
    if (k === 'h') { e.preventDefault(); location.hash = '#/'; }
    if (k === 'y') { e.preventDefault(); location.hash = '#/history'; }
  }
});
lb?.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb?.addEventListener('close', () => {
  lastShotEl?.focus?.({ preventScroll: true });
  lastShotEl = null;
});

/* ---------- Actions ---------- */
const announce = msg => { const l = document.getElementById('live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 50); } };

document.addEventListener('click', e => {
  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) {
    homeFilter = filterBtn.dataset.filter;
    const y = scrollY;
    render();
    scrollTo(0, y);
    return;
  }
  const pick = e.target.closest('[data-pick]');
  if (pick) {
    const ev = byId(location.hash.split('/')[2] && decodeURIComponent(location.hash.split('/')[2]));
    const m = ev?.matches?.find(x => x.id === pick.dataset.mid);
    if (!m || Engine.status(m) !== 'open') return;
    const picks = Store.picks(ev.id), side = pick.dataset.pick;
    const name = Engine.resolve(ev, picks, 'pred').get(m.id)[side];
    if (Engine.isPlaceholder(name)) return;
    const next = { ...picks };
    if (picks[m.id]?.side === side && Engine.sameTeam(picks[m.id].team, name)) delete next[m.id];
    else next[m.id] = { side, team: name, at: Date.now() };
    Store.set(ev.id, next);
    Engine.derive(ev, next);
    announce(next[m.id] ? `Pronostic enregistré : ${name}` : 'Pronostic retiré');
    const y = scrollY; render(); scrollTo(0, y);
    document.querySelector(`[data-mid="${CSS.escape(m.id)}"][data-pick="${side}"]`)?.focus({ preventScroll: true });
    return;
  }
  const shot = e.target.closest('[data-shot]');
  if (shot) { e.preventDefault(); lastShotEl = shot; showShot(Number(shot.dataset.shot)); lb?.showModal?.(); return; }
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'lb-close') lb?.close?.();
  if (act === 'lb-prev') showShot(shotIdx - 1);
  if (act === 'lb-next') showShot(shotIdx + 1);
  if (act === 'export') {
    const url = URL.createObjectURL(new Blob([Store.dump()], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `onirlcs-pronostics-${new Date().toISOString().slice(0, 10)}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Export JSON téléchargé.');
  }
  if (act === 'import') document.getElementById('imp')?.click();
});

document.addEventListener('change', async e => {
  if (e.target.id !== 'imp' || !e.target.files[0]) return;
  try {
    Store.load(await e.target.files[0].text());
    manual().forEach(hydrate);
    render();
    showToast('Pronostics importés avec succès.');
  } catch (err) {
    showToast(`Import refusé : ${err.message}`, true);
  } finally {
    e.target.value = '';
  }
});

const logosReady = typeof Logos !== 'undefined' && Logos?.ready ? Logos.ready : Promise.resolve();
const eventsReady = typeof Events !== 'undefined' && Events?.ready ? Events.ready : Promise.resolve();

Promise.all([logosReady, eventsReady]).then(() => {
  manual().forEach(hydrate);
  render();
  if (typeof Logos !== 'undefined' && Logos.missing?.size) {
    console.info('[Logos] noms sans logo (à ajouter dans ROSTER ou players.json) :', [...Logos.missing].join(', '));
  }
});