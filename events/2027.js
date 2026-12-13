'use strict';

window.EVENTS = window.EVENTS || [];

window.EVENTS.push(
  {
    id: 'kick-off-eu-qualifier-2027',
    name: 'RLCS Club Championship 2027 - Kick-Off: Europe Qualifier',
    season: 2027,
    kind: 'qualifier',
    state: 'done',
    banner: '/img/RLCS_KICK-OFF-OPEN_2027.png',
    dates: '13–22 novembre 2026',
    tally: { hit: 7, of: 9 },
    pick: { mine: 'Geekay Esports', actual: 'Geekay Esports' },
    stages: [
      { id: 'playoffs', title: 'Playoffs', shots: [{ src: '/img/EuropeQualifier.png', caption: 'Résultats Playoffs -  Kick-Off: Europe Qualifier 2027' },] },
    ],
  },
  {
    id: 'kick-off-lan-2027',
    name: 'RLCS Club Championship 2027 - Kick-Off',
    season: 2027,
    kind: 'lan',
    state: 'done',
    banner: '/img/kick-off.png',
    tally: { hit: 28, of: 46 },
    dates: '09–13 décembre 2026',

    pick: {
      mine: 'Gentle Mates',
      actual: 'Gentle Mates'
    },

    result: {
      correct: 28,
      incorrect: 18,
      total: 46,
      percentage: 60.87
    },

    stages: [
      {
        id: 'playoffs',
        title: 'Playoffs',
        shots: [
          {
            src: '/img/Kick-off-lan-2027-UB.png',
            caption: 'Prédictions Playoffs Upper Bracket',
            flag: 'Mes prédictions avant le début des playoffs Upper Bracket !'
          },
          {
            src: '/img/Kick-off-lan-2027-LB.png',
            caption: 'Prédictions Playoffs Lower Bracket',
            flag: 'Mes prédictions avant le début des playoffs Lower Bracket !'
          },
          {
            src: '/img/Kick-off-lan-2027-Finale.png',
            caption: 'Prédictions Playoffs Finale',
            flag: 'Mes prédictions avant le début des playoffs Finale !'
          },
          {
            src: '/img/resultsKickOff2027.png',
            caption: 'Résultats définitifs - Main Event',
            flag: 'Bilan complet de mes prédictions face aux résultats réels du tournoi.'
          }
        ]
      },
      {
        id: 'ALL',
        title: 'Bilan global',
        shots: [
          {
            src: '/img/resultsKickOff2027.png',
            caption: 'Résultats définitifs - Main Event',
            flag: 'Bilan complet de mes prédictions face aux résultats réels du tournoi.'
          }
        ]
      }
    ]
  },
  {
    id: 'league-play-eu-2027',
    name: 'RLCS Club Championship 2027 - League Play: Europe',
    season: 2027,
    kind: 'qualifier',
    state: 'soon',
    banner: '/img/RLCSpp.png',
    dates: 'Dates à confirmer 2027',
    pick: { mine: 'TBD', actual: null },
    stages: [
      { id: 'round-robin', title: 'Round Robin', shots: [] },
      { id: 'ALL', title: 'ALL', shots: [] },
    ],
  },
  {
    id: 'club-points-2027',
    name: 'RLCS Club Championship 2027 - Club Points',
    season: 2027,
    kind: 'points',
    state: 'soon',
    banner: '/img/RLCSpp.png',
    dates: 'Dès le 13 décembre 2026 – fin à confirmer 2027',
    pick: { mine: 'TBD', actual: null },
    stages: [
      { id: 'ALL', title: 'ALL', shots: [] },
    ],
  },
  {
    id: 'club-finale-2027',
    name: 'RLCS Club Championship 2027 - Club Finale',
    season: 2027,
    kind: 'lan',
    state: 'soon',
    banner: '/img/RLCSpp.png',
    dates: 'Dates à confirmer 2027',
    pick: { mine: 'TBD', actual: null },
    stages: [
      { id: 'swiss', title: 'Swiss Stage', shots: [] },
      { id: 'playoffs', title: 'Playoffs', shots: [] },
      { id: 'ALL', title: 'ALL', shots: [] },
    ],
  }
);