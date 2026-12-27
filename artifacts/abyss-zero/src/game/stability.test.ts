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
  unlocked,
  activate,
  previewChoice,
  type Run,
} from './engine';
import { reserveCards } from '../data/reserve';
import { persist, load, restart, fresh, migrate } from './save';

const numbered = CARDS.filter(
  (c) => c.id !== 'c1_01_log' && !c.id.startsWith('riddle_') && c.id !== 'sara_abyssal_blood' && !c.id.startsWith('find_'),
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
// Tool discoveries: none up to day 25, then 5%, one point less per tool obtained, never under 2%.
const finds = (run: Run) => {
  let n = 0;
  for (let i = 0; i < 100; i++) {
    const card = getCard(pickCard(run, [], () => (i + 0.5) / 100));
    if (card.left.item || card.right.item) n++;
  }
  return n;
};
for (const day of [1, 21, 25]) assert.equal(finds({ ...start, day }), 0);
for (const day of [26, 80, 120]) assert.equal(finds({ ...start, day }), 5);
for (const [count, chance] of [
  [1, 4],
  [2, 3],
  [3, 2],
  [9, 2],
])
  assert.equal(finds({ ...start, day: 30, finds: count }), chance);
// The Grimoire opens on pickup, stays open, and ends with the run.
const opened = applyChoice({ ...start, cardId: 'find_book_1' }, 'right');
assert(opened.book && opened.reading && opened.finds === 1);
assert(applyChoice(opened, 'left').reading);
assert.equal(createRun([], [], opened).book, false);
// Spending a tool does not raise the chance, and it cannot be found again until the next run.
const spent = resolve({ ...start, vial: 'ready', finds: 1, stats: { ...start.stats, order: 100 } });
assert.equal(spent.finds, 1);
assert.equal(applyChoice({ ...spent, cardId: 'find_vial_1' }, 'right').vial, 'used');
assert.equal(createRun([], [], spent).vial, 'absent');
// Unused tools survive a death they could not prevent.
const died = resolve({ ...start, ring: 'ready', pact: 'ready', stats: { ...start.stats, order: 100 } });
assert(died.ending);
const next = createRun([], [], died);
assert.deepEqual([next.ring, next.pact, next.finds], ['ready', 'ready', 2]);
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
// Every item against every collapse: one item at most, and a rescue never leaves an ending behind.
const states = {
  ring: ['absent', 'ready', 'consumed'],
  pact: ['absent', 'ready', 'ACTIVE', 'USED'],
  vial: ['absent', 'ready', 'used'],
} as const;
const levels = [0, 50, 100];
for (const ringState of states.ring)
  for (const pactState of states.pact)
    for (const vialState of states.vial)
      for (const fall of [false, true])
        for (let n = 0; n < 81; n++) {
          const stats = Object.fromEntries(
            STAT_KEYS.map((k, i) => [k, levels[Math.floor(n / 3 ** i) % 3]]),
          ) as Run['stats'];
          const before: Run = { ...start, stats, ring: ringState, pact: pactState, vial: vialState };
          const after = resolve(before, fall);
          const collapsed = STAT_KEYS.filter((k) => stats[k] !== 50);
          const expected =
            !fall && !collapsed.length
              ? undefined
              : ringState === 'ready' && (fall || stats.oxygen === 0)
                ? 'ring'
                : !fall && pactState === 'ACTIVE' && collapsed.includes('order')
                  ? 'pact'
                  : !fall && vialState === 'ready'
                    ? 'vial'
                    : null;
          const spent = [
            after.ring !== ringState && 'ring',
            after.pact !== pactState && 'pact',
            after.vial !== vialState && 'vial',
          ].filter(Boolean);
          if (expected) {
            assert.equal(after.ending, null);
            assert.equal(after.notice, expected);
            assert.deepEqual(spent, [expected]);
            assert.deepEqual(after.stats, start.stats);
          } else {
            assert.deepEqual(spent, []);
            assert.equal(after.ending !== null, expected === null);
          }
        }
// Activation never ends a run.
for (const sanity of [1, 25]) {
  const weak: Run = { ...start, pact: 'ready', stats: { ...start.stats, sanity } };
  assert.equal(activate(weak), weak);
  const saved = activate({ ...weak, vial: 'ready' });
  assert.equal(saved.ending, null);
  assert.equal(saved.vial, 'used');
  assert.equal(saved.pact, 'ACTIVE');
}
assert.equal(activate({ ...start, pact: 'ready', stats: { ...start.stats, sanity: 26 } }).stats.sanity, 1);
// Grimoire arrows point the way each bar really moves, and reading changes nothing.
for (const card of CARDS)
  for (const side of ['left', 'right'] as const) {
    const run: Run = { ...start, cardId: card.id, book: true };
    const plain = applyChoice(run, side);
    const read = applyChoice({ ...run, reading: true }, side);
    assert.deepEqual(read.stats, plain.stats);
    const moved = STAT_KEYS.filter((k) => plain.stats[k] !== 50);
    const shown = previewChoice(card.id, side);
    assert.deepEqual(
      shown.map((p) => p.key),
      moved,
      card.id,
    );
    for (const p of shown) assert.equal(Math.sign(p.delta), Math.sign(plain.stats[p.key] - 50), card.id);
  }
for (const card of CARDS)
  for (const side of ['left', 'right'] as const)
    for (const n of [1, 99]) {
      const choice = applyChoice(
        { ...start, cardId: card.id, stats: { oxygen: n, order: n, sanity: n, resources: n } },
        side,
      );
      assert(Object.values(choice.stats).every((v) => v >= 0 && v <= 100));
    }
// Simulate survivors, including later runs with all one-time cards retired and no lucky draws.
assert.equal(new Set(reserveCards.map((c) => c.text.en)).size, reserveCards.length);
assert.equal(new Set(reserveCards.map((c) => c.text.ar)).size, reserveCards.length);
for (let i = 0; i < 30; i++) {
  const retired = i % 2 ? CARDS.filter((c) => c.isOneTimeStory).map((c) => c.id) : [];
  const playedInCurrentRun: string[] = [];
  for (let day = 1; day <= 200; day++) {
    const id = pickCard({ ...start, day, playedInCurrentRun }, retired, i === 1 ? () => 0.99 : Math.random);
    assert(id && !playedInCurrentRun.includes(id) && !retired.includes(id), `${id} day ${day}`);
    assert(unlocked(getCard(id), day));
    playedInCurrentRun.push(id);
  }
}
assert.equal(
  draw({ ...start, day: 240, playedInCurrentRun: [...CARDS, ...reserveCards].map((c) => c.id) }, []).ending,
  'silence',
);
assert.deepEqual(fresh().met, ['echo']);
const migrated = migrate({ ...fresh(), run: { ...start, day: 29, cardId: 's3_ring' } });
assert.notEqual(migrated.run?.cardId, 's3_ring');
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
  assert.equal(after.run?.book, false);
  assert.equal(after.run.vial, vial === 'ready' ? 'ready' : 'absent');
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
console.log('Balance, 824 choices, rescues, migration and 6000 no-repeat draws passed');
