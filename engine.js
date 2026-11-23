/* engine.js — règles métier des pronostics (pur : aucun DOM, aucun stockage).
   Utilisable dans le navigateur (window.Engine) et sous Node (tests). */
'use strict';
(function (root) {
  const SIDES = ['a', 'b'];
  const PLACEHOLDER = /^(tbd|\d+(st|nd|rd|th))$/i;   // « TBD », « 7th »… : équipe pas encore connue
  const norm = s => String(s ?? '').trim().toLowerCase();
  const isPlaceholder = n => !n || PLACEHOLDER.test(String(n).trim());
  const sameTeam = (x, y) => norm(x) === norm(y);

  /** Liens de bracket : `from: [idA, idB]` explicite, sinon Demi-finales → Finale (héritage). */
  function feeds(matches) {
    const out = new Map();
    matches.forEach(m => { if (Array.isArray(m.from)) out.set(m.id, m.from); });
    const semis = matches.filter(m => m.stage === 'Demi-finales');
    const final = matches.find(m => m.stage === 'Finale');
    if (final && !out.has(final.id) && semis.length === 2) out.set(final.id, semis.map(s => s.id));
    return out;
  }

  /** open | locked | live | done | cancelled | postponed. Seul « open » accepte un pronostic. */
  function status(m, now = Date.now()) {
    if (m.status === 'cancelled' || m.status === 'postponed') return m.status;
    if (m.actual) return 'done';
    if (m.status === 'live') return 'live';
    if (m.startsAt && Date.parse(m.startsAt) <= now) return 'locked';
    return 'open';
  }

  /**
   * Équipes de chaque match dans une vue :
   *  'pred' → bracket déduit de MES pronostics ; 'real' → bracket déduit des résultats officiels.
   * Un pronostic n'est valide que si l'équipe choisie occupe encore le créneau (sinon « stale »).
   */
  function resolve(ev, picks = {}, view = 'pred') {
    const ms = ev.matches || [];
    const byId = new Map(ms.map(m => [m.id, m]));
    const src = feeds(ms);
    const memo = new Map();
    const walk = (m, trail) => {
      if (memo.has(m.id)) return memo.get(m.id);
      if (trail.includes(m.id)) throw new Error(`Cycle de bracket sur ${m.id}`);
      let { a, b } = m;
      const from = src.get(m.id);
      if (from) {
        [a, b] = from.map(id => {
          const s = byId.get(id);
          if (!s) throw new Error(`${m.id} dépend de ${id}, introuvable`);
          return walk(s, [...trail, m.id]).winner || 'TBD';
        });
      }
      const teams = { a, b };
      const pick = picks[m.id];
      const side = view === 'real' ? m.actual : pick?.side;
      let winner = null;
      if (SIDES.includes(side) && !isPlaceholder(teams[side])
          && (view === 'real' || sameTeam(pick.team, teams[side]))) winner = teams[side];
      const r = { a, b, side: winner ? side : null, winner, stale: view === 'pred' && Boolean(pick) && !winner };
      memo.set(m.id, r);
      return r;
    };
    return new Map(ms.map(m => [m.id, walk(m, [])]));
  }

  /** Notation : 1 point par pronostic juste sur un match terminé. Chaque match compte au plus une fois. */
  function grade(ev, picks = {}, now = Date.now()) {
    const pred = resolve(ev, picks, 'pred');
    const real = resolve(ev, picks, 'real');
    const rows = (ev.matches || []).map(m => {
      const st = status(m, now), p = pred.get(m.id), r = real.get(m.id);
      let verdict;
      if (!picks[m.id]) verdict = 'none';
      else if (st === 'cancelled' || st === 'postponed') verdict = 'void';
      else if (st !== 'done') verdict = p.stale ? 'stale' : 'pending';
      else verdict = !p.stale && r.winner && sameTeam(p.winner, r.winner) ? 'hit' : 'miss';
      return { id: m.id, status: st, verdict, pred: p, real: r };
    });
    const n = v => rows.filter(x => x.verdict === v).length;
    const hit = n('hit'), of = hit + n('miss');
    return {
      rows, hit, of, points: hit, pending: n('pending'), stale: n('stale'),
      unpicked: rows.filter(x => x.verdict === 'none' && x.status === 'open').length,
      results: rows.filter(x => x.status === 'done').length, total: rows.length,
    };
  }

  /** Met à jour tally/state d'un événement à partir de la notation. */
  function derive(ev, picks, now) {
    const g = grade(ev, picks, now);
    ev.tally = g.of > 0 ? { hit: g.hit, of: g.of } : null;
    ev.state = !g.total ? 'soon' : g.results === g.total ? 'done' : g.results > 0 ? 'live' : (ev.state === 'online' ? 'online' : 'soon');
    return g;
  }

  /** Migration : pronostics `pick:'a'|'b'` des fichiers de données → picks stockés (par équipe). */
  function seedPicks(ev, existing = {}) {
    const picks = { ...existing };
    const ms = ev.matches || [];
    for (let pass = 0; pass < ms.length; pass++) {
      let changed = false;
      const pred = resolve(ev, picks, 'pred');
      ms.forEach(m => {
        if (picks[m.id] || !SIDES.includes(m.pick)) return;
        const team = pred.get(m.id)[m.pick];
        if (isPlaceholder(team)) return;
        picks[m.id] = { side: m.pick, team, at: m.pickedAt ?? null };
        changed = true;
      });
      if (!changed) break;
    }
    return picks;
  }

  /** Incohérences de données (jamais corrigées en silence). */
  function validate(ev) {
    const issues = [], ms = ev.matches || [], ids = new Set();
    ms.forEach(m => {
      if (!m.id || ids.has(m.id)) issues.push(`Identifiant de match manquant ou en double : « ${m.id} »`);
      ids.add(m.id);
      if (m.actual && !SIDES.includes(m.actual)) issues.push(`${m.id} : résultat « ${m.actual} » invalide (a ou b attendu)`);
    });
    try {
      const real = resolve(ev, {}, 'real');
      ms.forEach(m => { if (m.actual && !real.get(m.id)?.winner) issues.push(`${m.id} : résultat saisi mais vainqueur inconnu (équipe TBD)`); });
    } catch (e) { issues.push(e.message); }
    return issues;
  }

  const api = { isPlaceholder, sameTeam, status, resolve, grade, derive, seedPicks, validate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);