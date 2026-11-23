const assert = require('assert'); const E = require('../engine.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const T = Date.parse('2026-10-24T12:00:00Z');
const ev = () => ({ id: 'x', custom: true, matches: [
  { id: 's1', stage: 'Demi-finales', a: 'A', b: 'B', actual: 'a' },
  { id: 's2', stage: 'Demi-finales', a: 'C', b: 'D', actual: 'b' },
  { id: 'f',  stage: 'Finale', a: 'TBD', b: 'TBD', actual: 'b' } ] });
const P = { s1: { side: 'a', team: 'A' }, s2: { side: 'b', team: 'D' }, f: { side: 'b', team: 'D' } };

t('score : 3/3 et pas de double comptage', () => { const g = E.grade(ev(), P); assert.deepEqual([g.hit, g.of], [3, 3]); assert.equal(E.grade(ev(), P).hit, 3); });
t('finale résolue depuis les demis (pas TBD)', () => { const r = E.resolve(ev(), P, 'real').get('f'); assert.deepEqual([r.a, r.b, r.winner], ['A', 'D', 'D']); });
t('pronostic obsolète si l\'amont change', () => { const g = E.grade(ev(), { ...P, s2: { side: 'a', team: 'C' } }); assert.equal(g.rows[2].verdict, 'miss'); assert.equal(g.rows[1].verdict, 'miss'); });
t('obsolète non résolu → « stale », non compté', () => { const e = ev(); e.matches.forEach(m => delete m.actual); const g = E.grade(e, { ...P, s2: { side: 'a', team: 'C' } }); assert.equal(g.rows[2].verdict, 'stale'); assert.equal(g.of, 0); });
t('verrouillage : actual, startsAt, annulé', () => {
  assert.equal(E.status({ actual: 'a' }), 'done');
  assert.equal(E.status({ startsAt: '2020-01-01T00:00:00Z' }, T), 'locked');
  assert.equal(E.status({ startsAt: '2999-01-01T00:00:00Z' }, T), 'open');
  assert.equal(E.status({ status: 'postponed' }), 'postponed'); });
t('match annulé : void, hors score', () => { const e = { id: 'y', matches: [{ id: 'm', a: 'A', b: 'B', status: 'cancelled' }] }; const g = E.grade(e, { m: { side: 'a', team: 'A' } }); assert.equal(g.rows[0].verdict, 'void'); assert.equal(g.of, 0); });
t('placeholders non pronostiquables', () => { assert.ok(E.isPlaceholder('TBD') && E.isPlaceholder('7th') && !E.isPlaceholder('Mawkzy')); });
t('migration : picks hérités → par équipe, y compris la finale', () => {
  const e = ev(); e.matches[0].pick = 'a'; e.matches[1].pick = 'b'; e.matches[2].pick = 'a';
  const p = E.seedPicks(e); assert.equal(p.f.team, 'A'); assert.equal(p.s2.team, 'D'); assert.deepEqual(E.seedPicks(e, p), p); });
t('validation : résultat sur équipe TBD, id en double, cycle', () => {
  const e = { id: 'z', matches: [{ id: 'm', a: 'TBD', b: 'B', actual: 'a' }, { id: 'm', a: 'C', b: 'D' }] };
  assert.equal(E.validate(e).length, 2);
  const c = { id: 'c', matches: [{ id: 'p', from: ['q', 'q'] }, { id: 'q', from: ['p', 'p'] }] };
  assert.throws(() => E.resolve(c, {}, 'pred'), /Cycle/); });
t('derive : tally et état calculés', () => { const e = ev(); E.derive(e, P); assert.deepEqual(e.tally, { hit: 3, of: 3 }); assert.equal(e.state, 'done'); });
t('live : un match marqué live n\'est pas pronostiquable', () => { assert.equal(E.status({ status: 'live', startsAt: '2999-01-01T00:00:00Z' }, T), 'live'); });
t('lien de bracket explicite (from) et pronostic en attente', () => {
  const e = { id: 'q', matches: [{ id: 'a1', a: 'A', b: 'B' }, { id: 'a2', a: 'C', b: 'D' }, { id: 'z', from: ['a1', 'a2'] }] };
  const p = { a1: { side: 'a', team: 'A' }, a2: { side: 'b', team: 'D' }, z: { side: 'b', team: 'D' } };
  const r = E.resolve(e, p, 'pred').get('z'); assert.deepEqual([r.a, r.b, r.winner], ['A', 'D', 'D']);
  const g = E.grade(e, p, T); assert.deepEqual([g.pending, g.hit, g.of], [3, 0, 0]); });
t('unpicked : seuls les matchs ouverts sans prono sont comptés', () => {
  const e = { id: 'u', matches: [{ id: 'm1', a: 'A', b: 'B' }, { id: 'm2', a: 'C', b: 'D', actual: 'a' }] };
  assert.equal(E.grade(e, {}, T).unpicked, 1); });
t('résultat saisi sur une équipe placeholder : jamais de vainqueur inventé', () => {
  const e = { id: 'p', matches: [{ id: 'm', a: '7th', b: 'B', actual: 'a' }] };
  assert.equal(E.resolve(e, {}, 'real').get('m').winner, null); });
console.log(`\n${n} tests passés`);