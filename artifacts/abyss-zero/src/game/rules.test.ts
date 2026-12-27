import { records } from './testStorage';
import assert from 'node:assert/strict';
import { loadCards, saveCard, exportCards } from '../services/dataService';
import { CHARACTERS } from '../data/characters';
import { storyIds } from '../data/endings';
import {
  previewChoice,
  MYSTERY_TIERS,
  unlocked,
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
import { objectiveProgress, objectives } from '../data/objectives';
const cards = loadCards();
assert.equal(cards.length, 218);
assert.equal(new Set(cards.map((x) => x.id)).size, cards.length);
assert.equal(new Set(cards.map((x) => x.character)).size, 15);
for (const c of cards) {
  assert(CHARACTERS[c.character]);
  for (const l of ['ar', 'en'] as const) assert(c.text[l] && c.left.label[l] && c.right.label[l]);
}
assert.deepEqual(
  [1, 40, 41, 85, 86, 130, 131].map((d) => getChapter(d).id),
  [1, 1, 2, 2, 3, 3, 4],
);
const start = createRun([]);
const schedule = [
  [1, ['echo', 'lyra', 'marcus', 'sara', 'kael', 'mora']],
  [30, ['vance', 'thorne', 'mira']],
  [75, ['noah', 'aris', 'silas', 'elena']],
  [95, ['envoy', 'zero']],
] as const;
for (const [day, characters] of schedule)
  for (const character of characters) {
    const c = { ...cards[1], character };
    assert(!unlocked(c, day - 1));
    assert(unlocked(c, day));
  }
// Sweep all percentile slots, counting overlapping event/character memberships.
for (const day of [2, 21, 29, 30, 40, 41, 74, 75, 85, 86, 94, 95, 130, 131, 135, 180, 200]) {
  const picks = Array.from({ length: 100 }, (_, i) =>
    getCard(pickCard({ ...start, day }, [], () => (i + 0.5) / 100)),
  );
  for (const c of picks) assert(unlocked(c, day), `${c.id} on day ${day}`);
  assert.deepEqual(
    MYSTERY_TIERS.map((t) => picks.filter((c) => t.characters.includes(c.character)).length),
    [day >= 75 ? 7 : 0, day >= 95 ? 6 : 0],
  );
  // Tool discoveries have their own 5% roll, outside the story-event budget.
  const isFind = (c: (typeof picks)[number]) => !!(c.left.item || c.right.item);
  assert.equal(picks.filter(isFind).length, day > 25 ? 5 : 0);
  assert.equal(
    picks.filter((c) => !isFind(c) && (c.isOneTimeStory || c.id.startsWith('riddle_'))).length,
    day >= 30 ? 10 : 0,
  );
}
for (const [i, day] of [95, 75, 95, 131].entries()) {
  const id = `riddle_${i + 1}`;
  const others = cards.filter((c) => c.id !== id).map((c) => c.id);
  assert.equal(
    pickCard({ ...start, day }, others, () => 0),
    id,
  );
  assert.notEqual(
    pickCard({ ...start, day: day - 1 }, others, () => 0),
    id,
  );
  assert.equal(getCard(id).isOneTimeStory, false);
  assert.notEqual(
    pickCard({ ...start, day, playedInCurrentRun: [id] }, [], () => 0),
    id,
  );
  for (const side of ['left', 'right'] as const) {
    const correct = ['right', 'left', 'left', 'right'][i] === side;
    const result = applyChoice({ ...start, day, cardId: id }, side);
    assert.deepEqual(Object.values(result.stats), Array(4).fill(correct ? 60 : 40));
  }
}
const flags = objectives.slice(0, 6).map((x) => x[0]);
assert.deepEqual(objectiveProgress([], [], 0), Array(7).fill(false));
assert.deepEqual(objectiveProgress(keptFlags(flags), [], 1), Array(7).fill(true));
assert.deepEqual(objectiveProgress([], ['read_death_log'], 0), [
  true,
  false,
  false,
  false,
  false,
  false,
  false,
]);
assert.deepEqual(
  ['s3_welcome', 's3_sky', 's3_reactor', 's3_crack', 'riddle_1'].map(
    (id) => previewChoice(id, 'left').length,
  ),
  [0, 1, 2, 3, 4],
);
assert.deepEqual(
  previewChoice('s3_reactor', 'left').map((p) => p.big),
  [true, false],
);
for (const k of STAT_KEYS)
  for (const n of [0, 100])
    assert.equal(resolve({ ...start, stats: { ...start.stats, [k]: n } }).ending, k + (n ? '_high' : '_low'));
const ring = applyChoice({ ...start, cardId: 's3_airlock', ring: 'ready' }, 'right');
assert.equal(ring.ring, 'consumed');
assert(!ring.ending);
assert.deepEqual(ring.stats, applyChoice({ ...start, cardId: 's3_airlock' }, 'right').stats);
assert.equal(applyChoice({ ...start, cardId: 's3_airlock' }, 'right').ending, 'ocean');
assert.equal(resolve({ ...start, stats: { ...start.stats, oxygen: 0 }, ring: 'ready' }).ring, 'consumed');
assert.equal(createRun([], [], { ...start, ring: 'consumed' }).ring, 'absent');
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
assert.equal(
  pickCard({ ...start, day: 40 }, [], () => 0),
  's3_structure',
);
assert.notEqual(pickCard({ ...start, day: 40 }, ['s3_structure']), 's3_structure');
assert.equal(applyChoice({ ...start, cardId: 's3_airlock' }, 'right').ending, 'ocean');
const saved = applyChoice({ ...start, cardId: 's3_airlock', ring: 'ready' }, 'right');
assert.equal(saved.ring, 'consumed');
assert.deepEqual(saved.stats, applyChoice({ ...start, cardId: 's3_airlock' }, 'right').stats);
assert.equal(applyChoice({ ...start, cardId: 's3_pact' }, 'right').pact, 'ready');
assert.equal(applyChoice({ ...start, cardId: 's3_pact' }, 'left').pact, 'absent');
const chapterFlags = keptFlags(applyChoice({ ...start, cardId: 's3_structure' }, 'left').flags);
assert(chapterFlags.includes('chapter_2_unlocked'));
for (const side of ['left', 'right'] as const)
  assert(applyChoice({ ...start, cardId: 's4_grimoire' }, side).book);
assert.notEqual(
  pickCard({ ...start, day: 26, book: true }, [], () => 0),
  's4_grimoire',
);
assert.equal(
  pickCard({ ...start, day: 85 }, ['s3_structure'], () => 0.07),
  's4_signal',
);
for (const side of ['left', 'right'] as const)
  assert(
    keptFlags(applyChoice({ ...start, cardId: 's4_signal' }, side).flags).includes('chapter_3_unlocked'),
  );
assert.equal(applyChoice({ ...start, cardId: 's5_bomb' }, 'right').ending, 'ocean');
assert.equal(applyChoice({ ...start, cardId: 's5_bomb', ring: 'ready' }, 'right').ring, 'consumed');
assert.equal(applyChoice({ ...start, cardId: 's5_lastpact', pact: 'USED' }, 'right').pact, 'ready');
assert.equal(
  pickCard({ ...start, day: 130 }, ['s3_structure', 's4_signal'], () => 0.13),
  's5_reckoning',
);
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
  const values = [0.99, roll, 0]; // no special draw, then rescue roll and selection
  const c = getCard(pickCard(critical, ['s3_welcome'], () => values.shift()!));
  assert.equal((c.left.effects.order ?? 0) > 0 || (c.right.effects.order ?? 0) > 0, roll < 0.4);
}
// Each of the six endings has exactly one card that triggers it.
const triggers = cards.flatMap((c) =>
  (['left', 'right'] as const).flatMap((side) => (c[side].ending ? [{ c, side, id: c[side].ending }] : [])),
);
assert.deepEqual(triggers.map((x) => x.id).sort(), [...storyIds].sort());
for (const { c, side, id } of triggers) {
  const day = c.minDay!;
  assert(day >= 135 && day <= 180);
  assert.equal(applyChoice({ ...start, day, cardId: c.id }, side).ending, id);
  const ready = { ...start, day, flags: c.requiredFlag ? [c.requiredFlag] : [] };
  const others = cards.filter((x) => x.id !== c.id).map((x) => x.id);
  assert.notEqual(
    pickCard({ ...ready, day: day - 1 }, others, () => 0),
    c.id,
  );
  assert.equal(
    pickCard(ready, others, () => 0),
    c.id,
  );
}
for (let i = 0; i < 50; i++) {
  let run = createRun([]);
  while (!run.ending && run.day <= 105) {
    assert(!run.playedInCurrentRun.includes(run.cardId));
    assert(getCard(run.cardId).chapter <= getChapter(run.day).id);
    run = applyChoice(run, Math.random() > 0.5 ? 'left' : 'right');
  }
}
saveCard({ ...cards[0], id: 'custom_test' });
assert(JSON.parse(records.get('abyss-card-edits-v2')!).data.custom_test);
assert.equal(JSON.parse(exportCards()).length, cards.length + 1);
console.log(cards.length, 'cards: ok');
