'use strict';

window.EVENTS = window.EVENTS || [];

window.EVENTS.push(
  {
    id: 'boston', name: 'Boston', season: 2026, kind: 'major', state: 'done',
    banner: '/img/ppboston.png', dates: '19–22 février 2026',
    tally: { hit: 26, of: 33 },
    pick: { mine: 'Team Vitality', actual: 'Gentle Mates' },
    stages: [
      {
        id: 'groups', title: 'Groups',
        shots: [
          { src: '/img/Boston-group.png', caption: 'Mes Prédictions Groups — Boston 2026' },
          { src: '/img/Boston-group-results.png', caption: 'Résultats Groups — Boston 2026' },
        ],
      },
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/Boston-playoff-results.png', caption: 'Résultats Playoffs — Boston 2026' },
        ],
      },
      {
        id: 'ALL', title: 'ALL',
        shots: [
          { src: '/img/Boston-ALL.png', caption: 'Résultats ALL — Boston 2026' },
        ],
      },
    ],
  },
  {
    id: 'paris', name: 'Paris', season: 2026, kind: 'major', state: 'done',
    banner: '/img/parispp.png', dates: '20–24 mai 2026',
    tally: { hit: 27, of: 37 },
    pick: { mine: 'Karmine Corp', actual: 'Karmine Corp' },
    stages: [
      {
        id: 'groups', title: 'Group Stage',
        shots: [
          { src: '/img/Paris-Group.png', caption: 'Mes Prédictions Groups — Paris 2026' },
          { src: '/img/Paris-Group-Results.png', caption: 'Résultats Groups — Paris 2026' },
        ],
      },
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/PARIS-Playoff.png', caption: 'Mes Prédictions Playoffs — Paris 2026', flag: 'Prédiction avant le commencement des Playoffs' },
          { src: '/img/PARIS-Playoff-results.png', caption: 'Résultat Playoffs — Paris 2026' },
        ],
      },
      {
        id: 'ALL', title: 'ALL',
        shots: [
          { src: '/img/Paris-ALL.png', caption: 'ALL — Paris 2026' },
        ],
      },
    ],
  },
  {
    id: '2V2 EU', name: '2v2 EU', season: 2026, kind: 'qualifier', state: 'done',
    banner: '/img/worlds2025.png', dates: '05–07 juin 2026',
    tally: { hit: 17, of: 29 },
    pick: { mine: 'NMJF', actual: 'NMJF' },
    stages: [
      {
        id: 'groups', title: 'Group Stage',
        shots: [
          { src: '/img/2V2-group-stage-predi.png', caption: 'Mes Prédictions Group Stage — 2v2 EU 2026', flag: 'Prédiction avant le commencement des Groups Stage' },
          { src: '/img/2V2-group-stage-results.png', caption: 'Résults Group Stage — 2v2 EU 2026' },
        ],
      },
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/2V2-playoff-predi.png', caption: 'Mes prédictions Playoffs - 2v2 EU 2026' },
          { src: '/img/2V2-playoff-results.png', caption: 'Résultats Playoffs - 2v2 EU 2026' },
        ],
      },
      {
        id: 'ALL', title: 'ALL',
        shots: [
          { src: '/img/ALL-predi-2V2-EU.png', caption: 'ALL - 2v2 EU' },
        ],
      },
    ],
  },
  {
    id: '1V1 EU', name: '1V1 EU', season: 2026, kind: 'qualifier', state: 'done',
    banner: '/img/worlds2025.png', dates: '19–21 juin 2026',
    tally: { hit: 6, of: 9 },
    pick: { mine: 'Mawk', actual: 'Nass' },
    stages: [
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/1V1-playoff-predi.png', caption: 'Mes prédictions Playoffs - 1v1 EU 2026', flag: 'Prédiction avant le commencement des Playoffs' },
          { src: '/img/1V1-playoff-results.png', caption: 'Résultats Playoffs - 1v1 EU 2026' },
        ],
      },
      {
        id: 'ALL', title: 'ALL',
        shots: [
          { src: '/img/1V1-playoff-results.png', caption: 'Résultats Playoffs - 1v1 EU 2026' },
        ],
      },
    ],
  },
  {
    id: 'LCQ-2026', name: 'LCQ 2026', season: 2026, kind: 'qualifier', state: 'done',
    banner: '/img/RLCSpp.png', dates: '3–25 juillet 2026',
    tally: { hit: 7, of: 9 },
    pick: { mine: 'Volaire', actual: 'Mate y Tapa' },
    stages: [
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/LCQ-2026-Result.png', caption: 'Mes prédictions Playoffs & Resultats - LCQ EU 2026' },
        ],
      },
    ],
  },
  {
    id: 'ewc-2026', name: 'Esports World Cup 2026', season: 2026, kind: 'other', state: 'done',
    canon: false,
    banner: '/img/ewcpp.png', dates: '12–16 août 2026',
    tally: { hit: 18, of: 28 },
    pick: { mine: 'Karmine Corp', actual: 'Falcons' },
    stages: [
      {
        id: 'groups', title: 'Group Stage',
        shots: [
          { src: '/img/EWC-group-stage.png', caption: 'Group Stage 2026' },
        ],
      },
      {
        id: 'playoffs', title: 'Playoffs',
        shots: [
          { src: '/img/EWC-playoff-predi.png', caption: 'Prédictions Playoffs', flag: 'Mes prédictions avant le début des playoffs !' },
          { src: '/img/EWC-playoff-results-2026.png', caption: 'Résultats Playoffs' },
        ],
      },
      {
        id: 'ALL', title: 'ALL',
        shots: [
          { src: '/img/EWC-ALL.png', caption: 'ALL - EWC 2026' },
        ],
      },
    ],
  },
  {
    id: 'worlds-2026', name: 'RLCS 2026 World Championship', season: 2026, kind: 'worlds', state: 'done',
    banner: '/img/Worlds2026.png', dates: '15–20 septembre 2026',
    tally: { hit: 36, of: 53 },
    pick: { mine: 'Karmine Corp', actual: 'Falcons' },
    stages: [
      {
        id: '3v3-play-in', title: '3v3 — Play-In',
        shots: [
          { src: '/img/Worlds-Playin-predi.png', caption: 'Mes prédictions Play-In — 3v3 Worlds 2026', flag: 'Prédiction avant le commencement du Play-In' },
          { src: '/img/Worlds-Playin-results.png', caption: 'Résultats Play-In — 3v3 Worlds 2026', flag: 'Résultats Play-In' },
        ],
      },
      {
        id: '3v3-groups', title: '3v3 — Group Stage',
        shots: [
          { src: '/img/Worlds-group-predi.png', caption: 'Mes prédictions Group Stage — 3v3 Worlds 2026', flag: 'Prédiction avant le commencement du Group Stage' },
          { src: '/img/Worlds-group-results.png', caption: 'Résultats Group Stage — 3v3 Worlds 2026', flag: 'Résultats Group Stage' },
        ],
      },
      {
        id: '3v3-playoffs', title: '3v3 — Playoffs',
        shots: [
          { src: '/img/Worlds-PO-predi.png', caption: 'Mes prédictions Play-Offs — 3v3 Worlds 2026', flag: 'Prédiction avant le commencement du Play-Offs' },
          { src: '/img/Worlds-PO-results.png', caption: 'Résultats Play-Offs — 3v3 Worlds 2026', flag: 'Résultats Play-Offs' },
        ],
      },
      {
        id: '2v2', title: '2v2 — World Championship',
        shots: [
          { src: '/img/Worlds-playoff-2v2-predi.png', caption: 'Mes prédictions Playoffs — 2V2 Worlds 2026', flag: 'Prédiction avant le commencement du 2V2' },
          { src: '/img/Worlds-playoff-2v2-results.png', caption: 'Résultats Playoffs — 2V2 Worlds 2026', flag: 'Résultats 2V2' },
        ],
      },
      {
        id: '1v1', title: '1v1 — World Championship',
        shots: [
          { src: '/img/Worlds-playoff-1v1-predi.png', caption: 'Mes prédictions Playoffs — 1V1 Worlds 2026', flag: 'Prédiction avant le commencement du 1V1' },
          { src: '/img/Worlds-playoff-1v1-results.png', caption: 'Résultats Playoffs — 1V1 Worlds 2026', flag: 'Résultats 1v1' },
        ],
      },
      { id: 'ALL', title: 'ALL', shots: [] },
    ],
  },
  {
    id: 'rocket-baguette-solo-2026',
    name: 'Rocket Baguette — Predator Solo Cup',
    season: 2026,
    kind: 'lan',
    state: 'done',
    canon: true,
    banner: '/img/Predator_Solo_Cup_2025.png',
    dates: '22 octobre 2026',
    source: 'https://liquipedia.net/rocketleague/Rocket_Baguette/Predator_Solo_Cup/2026#Results',
    tally: { hit: 3, of: 3 },
    pick: { mine: 'Mawkzy', actual: 'Mawkzy' },
    stages: [],
    custom: true,
    matches: [
      {
        id: 'm101',
        stage: 'Demi-finales',
        a: 'Mawkzy',
        b: 'GiuK',
        pick: 'a',
        actual: 'a',
        pickedAt: 1761264000000
      },
      {
        id: 'm102',
        stage: 'Demi-finales',
        a: 'rust ez95',
        b: 'Mozzarella',
        pick: 'b',
        actual: 'b',
        pickedAt: 1761264000000
      },
      {
        id: 'm103',
        stage: 'Finale',
        a: 'TBD',
        b: 'TBD',
        pick: 'a',
        actual: 'a',
        pickedAt: 1761265000000
      }
    ]
  },
  {
    id: 'coupe-de-france-slash-2026',
    name: 'Coupe de France Slash',
    season: 2026,
    kind: 'online',
    state: 'done',
    canon: true,
    banner: '/img/cdf.png',
    dates: '2 – 12 novembre 2026',
    source: 'https://twitch.tv/rocketbaguette',
    tally: { hit: 21, of: 33 },
    pick: { mine: 'Gentle Mates', actual: null },
    stages: [],
    custom: true,
    matches: [
      /* --- DAY 1 (02 NOV) --- */
      { id: 'cdf-d1-m1', stage: 'Day 1 (02 Nov)', a: 'Gentle Mates', b: 'Karmine Corp', pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d1-m2', stage: 'Day 1 (02 Nov)', a: 'Team Vitality', b: 'Ikkaku',      pick: 'a', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d1-m3', stage: 'Day 1 (02 Nov)', a: 'Karmine Corp',  b: 'Geekay',       pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d1-m4', stage: 'Day 1 (02 Nov)', a: 'Gentle Mates', b: 'Team Vitality', pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d1-m5', stage: 'Day 1 (02 Nov)', a: 'Geekay',        b: 'DUMORNAY GOAT', pick: 'a', actual: 'b', format: 'Bo5' },

      /* --- DAY 2 --- */
      { id: 'cdf-d2-m1', stage: 'Day 2', a: 'Karmine Corp',  b: 'Team Vitality', pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d2-m2', stage: 'Day 2', a: 'Gentle Mates',  b: 'Ikkaku',        pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d2-m3', stage: 'Day 2', a: 'Karmine Corp',  b: 'DUMORNAY GOAT', pick: 'a', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d2-m4', stage: 'Day 2', a: 'Gentle Mates',  b: 'Geekay',        pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d2-m5', stage: 'Day 2', a: 'Ikkaku',        b: 'DUMORNAY GOAT', pick: 'a', actual: 'a', format: 'Bo5' },

      /* --- DAY 3 --- */
      { id: 'cdf-d3-m1', stage: 'Day 3', a: 'Geekay',        b: 'Ikkaku',        pick: 'a', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d3-m2', stage: 'Day 3', a: 'Gentle Mates',  b: 'DUMORNAY GOAT', pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d3-m3', stage: 'Day 3', a: 'Team Vitality', b: 'Geekay',        pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d3-m4', stage: 'Day 3', a: 'Karmine Corp',  b: 'Ikkaku',        pick: 'a', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d3-m5', stage: 'Day 3', a: 'Team Vitality', b: 'DUMORNAY GOAT', pick: 'a', actual: 'a', format: 'Bo5' },

      /* --- DAY 4 --- */
      { id: 'cdf-d4-m1', stage: 'Day 4', a: 'DUMORNAY GOAT', b: 'Geekay',        pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d4-m2', stage: 'Day 4', a: 'Team Vitality', b: 'Gentle Mates',  pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d4-m3', stage: 'Day 4', a: 'Geekay',        b: 'Karmine Corp',  pick: 'a', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d4-m4', stage: 'Day 4', a: 'Ikkaku',        b: 'Team Vitality', pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d4-m5', stage: 'Day 4', a: 'Karmine Corp',  b: 'Gentle Mates',  pick: 'b', actual: 'b', format: 'Bo5' },

      /* --- DAY 5 --- */
      { id: 'cdf-d5-m1', stage: 'Day 5', a: 'DUMORNAY GOAT', b: 'Ikkaku',        pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d5-m2', stage: 'Day 5', a: 'Geekay',        b: 'Gentle Mates',  pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d5-m3', stage: 'Day 5', a: 'DUMORNAY GOAT', b: 'Karmine Corp',  pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d5-m4', stage: 'Day 5', a: 'Ikkaku',        b: 'Gentle Mates',  pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d5-m5', stage: 'Day 5', a: 'Team Vitality', b: 'Karmine Corp',  pick: 'a', actual: 'a', format: 'Bo5' },

      /* --- DAY 6 --- */
      { id: 'cdf-d6-m1', stage: 'Day 6', a: 'DUMORNAY GOAT', b: 'Team Vitality', pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d6-m2', stage: 'Day 6', a: 'Ikkaku',        b: 'Karmine Corp',  pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d6-m3', stage: 'Day 6', a: 'Geekay',        b: 'Team Vitality', pick: 'b', actual: 'a', format: 'Bo5' },
      { id: 'cdf-d6-m4', stage: 'Day 6', a: 'DUMORNAY GOAT', b: 'Gentle Mates',  pick: 'b', actual: 'b', format: 'Bo5' },
      { id: 'cdf-d6-m5', stage: 'Day 6', a: 'Ikkaku',        b: 'Geekay',        pick: 'b', actual: 'a', format: 'Bo5' },

      /* --- PLAYOFFS --- */
      { id: 'cdf-po-sf1', stage: 'Demi-finales', a: 'Gentle Mates', b: 'Geekay', pick: 'a', actual: 'a', format: 'Bo7' },
      { id: 'cdf-po-sf2', stage: 'Demi-finales', a: 'Ikkaku', b: 'Team Vitality', pick: 'b', actual: 'b', format: 'Bo7' },
      { id: 'cdf-po-final', stage: 'Finale', a: 'Gentle Mates', b: 'Team Vitality', pick: 'a', actual: 'a', format: 'Bo7' }
    ]
  },
  {
    id: "knockout-series-2026",
    name: "KNOCKOUT SERIES",
    season: 2026,
    kind: "online",
    state: "live",
    canon: true,
    banner: "/img/kS.png",
    dates: "20 octobre – 14 novembre 2026",
    source: "https://twitch.tv/fuury_off",
    tally: { hit: 17, of: 23 },
    pick: { mine: null, actual: null },
    stages: [],
    custom: true,
    matches: [
      /* --- SOIRÉE #1 (20 OCT) --- */
      { id: "ks-n1-m1", stage: "Night #1 (20 Oct)", a: "osaft", b: "prozy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n1-m2", stage: "Night #1 (20 Oct)", a: "dralii", b: "Atow", pick: "b", actual: "a", format: "Bo5" },
      { id: "ks-n1-m3", stage: "Night #1 (20 Oct)", "a": "zen", b: "Mawkzy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n1-main", stage: "Night #1 (20 Oct)", a: "nass", b: "Nwpo", pick: "a", actual: "a", format: "Bo7" },

      /* --- SOIRÉE #2 (24 OCT) --- */
      { id: "ks-n2-m1", stage: "Night #2 (24 Oct)", a: "Atow", b: "prozy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n2-m2", stage: "Night #2 (24 Oct)", a: "Mawkzy", b: "osaft", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n2-m3", stage: "Night #2 (24 Oct)", a: "Nwpo", b: "dralii", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n2-main", stage: "Night #2 (24 Oct)", a: "nass", b: "zen", pick: "b", actual: "a", format: "Bo7" },

      /* --- SOIRÉE #3 (27 OCT) --- */
      { id: "ks-n3-m1", stage: "Night #3 (27 Oct)", a: "osaft", b: "prozy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n3-m2", stage: "Night #3 (27 Oct)", a: "dralii", b: "Atow", pick: "b", actual: "a", format: "Bo5" },
      { id: "ks-n3-m3", stage: "Night #3 (27 Oct)", a: "zen", b: "Mawkzy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n3-main", stage: "Night #3 (27 Oct)", a: "nass", b: "Nwpo", pick: "a", actual: "a", format: "Bo7" },

      /* --- SOIRÉE #4 (31 OCT) --- */
      { id: "ks-n4-m1", stage: "Night #4 (31 Oct)", a: "Atow", b: "prozy", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n4-m2", stage: "Night #4 (31 Oct)", a: "Mawkzy", b: "osaft", pick: "a", actual: "b", format: "Bo5" },
      { id: "ks-n4-m3", stage: "Night #4 (31 Oct)", a: "Nwpo", b: "dralii", pick: "a", actual: "a", format: "Bo5" },
      { id: "ks-n4-main", stage: "Night #4 (31 Oct)", a: "nass", b: "zen", pick: "b", actual: "a", format: "Bo7" },

      /* --- PLAYOFFS NIGHT #8 (14 NOV) --- */
      /* QUARTS DE FINALE */
      { id: "ks-po-qf1", stage: "Quarts de finale", a: "nass", b: "prozy", pick: 'a', actual: "a", format: "Bo5" },
      { id: "ks-po-qf2", stage: "Quarts de finale", a: "osaft", b: "dralii", pick: 'b', actual: "a", format: "Bo5" },
      { id: "ks-po-qf3", stage: "Quarts de finale", a: "zen", b: "Atow", pick: 'a', actual: "a", format: "Bo5" },
      { id: "ks-po-qf4", stage: "Quarts de finale", a: "Nwpo", b: "Mawkzy", pick: 'b', actual: "b", format: "Bo5" },

      /* DEMI-FINALES & FINALE */
      { id: "ks-po-sf1", stage: "Demi-finales", a: "nass", b: "osaft", pick: 'a', actual: 'a', format: "Bo7" },
      { id: "ks-po-sf2", stage: "Demi-finales", a: "zen", b: "Mawkzy", pick: 'a', actual: 'a', format: "Bo7" },
      { id: "ks-po-final", stage: "Finale", a: "Nass", b: "zen", pick: 'a', actual: 'a', format: "Bo7" }
    ]
  }
);