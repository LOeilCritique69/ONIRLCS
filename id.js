/* ==========================================================================
   id.js — Socle de données : réglages, libellés, roster d'équipes.
   Fichier sans dépendance, chargé en tout premier (defer).
   Expose au scope global : APP, STATUS_TEXT, KIND_TEXT, ROSTER, TEAM_LOGOS, Logos, EVENTS
   ========================================================================== */

'use strict';


/* --------------------------------------------------------------------------
   RÉGLAGES
   -------------------------------------------------------------------------- */

const APP = Object.freeze({
  DB_KEY: 'onirlcs.tally.v3',
  SESSION: {
    SEASON: 'onirlcs.season',
    EVENT:  'onirlcs.event',
  },
  LOCAL: {
    LAST_EVENT: 'onirlcs.last-event',
  },
  GRADE: { GOOD: 80, MID: 65 },
  START_SEASON: '2025',
  LOGOS: {
    CLUBS:   'clubs.json',     // [{ name, image }] — ~500 clubs
    PLAYERS: 'players.json',   // [{ name, image }] — joueurs (peut être vide)
    TIMEOUT: 4000,             // ms max d'attente avant d'afficher sans ces fichiers
  },
});

/** État d'un événement → libellé affiché */
const STATUS_TEXT = Object.freeze({
  done:   'Terminé',
  live:   'En cours',
  soon:   'À venir',
  online: 'En ligne',
});

/**
 * Catégorie d'un événement → libellé affiché.
 * NB : 'lan' désigne un tournoi LAN du circuit RLCS qui n'est
 * ni un Major ni un Worlds (ex : Kick-Off LAN).
 */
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
   ROSTER — équipes / joueurs « maison » (prioritaires sur clubs.json)
   Une entrée = une équipe : nom affiché + alias (variantes d'écriture,
   sigles) + logo. Les alias n'ont plus besoin d'être dupliqués par casse,
   accent, ponctuation ou mot générique (« Team », « Esports », « Gaming »…).
   -------------------------------------------------------------------------- */

/** @type {{ name: string, aliases?: string[], logo: string, type?: 'team'|'player' }[]} */
const ROSTER = [
  { name: 'Team BDS',          aliases: ['BDS'],                                              logo: '/teams/BDS.png'  },
  { name: 'Complexity',                                                                       logo: '/teams/COMP.png' },
  { name: 'Dignitas',                                                                         logo: '/teams/DIG.png'  },
  { name: 'Falcons',                                                                          logo: '/teams/FLCN.png' },
  { name: 'Five Fears',        aliases: ['FF'],                                               logo: '/teams/FF.png'   },
  { name: 'Geekay',                                                                           logo: '/teams/GEEK.png' },
  { name: 'Gen.G',             aliases: ['GenG'],                                             logo: '/teams/GENG.png' },
  { name: 'HC',                                                                               logo: '/teams/HC.png'   },
  { name: 'Karmine Corp',      aliases: ['Karmine', 'KarmineCorp', 'KC'],                     logo: '/teams/KC.png'   },
  { name: 'Luminosity',                                                                       logo: '/teams/LUM.png'  },
  { name: 'Gentle Mates',      aliases: ['GentleMates', 'M8'],                                logo: '/teams/M8.png'   },
  { name: 'Manchester City',                                                                  logo: '/teams/MAN.png'  },
  { name: 'MIBR',                                                                             logo: '/teams/MIBR.png' },
  { name: 'Ninjas In Pyjamas', aliases: ['NiP'],                                              logo: '/teams/NIP.png'  },
  { name: 'NRG',                                                                              logo: '/teams/NRG.png'  },
  { name: 'PWR',                                                                              logo: '/teams/PWR.png'  },
  { name: 'R8 Esport',         aliases: ['R8'],                                               logo: '/teams/R8.png'   },
  { name: 'Shopify Rebellion', aliases: ['Shopify Rebelion'],                                 logo: '/teams/REB.png'  },
  { name: 'Twisted Minds',                                                                    logo: '/teams/TM.png'   },
  { name: 'Team Secret',                                                                      logo: '/teams/TS.png'   },
  { name: 'TSM',                                                                              logo: '/teams/TSM.png'  },
  { name: 'Ultimates',                                                                        logo: '/teams/ULT.png'  },
  { name: 'Team Vitality',     aliases: ['Vitality', 'VIT'],                                  logo: '/teams/VIT.png'  },
  { name: 'Virtus Pro',        aliases: ['VP', 'Virtus.pro'],                                 logo: '/teams/VP.png'   },
  { name: 'Wildcard',                                                                         logo: '/teams/WILD.png' },
  { name: 'NMJF',                                                                             logo: '/teams/Default.png' },

  // Joueurs (drapeau du pays en attendant une photo)
  { name: 'Mawk',     aliases: ['Mawkzy'], type: 'player', logo: '/teams/France.png' },
  { name: 'Zen',                           type: 'player', logo: '/teams/France.png' },
  { name: 'GiuK',                          type: 'player', logo: '/teams/France.png' },
  { name: 'rust ez95',                     type: 'player', logo: '/teams/France.png' },
  { name: 'Mozzarella',                    type: 'player', logo: '/teams/France.png' },
  { name: 'Dralii',                        type: 'player', logo: '/teams/Maroc.png'  },
  { name: 'Nass',                          type: 'player', logo: '/teams/Maroc.png'  },
  { name: 'Prozy',                         type: 'player', logo: '/teams/Suisse.png' },
  { name: 'Osaft',                         type: 'player', logo: '/teams/German.png' },
  { name: 'Atow',                          type: 'player', logo: '/img/Belg.png'     },
  { name: 'Nwpo',                          type: 'player', logo: '/teams/sa.png'     },
];

/** Compat : table « nom → logo » dérivée du ROSTER (ne plus l'éditer à la main). */
const TEAM_LOGOS = Object.freeze(Object.fromEntries(
  ROSTER.flatMap(r => [r.name, ...(r.aliases || [])].map(n => [n, r.logo]))
));


/* --------------------------------------------------------------------------
   LOGOS — résolution nom → logo
   Sources, par priorité : ROSTER, puis clubs.json, puis players.json.
   Un nom tapé est comparé après normalisation (casse, accents, ponctuation),
   puis sans les mots génériques (« Team Liquid » = « Liquid »), puis par
   début de nom (« Karmi » → Karmine Corp) pour l'affichage uniquement.
   Si le fichier image est introuvable, on essaie le logo suivant, puis on
   affiche les initiales : jamais d'icône cassée.
   API : Logos.ready · find · url · urls · html · same · canonical · names
   -------------------------------------------------------------------------- */

const Logos = (() => {
  const NOISE = new Set(['team', 'the', 'esports', 'esport', 'gaming', 'club', 'fc', 'org']);
  const PLACEHOLDER = /^(|tbd|\d+(st|nd|rd|th))$/i;

  const strip  = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const key    = s => strip(s).replace(/[^a-z0-9]+/g, '');
  const tokens = s => strip(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !NOISE.has(w));
  const core   = s => tokens(s).join('');
  const noParen = s => String(s).replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const isEmpty = n => PLACEHOLDER.test(String(n ?? '').trim());
  const esc    = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** « images\\clubs/X.png » (export Windows) → « /images/clubs/X.png » */
  function toUrl(p) {
    p = String(p ?? '').trim().replace(/\\/g, '/');
    if (!p) return '';
    return /^(https?:)?\/\//i.test(p) || p.startsWith('data:') || p.startsWith('/') ? p : '/' + p;
  }

  let entries = [], byKey = new Map(), byCore = new Map();

  function index(e) {
    e.tk = e.names.map(tokens);
    e.names.forEach(n => {
      const k = key(n), c = core(n);
      if (k && !byKey.has(k))  byKey.set(k, e);
      if (c && !byCore.has(c)) byCore.set(c, e);
    });
    entries.push(e);
  }

  function exact(name) {
    if (isEmpty(name)) return null;
    return byKey.get(key(name)) || byCore.get(core(name)) || null;
  }

  /** Cherche une équipe. fuzzy=true autorise le « début de nom » (affichage seulement). */
  function find(name, fuzzy = true) {
    const hit = exact(name);
    if (hit || !fuzzy || isEmpty(name)) return hit;
    const t = tokens(name);
    if (!t.length || t.join('').length < 3) return null;
    let best = null;
    for (const e of entries) {
      const ok = e.tk.some(k => t.length <= k.length &&
        t.every((w, i) => k[i] === w || (i === t.length - 1 && k[i].startsWith(w))));
      if (ok && (!best || e.name.length < best.name.length)) best = e;
    }
    return best;
  }

  function ingest(list, type) {
    (Array.isArray(list) ? list : []).forEach(item => {
      const name = String(item?.name ?? '').trim();
      const url  = toUrl(item?.image ?? item?.logo ?? item?.img ?? item?.photo);
      if (!name || !url) return;
      const alias = [...(item.aliases || [])];
      if (noParen(name) !== name) alias.push(noParen(name));
      const known = exact(name) || alias.map(exact).find(Boolean);
      if (known && !(known.type === 'player' && type === 'team')) { if (!known.urls.includes(url)) known.urls.push(url); return; }
      index({ name, names: [name, ...alias], urls: [url], type });
    });
  }

  function reset() {
    entries = []; byKey = new Map(); byCore = new Map();
    ROSTER.forEach(r => index({ name: r.name, names: [r.name, ...(r.aliases || [])], urls: [toUrl(r.logo)], type: r.type || 'team' }));
  }
  reset();

  async function load(file) {
    for (const u of new Set([file, '/' + String(file).replace(/^\//, '')])) {
      try {
        const res = await fetch(u, { cache: 'no-cache' });
        if (!res.ok) continue;
        const data = JSON.parse((await res.text()).replace(/^\uFEFF/, ''));
        if (Array.isArray(data)) return data;
      } catch { /* on essaie l'URL suivante */ }
    }
    console.warn(`[Logos] ${file} introuvable ou illisible (page ouverte en file:// ?). Seul le ROSTER est utilisé.`);
    return [];
  }

  const ready = Promise.race([
    Promise.all([load(APP.LOGOS.CLUBS), load(APP.LOGOS.PLAYERS)])
      .then(([clubs, players]) => { ingest(clubs, 'team'); ingest(players, 'player'); }),
    new Promise(r => setTimeout(r, APP.LOGOS.TIMEOUT)),
  ]).catch(err => console.error('[Logos]', err));

  const urls = name => find(name)?.urls ?? [];
  const url  = name => urls(name)[0] ?? null;
  const same = (a, b) => { const x = exact(a); return x ? x === exact(b) : key(a) === key(b) && key(a) !== ''; };
  const canonical = name => find(name)?.name ?? String(name ?? '').trim();
  const names = () => entries.map(e => e.name).sort((a, b) => a.localeCompare(b));
  const initials = name => {
    const t = String(name ?? '').trim().split(/[\s._-]+/).filter(Boolean);
    return esc((t.length > 1 ? t.map(w => w[0]).join('') : (t[0] || '?')).slice(0, 3).toUpperCase());
  };
  const placeholder = (name, cls) => `<i class="logo logo-ph ${esc(cls)}" title="${esc(name)}" aria-hidden="true">${initials(name)}</i>`;

  /** <img> du logo (avec secours automatique) ou pastille d'initiales ; '' pour TBD / vide. */
  const missing = new Set();   // noms affichés sans logo (pour les repérer dans la console)
  function html(name, cls = '') {
    if (isEmpty(name)) return '';
    const list = urls(name);
    if (!list.length) { missing.add(String(name).trim()); return placeholder(name, cls); }
    return `<img class="logo ${esc(cls)}" src="${esc(list[0])}" data-logo="${esc(name)}" data-fb="${esc(list.slice(1).join('|'))}" alt="" loading="lazy">`;
  }

  /** Secours global des images : logo suivant → initiales ; autres images → Default.png (une fois). */
  document.addEventListener('error', e => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.dataset.logo !== undefined) {
      const rest = (img.dataset.fb || '').split('|').filter(Boolean);
      if (rest.length) { img.dataset.fb = rest.slice(1).join('|'); img.src = rest[0]; }
      else img.replaceWith(Object.assign(document.createElement('i'), {
        className: `logo logo-ph ${img.className.replace(/\blogo\b/, '').trim()}`,
        title: img.dataset.logo, textContent: initials(img.dataset.logo),
      }));
    } else if (!img.dataset.fallback) {
      img.dataset.fallback = 'true';
      img.src = '/teams/Default.png';
    }
  }, true);

  return { ready, find, url, urls, html, same, canonical, names, initials, missing };
})();


/* --------------------------------------------------------------------------
   CALENDRIER — événements RLCS suivis
   Les événements sont désormais alimentés dynamiquement par les fichiers
   présents dans le dossier events/ (2025.js, 2026.js, 2027.js).
   -------------------------------------------------------------------------- */

/** @typedef {{ src: string, caption: string, flag?: string }} Shot */
/** @typedef {{ id: string, title: string, shots: Shot[] }} Stage */
/** @typedef {{ hit: number, of: number }} Tally */
/** @typedef {{ mine: string, actual: string|null }} Pick */

/**
 * @typedef {{
 *   id: string, name: string, season: number,
 *   kind: 'major'|'worlds'|'qualifier'|'lan'|'other'|'online',
 *   state: 'done'|'live'|'soon'|'online',
 *   banner: string, dates: string,
 *   canon?: boolean,
 *   tally?: Tally|null,
 *   pick: Pick,
 *   stages: Stage[],
 * }} EventEntry
 */

/** @type {EventEntry[]} */
const EVENTS = window.EVENTS || [];