import { records } from './testStorage';
import assert from 'node:assert/strict';
import { CARDS } from '../data/cards';
import { loadCards } from '../services/dataService';
import {
  createRun,
  STAT_KEYS,
  resolve,
  applyChoice,
  draw,
  pickCard,
  getCard,
  isDaily,
  activate,
  type Run,
} from './engine';
import { persist, load, restart, fresh } from './save';

const numbered = CARDS.filter(
  (c) => c.id !== 'c1_01_log' && !c.id.startsWith('riddle_') && c.id !== 'sara_abyssal_blood',
);
assert.equal(numbered.length, 200);
const distribution = [0, 0, 0, 0];
for (const card of numbered) {
  const tiers = [card.left, card.right].map(({ effects }) => {
    assert.deepEqual(Object.keys(effects).sort(), [...STAT_KEYS].sort(), card.id);
    assert(Object.values(effects).every(Number.isFinite));
    const size = Object.values(effects).filter(Boolean).length;
    return [0, 1, 1, 2, 3][size];
  });
  assert.equal(tiers[0], tiers[1], card.id);
  distribution[tiers[0]]++;
}
assert.deepEqual(distribution, [20, 140, 30, 10]);
assert.deepEqual(loadCards(), CARDS);
const start = createRun([]);
const vialId = 'sara_abyssal_blood';
for (const day of [20, 21]) {
  let offers = 0;
  for (let i = 0; i < 100; i++)
    if (pickCard({ ...start, day }, [], () => (i + 0.5) / 100) === vialId) offers++;
  assert.equal(offers, day === 20 ? 0 : 5);
}
assert.equal(applyChoice({ ...start, cardId: vialId }, 'right').vial, 'ready');
assert.equal(applyChoice({ ...start, cardId: vialId }, 'left').vial, 'absent');
const protectedRun: Run = { ...start, vial: 'ready' };
for (const k of STAT_KEYS)
  for (const n of [-500, 0, 100, 500]) {
    const stats = { ...start.stats, resources: 31, [k]: n };
    const rescued = resolve({ ...protectedRun, stats });
    assert.equal(rescued.ending, null);
    assert.equal(rescued.notice, 'vial');
    assert.equal(rescued.vial, 'used');
    assert.deepEqual(rescued.stats, { ...stats, [k]: 50 });
    const second = resolve({ ...rescued, stats, notice: undefined });
    assert(second.ending);
    assert.equal(second.stats[k], n <= 0 ? 0 : 100);
  }
const fall = resolve(protectedRun, true);
assert.equal(fall.ending, 'ocean');
assert.equal(fall.vial, 'ready');
const ring = resolve({ ...protectedRun, ring: 'ready', stats: { ...start.stats, oxygen: 0, order: 100 } });
assert.equal(ring.vial, 'ready');
assert.equal(ring.notice, 'ring');
const pact = resolve({ ...protectedRun, pact: 'ACTIVE', stats: { ...start.stats, order: 0 } });
assert.equal(pact.vial, 'ready');
assert.equal(pact.notice, 'pact');
const multi = resolve({
  ...protectedRun,
  pact: 'ACTIVE',
  stats: { order: 100, oxygen: 0, sanity: 80, resources: 0 },
});
assert.equal(multi.vial, 'used');
assert.equal(multi.pact, 'USED');
assert.deepEqual(multi.stats, { ...start.stats, sanity: 80 });
const activation = activate({ ...protectedRun, pact: 'ready', stats: { ...start.stats, sanity: 5 } });
assert.equal(activation.vial, 'used');
assert.equal(activation.stats.sanity, 50);
for (const card of CARDS)
  for (const side of ['left', 'right'] as const)
    for (const n of [1, 99]) {
      const choice = applyChoice(
        { ...start, cardId: card.id, stats: { oxygen: n, order: n, sanity: n, resources: n } },
        side,
      );
      assert(Object.values(choice.stats).every((v) => v >= 0 && v <= 100));
    }
// Simulate survival after every card has been exhausted, across multiple recycling cycles.
let long: Run = { ...start, day: 220, cardId: 's3_reactor', playedInCurrentRun: CARDS.map((c) => c.id) };
for (let i = 0; i < 1000; i++) {
  const next = draw(long, []);
  assert(!next.ending && isDaily(getCard(next.cardId)));
  assert(!next.playedInCurrentRun.includes(next.cardId));
  assert.notEqual(next.cardId, long.cardId);
  long = { ...next, day: long.day + 1, playedInCurrentRun: [...next.playedInCurrentRun, next.cardId] };
}
const key = 'abyss-zero-save-v2';
const old = JSON.stringify({
  ...fresh(),
  runNumber: 5,
  run: {
    ...start,
    day: 51,
    ring: 'ready',
    vial: undefined,
    pact: 'ACTIVE',
    book: true,
    flags: ['read_death_log'],
    ending: 'resources_low',
  },
  best: 70,
  met: ['sara', 'echo'],
  completed: ['s3_welcome'],
  deaths: 3,
  endings: ['stars', 'resources_low'],
});
records.set('abyss-zero-save-v1', old);
const save = load();
assert.equal(save.run?.vial, 'absent');
assert(persist(save));
assert.equal(JSON.parse(records.get(key)!).version, 'v2.0');
assert.equal(records.get('abyss-zero-save-v1'), old);
for (const vial of ['ready', 'used'] as const) {
  const prior = load();
  prior.run!.vial = vial;
  const reset = restart(prior);
  assert(persist(reset));
  const after = load();
  assert.equal(after.run?.day, 1);
  assert.deepEqual(after.run?.stats, start.stats);
  assert.deepEqual(after.run?.playedInCurrentRun, []);
  assert.equal(after.run?.pact, 'ACTIVE');
  assert.equal(after.run?.ring, 'ready');
  assert(after.run?.book);
  assert.equal(after.run.vial, vial);
  assert(after.legacyFlags.includes('read_death_log'));
  for (const k of ['best', 'deaths', 'met', 'endings', 'completed', 'legacyFlags'] as const)
    assert.deepEqual(after[k], save[k]);
}
for (const raw of ['{', 'null', '{"version":"v3.0","data":{}}', '{"version":"v2.0","data":{"met":4}}']) {
  records.set(key, raw);
  const recovered = load();
  assert(!persist(recovered));
  assert.equal(records.get(key), raw);
}
records.delete(key);
const stale = load();
records.set(key, 'newer tab');
assert(!persist(stale));
assert.equal(records.get(key), 'newer tab');
Object.defineProperty(globalThis, 'localStorage', {
  get() {
    throw Error('disabled');
  },
});
assert(!persist(load()));
console.log('Balance, 824 choices, rescues, migration and 1000 recycled draws passed');
