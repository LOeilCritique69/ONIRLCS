/* ==========================================================================
   id.js — Socle de données : réglages, libellés, roster, logos & chargement
   des événements depuis events/2025.js, events/2026.js, events/2027.js.
   Expose : APP, STATUS_TEXT, KIND_TEXT, ROSTER, TEAM_LOGOS, Logos, Events, EVENTS
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   RÉGLAGES & LIBELLÉS
   -------------------------------------------------------------------------- */

const APP = Object.freeze({
  STORAGE_KEY: 'onirlcs.picks.v1',
  START_SEASON: '2025',
  EVENTS: Object.freeze({
    DIR: 'events/',
    FILES: ['events/2025.js', 'events/2026.js', 'events/2027.js'],
  }),
  FILES: Object.freeze({
    CLUBS:   'data/clubs.json',
    PLAYERS: 'data/players.json',
    ALIASES: [],
    TIMEOUT: 4000,
  }),
});

const STATUS_TEXT = Object.freeze({
  done:   'Terminé',
  live:   'En cours',
  soon:   'À venir',
  online: 'En ligne',
});

const KIND_TEXT = Object.freeze({
  major:     'Major',
  worlds:    'Worlds',
  qualifier: 'Qualifier',
  lan:       'LAN',
  other:     'Autre',
  points:    'Points',
  online:    'Online',
});

/* --------------------------------------------------------------------------
   ROSTER — équipes & joueurs prioritaires sur data/clubs.json / data/players.json
   -------------------------------------------------------------------------- */

/** @type {{ name: string, aliases?: string[], logo: string, type?: 'team'|'player' }[]} */
const ROSTER = [
  { name: 'Team BDS',          aliases: ['BDS'],                          logo: '/images/clubs/Team_BDS.png' },
  { name: 'Complexity',        aliases: ['Complexity Gaming'],            logo: '/images/clubs/Complexity_Gaming.png' },
  { name: 'Dignitas',                                                     logo: '/images/clubs/Dignitas.png' },
  { name: 'Falcons',           aliases: ['Team Falcons'],                 logo: '/images/clubs/Team_Falcons.png' },
  { name: 'Five Fears',        aliases: ['FF'],                           logo: '/images/clubs/Five_Fears.png' },
  { name: 'Geekay',            aliases: ['Geekay Esports'],               logo: '/images/clubs/Geekay_Esports.png' },
  { name: 'Gen.G',             aliases: ['GenG', 'Gen.G Mobil1 Racing'],  logo: '/images/clubs/Gen_G_Mobil1_Racing.png' },
  { name: 'Karmine Corp',      aliases: ['Karmine', 'KarmineCorp', 'KC'], logo: '/images/clubs/Karmine_Corp.png' },
  { name: 'Gentle Mates',      aliases: ['GentleMates', 'M8'],            logo: '/images/clubs/Gentle_Mates.png' },
  { name: 'Manchester City',   aliases: ['Manchester City Esports'],      logo: '/images/clubs/Manchester_City_Esports.png' },
  { name: 'MIBR',                                                         logo: '/images/clubs/MIBR.png' },
  { name: 'Ninjas In Pyjamas', aliases: ['NiP', 'Ninjas in Pyjamas'],     logo: '/images/clubs/Ninjas_in_Pyjamas.png' },
  { name: 'NRG',                                                          logo: '/images/clubs/NRG.png' },
  { name: 'PWR',                                                          logo: '/images/clubs/PWR.png' },
  { name: 'Shopify Rebellion', aliases: ['Shopify Rebelion'],             logo: '/images/clubs/Shopify_Rebellion.png' },
  { name: 'Twisted Minds',                                                logo: '/images/clubs/Twisted_Minds.png' },
  { name: 'Team Secret',                                                  logo: '/images/clubs/Team_Secret.png' },
  { name: 'TSM',                                                          logo: '/images/clubs/TSM.png' },
  { name: 'Ultimates',         aliases: ['The Ultimates'],                logo: '/images/clubs/The_Ultimates.png' },
  { name: 'Team Vitality',     aliases: ['Vitality', 'VIT'],              logo: '/images/clubs/Team_Vitality.png' },
  { name: 'Wildcard',                                                     logo: '/images/clubs/Wildcard.png' },
  { name: 'Ikkaku',                                                       logo: '/images/clubs/Ikkaku.png' },
  { name: 'Mawk',              aliases: ['Mawkzy'], type: 'player',       logo: '/images/clubs/Mawk.png' },
];

const TEAM_LOGOS = Object.freeze(Object.fromEntries(
  ROSTER.flatMap(r => [r.name, ...(r.aliases || [])].map(n => [n, r.logo]))
));

/* --------------------------------------------------------------------------
   LOGOS — résolution nom → logo avec index exact, sans mots bruit & préfixes
   -------------------------------------------------------------------------- */

const Logos = (() => {
  const NOISE = new Set(['team', 'the', 'esports', 'esport', 'gaming', 'club', 'fc', 'org']);
  const PLACEHOLDER = /^(|tbd|\d+(st|nd|rd|th))$/i;
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC_MAP[c]);
  const strip = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const key = s => strip(s).replace(/[^a-z0-9]+/g, '');
  const tokens = s => strip(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !NOISE.has(w));
  const core = s => tokens(s).join('');
  const noParen = s => String(s).replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const isEmpty = n => PLACEHOLDER.test(String(n ?? '').trim());

  function toUrl(p) {
    p = String(p ?? '').trim().replace(/\\/g, '/');
    if (!p) return '';
    if (/^(https?:)?\/\//i.test(p) || p.startsWith('data:') || p.startsWith('/')) return p;
    if (/^(clubs|players|teams)\//i.test(p) && !p.startsWith('images/')) {
      return '/images/' + p.replace(/^teams\//i, 'clubs/');
    }
    return '/' + p;
  }

  let entries = [];
  let byKey = new Map();
  let byCore = new Map();
  let byPrefix = new Map();

  function registerName(e, n) {
    const k = key(n);
    const toks = tokens(n);
    const c = toks.join('');

    if (k && !byKey.has(k)) byKey.set(k, e);
    if (c && !byCore.has(c)) byCore.set(c, e);

    const joined = toks.join(' ');
    if (c.length >= 3) {
      for (let len = 3; len <= joined.length; len++) {
        const p = joined.slice(0, len);
        const prev = byPrefix.get(p);
        if (!prev || e.name.length < prev.name.length) {
          byPrefix.set(p, e);
        }
      }
    }
  }

  function index(e) {
    e.names.forEach(n => registerName(e, n));
    entries.push(e);
  }

  function exact(name) {
    if (isEmpty(name)) return null;
    return byKey.get(key(name)) || byCore.get(core(name)) || null;
  }

  function find(name, fuzzy = true) {
    const hit = exact(name);
    if (hit || !fuzzy || isEmpty(name)) return hit;
    const t = tokens(name);
    if (t.join('').length < 3) return null;
    return byPrefix.get(t.join(' ')) || null;
  }

  function ingest(list, type) {
    (Array.isArray(list) ? list : []).forEach(item => {
      const name = String(item?.name ?? '').trim();
      const url = toUrl(item?.image ?? item?.logo ?? item?.img ?? item?.photo);
      if (!name || !url) return;

      const alias = [...(item.aliases || [])];
      if (noParen(name) !== name) alias.push(noParen(name));

      const known = exact(name) || alias.map(exact).find(Boolean);
      if (known && !(known.type === 'player' && type === 'team')) {
        if (!known.urls.includes(url)) known.urls.push(url);
        [name, ...alias].forEach(n => {
          if (!known.names.includes(n)) {
            known.names.push(n);
            registerName(known, n);
          }
        });
        return;
      }
      index({ name, names: [name, ...alias], urls: [url], type });
    });
  }

  function ingestAliases(aliasMap) {
    if (!aliasMap || typeof aliasMap !== 'object' || Array.isArray(aliasMap)) return;
    const groups = new Map();
    Object.entries(aliasMap).forEach(([aliasName, code]) => {
      if (aliasName.startsWith('_') || typeof code !== 'string') return;
      const g = groups.get(code) || [];
      g.push(aliasName, code);
      groups.set(code, g);
    });

    groups.forEach((namesList, code) => {
      const uniq = [...new Set(namesList.map(s => s.trim()).filter(Boolean))];
      const known = uniq.map(exact).find(Boolean);
      if (known) {
        uniq.forEach(n => {
          if (!known.names.includes(n)) {
            known.names.push(n);
            registerName(known, n);
          }
        });
      } else {
        const displayName = uniq[0];
        index({ name: displayName, names: uniq, urls: [toUrl(`/images/clubs/${code}.png`)], type: 'team' });
      }
    });
  }

  function initRoster() {
    entries = [];
    byKey = new Map();
    byCore = new Map();
    byPrefix = new Map();
    ROSTER.forEach(r => index({
      name: r.name,
      names: [r.name, ...(r.aliases || [])],
      urls: [toUrl(r.logo)],
      type: r.type || 'team',
    }));
  }
  initRoster();

  async function loadJSON(file, expectArray = true) {
    for (const u of new Set([file, '/' + String(file).replace(/^\//, '')])) {
      try {
        const res = await fetch(u, { cache: 'no-cache' });
        if (!res.ok) continue;
        const text = (await res.text()).replace(/^\uFEFF/, '').trim();
        if (!text) return expectArray ? [] : null;
        const data = JSON.parse(text);
        if (expectArray ? Array.isArray(data) : (data && typeof data === 'object')) {
          return data;
        }
      } catch {
        // tentative suivante
      }
    }
    return expectArray ? [] : null;
  }

  async function loadAliases() {
    if (!Array.isArray(APP.FILES.ALIASES) || !APP.FILES.ALIASES.length) return null;
    for (const file of APP.FILES.ALIASES) {
      const data = await loadJSON(file, false);
      if (data) return data;
    }
    return null;
  }

  const ready = Promise.race([
    Promise.all([loadJSON(APP.FILES.CLUBS), loadJSON(APP.FILES.PLAYERS), loadAliases()])
      .then(([clubs, players, aliases]) => {
        ingest(clubs, 'team');
        ingest(players, 'player');
        ingestAliases(aliases);
      }),
    new Promise(r => setTimeout(r, APP.FILES.TIMEOUT)),
  ]).catch(err => console.error('[Logos]', err));

  const urls = name => find(name)?.urls ?? [];
  const url = name => urls(name)[0] ?? null;
  const same = (a, b) => {
    const x = exact(a);
    return x ? x === exact(b) : key(a) === key(b) && key(a) !== '';
  };
  const canonical = name => find(name)?.name ?? String(name ?? '').trim();
  const names = () => entries.map(e => e.name).sort((a, b) => a.localeCompare(b));

  const initials = name => {
    const t = String(name ?? '').trim().split(/[\s._-]+/).filter(Boolean);
    return (t.length > 1 ? t.map(w => w[0]).join('') : (t[0] || '?')).slice(0, 3).toUpperCase();
  };

  const makeBadgeEl = (name, extraCls = '') => {
    const span = document.createElement('span');
    span.className = `logo logo-ph ${extraCls}`.trim();
    span.title = name;
    span.setAttribute('aria-hidden', 'true');
    span.textContent = initials(name);
    return span;
  };

  const placeholder = (name, cls = '') =>
    `<span class="logo logo-ph ${esc(cls)}" title="${esc(name)}" aria-hidden="true">${esc(initials(name))}</span>`;

  const missing = new Set();
  function html(name, cls = '') {
    if (isEmpty(name)) return '';
    const list = urls(name);
    if (!list.length) {
      missing.add(String(name).trim());
      return placeholder(name, cls);
    }
    return `<img class="logo ${esc(cls)}" src="${esc(list[0])}" data-logo="${esc(name)}" data-fb="${esc(list.slice(1).join('|'))}" alt="" loading="lazy">`;
  }

  document.addEventListener('error', e => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;

    if (img.dataset.logo !== undefined) {
      const rest = (img.dataset.fb || '').split('|').filter(Boolean);
      if (rest.length) {
        img.dataset.fb = rest.slice(1).join('|');
        img.src = rest[0];
      } else {
        const extraCls = img.className.replace(/\blogo\b/g, '').trim();
        img.replaceWith(makeBadgeEl(img.dataset.logo, extraCls));
      }
    } else if (img.dataset.banner !== undefined) {
      img.style.visibility = 'hidden';
    }
  }, true);

  return { ready, find, url, urls, html, same, canonical, names, initials, missing, esc };
})();

/* --------------------------------------------------------------------------
   CALENDRIER — chargement des fichiers JS de saisons via window.OniLoader
   -------------------------------------------------------------------------- */

/** @type {any[]} */
const EVENTS = [];

const Events = (() => {
  const lastUpdated = null;

  function syncFromWindow() {
    const src = Array.isArray(window.EVENTS) ? window.EVENTS : [];
    const indexById = new Map();
    const merged = [];

    src.forEach(ev => {
      if (!ev || typeof ev !== 'object') return;
      const normalized = {
        ...ev,
        season: ev.season != null ? String(ev.season) : APP.START_SEASON,
      };
      if (normalized.id) {
        if (indexById.has(normalized.id)) {
          merged[indexById.get(normalized.id)] = normalized;
        } else {
          indexById.set(normalized.id, merged.length);
          merged.push(normalized);
        }
      } else {
        merged.push(normalized);
      }
    });

    EVENTS.length = 0;
    EVENTS.push(...merged);
    return EVENTS;
  }

  const ready = (async () => {
    if (window.OniLoader?.ready) {
      await window.OniLoader.ready;
    } else if (window.OniLoader?.init) {
      await window.OniLoader.init(APP.EVENTS.FILES);
    } else {
      await new Promise(resolve => {
        if (Array.isArray(window.EVENTS) && window.EVENTS.length) return resolve();
        document.addEventListener('onirlcs:events-ready', resolve, { once: true });
        setTimeout(resolve, APP.FILES.TIMEOUT);
      });
    }
    return syncFromWindow();
  })();

  return {
    ready,
    sync: syncFromWindow,
    get lastUpdated() { return lastUpdated; },
  };
})();