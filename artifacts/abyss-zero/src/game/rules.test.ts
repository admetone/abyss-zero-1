import assert from 'node:assert/strict';
import { loadCards, saveCard, exportCards } from '../services/dataService';
import { CHARACTERS } from '../data/characters';
import { storyIds } from '../data/endings';
import {
  getChapter,
  getCard,
  applyChoice,
  activate,
  createRun,
  pickCard,
  keptFlags,
  resolve,
  STAT_KEYS,
  type Run,
} from './engine';
const cards = loadCards();
assert.equal(cards.length, 201);
assert.equal(new Set(cards.map((x) => x.id)).size, cards.length);
assert.equal(new Set(cards.map((x) => x.character)).size, 15);
for (const c of cards) {
  assert(CHARACTERS[c.character]);
  for (const l of ['ar', 'en'] as const) assert(c.text[l] && c.left.label[l] && c.right.label[l]);
}
assert.deepEqual(
  [1, 25, 26, 50, 51, 80, 81].map((d) => getChapter(d).id),
  [1, 1, 2, 2, 3, 3, 4],
);
const start = createRun([]);
for (const k of STAT_KEYS)
  for (const n of [0, 100])
    assert.equal(resolve({ ...start, stats: { ...start.stats, [k]: n } }).ending, k + (n ? '_high' : '_low'));
const ring = applyChoice({ ...start, cardId: 's3_airlock', ring: 'ready' }, 'right');
assert.equal(ring.ring, 'consumed');
assert(!ring.ending);
assert.deepEqual(ring.stats, start.stats);
assert.equal(applyChoice({ ...start, cardId: 's3_airlock' }, 'right').ending, 'ocean');
assert.equal(resolve({ ...start, stats: { ...start.stats, oxygen: 0 }, ring: 'ready' }).ring, 'consumed');
assert.equal(createRun([], [], true).ring, 'consumed');
assert.equal(start.cardId, 's3_welcome');
assert.notEqual(createRun([], ['s3_welcome']).cardId, 's3_welcome');
const log = applyChoice(start, 'right');
assert.equal(log.cardId, 'c1_01_log');
assert.deepEqual(log.stats, start.stats);
assert.deepEqual(keptFlags(log.flags), ['awakened']);
assert.deepEqual(keptFlags(applyChoice(log, 'right').flags).sort(), ['awakened', 'read_death_log']);
assert.deepEqual(keptFlags(applyChoice(log, 'left').flags), ['awakened']);
assert.notEqual(applyChoice(start, 'left').cardId, 'c1_01_log');
for (let i = 0; i < 200; i++) assert.notEqual(pickCard({ ...start, day: 2 }, []), 'c1_01_log');
for (const id of ['s3_welcome', 's3_structure', 's4_signal', 's5_reckoning', 'c1_01_log'])
  for (const side of ['left', 'right'] as const)
    assert.deepEqual(applyChoice({ ...start, cardId: id }, side).stats, start.stats);
for (const side of ['left', 'right'] as const)
  assert.equal(applyChoice({ ...start, cardId: 's3_ring' }, side).ring, 'ready');
assert.equal(pickCard({ ...start, day: 25 }, []), 's3_structure');
assert.notEqual(pickCard({ ...start, day: 25 }, ['s3_structure']), 's3_structure');
assert.equal(applyChoice({ ...start, cardId: 's3_airlock' }, 'right').ending, 'ocean');
const saved = applyChoice({ ...start, cardId: 's3_airlock', ring: 'ready' }, 'right');
assert.equal(saved.ring, 'consumed');
assert.deepEqual(saved.stats, start.stats);
assert.equal(applyChoice({ ...start, cardId: 's3_pact' }, 'right').pact, 'ready');
assert.equal(applyChoice({ ...start, cardId: 's3_pact' }, 'left').pact, 'absent');
const unlocked = keptFlags(applyChoice({ ...start, cardId: 's3_structure' }, 'left').flags);
assert(unlocked.includes('chapter_2_unlocked'));
for (const side of ['left', 'right'] as const)
  assert(applyChoice({ ...start, cardId: 's4_grimoire' }, side).book);
assert.notEqual(
  pickCard({ ...start, day: 26, book: true }, [], () => 0),
  's4_grimoire',
);
assert.equal(pickCard({ ...start, day: 50 }, []), 's4_signal');
for (const side of ['left', 'right'] as const)
  assert(
    keptFlags(applyChoice({ ...start, cardId: 's4_signal' }, side).flags).includes('chapter_3_unlocked'),
  );
assert.equal(applyChoice({ ...start, cardId: 's5_bomb' }, 'right').ending, 'ocean');
assert.equal(applyChoice({ ...start, cardId: 's5_bomb', ring: 'ready' }, 'right').ring, 'consumed');
assert.equal(applyChoice({ ...start, cardId: 's5_lastpact', pact: 'USED' }, 'right').pact, 'ready');
assert.equal(pickCard({ ...start, day: 80 }, []), 's5_reckoning');
const active = activate({ ...start, pact: 'ready' });
assert.equal(active.stats.sanity, 25);
assert.equal(active.pact, 'ACTIVE');
for (const order of [0, 100]) {
  const used = resolve({ ...active, stats: { ...active.stats, order } });
  assert.equal(used.stats.order, 50);
  assert.equal(used.pact, 'USED');
  assert(!used.ending);
}
const critical = { ...start, stats: { ...start.stats, order: 20 } };
for (const roll of [0.39999, 0.4]) {
  const values = [roll, 0];
  const c = getCard(pickCard(critical, ['s3_welcome'], () => values.shift()!));
  assert.equal((c.left.effects.order ?? 0) > 0 || (c.right.effects.order ?? 0) > 0, roll < 0.4);
}
// Each of the six endings has exactly one card that triggers it.
const triggers = cards.flatMap((c) =>
  (['left', 'right'] as const).flatMap((side) => (c[side].ending ? [{ c, side, id: c[side].ending }] : [])),
);
assert.deepEqual(triggers.map((x) => x.id).sort(), [...storyIds].sort());
for (const { c, side, id } of triggers) {
  assert.equal(applyChoice({ ...start, day: 90, cardId: c.id }, side).ending, id);
  const ready = { ...start, day: 90, flags: c.requiredFlag ? [c.requiredFlag] : [] };
  const others = cards.filter((x) => x.id !== c.id).map((x) => x.id);
  assert.equal(pickCard(ready, others), c.id);
}
for (let i = 0; i < 50; i++) {
  let run = createRun([]);
  while (!run.ending && run.day <= 105) {
    assert(!run.playedInCurrentRun.includes(run.cardId));
    assert(getCard(run.cardId).chapter <= getChapter(run.day).id);
    run = applyChoice(run, Math.random() > 0.5 ? 'left' : 'right');
  }
}
let stored = '';
Object.defineProperty(globalThis, 'localStorage', {
  value: { setItem: (_: string, v: string) => (stored = v) },
});
saveCard({ ...cards[0], id: 'custom_test' });
assert(JSON.parse(stored).custom_test);
assert.equal(JSON.parse(exportCards()).length, cards.length + 1);
console.log(cards.length, 'cards: ok');
