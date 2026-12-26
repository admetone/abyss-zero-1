import { loadCards, lookupCard, CHAPTERS } from '@/services/dataService';
import type { Card, StatKey } from '@/data/cards';
import type { EndingId } from '@/data/endings';
export const STAT_KEYS: StatKey[] = ['oxygen', 'order', 'resources', 'sanity'];
export type Side = 'left' | 'right';
export type Stats = Record<StatKey, number>;
export const balanced = () => ({ oxygen: 50, order: 50, resources: 50, sanity: 50 });
export const emptyItems = () => ({
  ring: 'absent' as 'absent' | 'ready' | 'consumed',
  pact: 'absent' as 'absent' | 'ready' | 'ACTIVE' | 'USED',
  vial: 'absent' as 'absent' | 'ready' | 'used',
  book: false,
  reading: false,
});
export interface Run extends ReturnType<typeof emptyItems> {
  day: number;
  stats: Stats;
  flags: string[];
  playedInCurrentRun: string[];
  cardId: string;
  ending: EndingId | null;
  notice?: 'ring' | 'pact' | 'activated' | 'vial';
}
export const getCard = (id: string): Card => lookupCard(id)!;
export const getChapter = (day: number) =>
  [...CHAPTERS].reverse().find((c) => day >= c.minDay) ?? CHAPTERS[0];
/** A spent pact can be offered again; a lost ring cannot. */
function canGain(run: Run, item: NonNullable<Card['left']['item']>) {
  if (item === 'book') return !run.book;
  return run[item] === 'absent' || run[item] === 'USED';
}
// Never recycle story branches, scripted draws, rare offers, or emergencies.
export function isDaily(c: Card | undefined) {
  return (
    !!c &&
    !c.isOneTimeStory &&
    !c.opening &&
    !c.forcedDay &&
    !c.requiredFlag &&
    c.drawChance === undefined &&
    [c.left, c.right].every((choice) => {
      const count = STAT_KEYS.filter((k) => choice.effects[k]).length;
      return (
        count >= 1 && count <= 2 && !choice.item && !choice.ending && !choice.nextCardId && !choice.oceanFall
      );
    })
  );
}
/** Mysterious characters stay hidden early, then share a small slice of each draw per tier. */
export const MYSTERY_TIERS = [
  { characters: ['noah', 'aris'], minDay: 10, chance: 0.15 },
  { characters: ['elena', 'silas'], minDay: 15, chance: 0.12 },
  { characters: ['zero', 'envoy'], minDay: 20, chance: 0.05 },
];
const tierOf = (c: Card) => MYSTERY_TIERS.find((t) => t.characters.includes(c.character));
export function pickCard(run: Run, completed: string[], random = Math.random) {
  const { day, flags, stats } = run,
    chapter = getChapter(day).id;
  const excluded = new Set([...run.playedInCurrentRun, ...completed]);
  const cards = loadCards();
  const followUps = new Set(cards.flatMap((c) => [c.left.nextCardId, c.right.nextCardId]));
  const available = cards.filter(
    (c) =>
      ![c.left, c.right].some((s) => s.item && !canGain(run, s.item)) &&
      (!c.opening || day === 1) &&
      !followUps.has(c.id) &&
      day >= Math.max(c.minDay ?? 1, tierOf(c)?.minDay ?? 1) &&
      (!c.requiredFlag || flags.includes(c.requiredFlag)) &&
      (c.chapterOnly ? c.chapter === chapter : c.chapter <= chapter),
  );
  const eligible = available.filter((c) => !excluded.has(c.id));
  const opening = eligible.find((c) => c.opening || c.forcedDay === day);
  if (opening) return opening.id;
  // Everyday cards come from the ordinary deck: no special odds, no mysterious characters.
  const isOrdinary = (c: Card) => c.drawChance === undefined && !tierOf(c);
  const ordinary = eligible.filter(isOrdinary);
  const normal = ordinary.filter((c) => c.chapter === chapter);
  let pool = normal.length ? normal : ordinary;
  if (!pool.length) {
    pool = available.filter(
      (c) => isOrdinary(c) && isDaily(c) && !completed.includes(c.id) && c.id !== run.cardId,
    );
  }
  const weigh = (cards: Card[]) => cards.flatMap((c) => (c.requiredFlag ? [c, c, c] : [c]));
  const sample = (cards: Card[]) => {
    const weighted = weigh(cards);
    return weighted[Math.floor(random() * weighted.length)]?.id ?? '';
  };
  // Disjoint probability intervals keep each chance independent of deck size.
  // Special cards ignore chapter preference so late Chapter 1 cards remain reachable.
  const slices = [
    ...eligible.filter((c) => c.drawChance !== undefined).map((c) => ({ chance: c.drawChance!, cards: [c] })),
    ...MYSTERY_TIERS.map((t) => ({
      chance: t.chance,
      cards: eligible.filter((c) => c.drawChance === undefined && tierOf(c) === t),
    })),
  ].filter((slice) => slice.cards.length);
  if (slices.length) {
    const roll = random();
    let threshold = 0;
    for (const slice of slices) {
      threshold += Math.round(slice.chance * 10000);
      if (roll < threshold / 10000) return slice.cards.length === 1 ? slice.cards[0].id : sample(slice.cards);
    }
  }
  if (!pool.length) pool = eligible;
  const critical = STAT_KEYS.filter((k) => stats[k] <= 20 || stats[k] >= 80);
  if (critical.length && random() < 0.4) {
    const rescue = pool.filter((c) =>
      [c.left, c.right].some(
        (choice) => !choice.oceanFall && critical.some((k) => (choice.effects[k] ?? 0) * (50 - stats[k]) > 0),
      ),
    );
    if (rescue.length) pool = rescue;
  }
  return sample(pool);
}
export function draw(run: Run, completed: string[]): Run {
  const cardId = pickCard(run, completed);
  // A reused card starts a fresh daily cycle. Keep story, crisis and rare history intact.
  const playedInCurrentRun = run.playedInCurrentRun.includes(cardId)
    ? run.playedInCurrentRun.filter((id) => id === run.cardId || !isDaily(getCard(id)))
    : run.playedInCurrentRun;
  return { ...run, playedInCurrentRun, cardId, ending: cardId ? null : 'silence' };
}
export function createRun(
  legacyFlags: string[],
  completed: string[] = [],
  lostRing = false,
  prior = emptyItems(),
): Run {
  return draw(
    {
      day: 1,
      stats: balanced(),
      flags: [...legacyFlags, ...legacyFlags.map((f) => 'prior:' + f)],
      playedInCurrentRun: [],
      cardId: '',
      ending: null,
      ring: lostRing ? 'consumed' : prior.ring,
      pact: prior.pact,
      book: prior.book,
      vial: prior.vial,
      reading: false,
    },
    completed,
  );
}
export function previewChoice(cardId: string, side: Side) {
  const { effects } = getCard(cardId)[side];
  return STAT_KEYS.filter((k) => effects[k]).map((key) => ({
    key,
    delta: effects[key]!,
    big: Math.abs(effects[key]!) >= 15,
  }));
}
export function clampStats(stats: Partial<Stats>): Stats {
  const result = balanced();
  for (const k of STAT_KEYS) {
    const value = stats[k];
    if (typeof value === 'number' && !Number.isNaN(value)) result[k] = Math.max(0, Math.min(100, value));
  }
  return result;
}
/**
 * The single death check. A life-saving item is tried before any ending is set: Ring (ocean fall or
 * empty oxygen), then an active Pact (security), then the Vial (any bar). Only that one item is used,
 * it brings every collapsed bar back to 50, and the run carries on.
 */
export function resolve(input: Run, fall = false): Run {
  const run = { ...input, stats: clampStats(input.stats) };
  const collapsed = STAT_KEYS.filter((k) => run.stats[k] === 0 || run.stats[k] === 100);
  if (!fall && !collapsed.length) return run;
  // Only the Ring can pull anyone out of the ocean, so nothing else is wasted on a fall.
  let item: 'ring' | 'pact' | 'vial' | undefined;
  if (run.ring === 'ready' && (fall || run.stats.oxygen === 0)) item = 'ring';
  else if (!fall && run.pact === 'ACTIVE' && collapsed.includes('order')) item = 'pact';
  else if (!fall && run.vial === 'ready') item = 'vial';

  if (!item) {
    run.ending = fall ? 'ocean' : `${collapsed[0]}_${run.stats[collapsed[0]] ? 'high' : 'low'}`;
    return run;
  }
  for (const key of collapsed) run.stats[key] = 50;
  if (item === 'ring') run.ring = 'consumed';
  else if (item === 'pact') run.pact = 'USED';
  else run.vial = 'used';
  run.notice = item;
  return run;
}
/** Activation costs morale, so it is refused when that cost would end the run. */
export const canActivate = (run: Run) =>
  run.pact === 'ready' && !run.ending && (run.stats.sanity > 25 || run.vial === 'ready');
export function activate(run: Run): Run {
  if (!canActivate(run)) return run;
  return resolve({
    ...run,
    pact: 'ACTIVE',
    notice: 'activated',
    stats: { ...run.stats, sanity: Math.max(0, run.stats.sanity - 25) },
  });
}
export function applyChoice(run: Run, side: Side, completed: string[] = []): Run {
  if (run.ending) return run;
  const card = getCard(run.cardId),
    choice = card[side];
  const next: Run = {
    ...run,
    notice: undefined,
    reading: false,
    stats: { ...run.stats },
    day: run.day + 1,
    playedInCurrentRun: [...run.playedInCurrentRun, card.id],
    flags: [...new Set([...run.flags, card.setsFlag, choice.setsFlag].filter((f): f is string => !!f))],
  };
  for (const k of STAT_KEYS)
    next.stats[k] = Math.max(0, Math.min(100, next.stats[k] + (choice.effects[k] ?? 0)));
  if (choice.item === 'book') next.book = true;
  else if (choice.item && canGain(next, choice.item)) next[choice.item] = 'ready';
  const result = resolve(next, choice.oceanFall);
  result.ending ??= choice.ending ?? null;
  if (result.ending) return result;
  const followUp = choice.nextCardId ? getCard(choice.nextCardId) : undefined;
  // A follow-up skips the usual draw rules, but a card already played or retired stays gone.
  return followUp && ![...result.playedInCurrentRun, ...completed].includes(followUp.id)
    ? { ...result, cardId: followUp.id }
    : draw(result, completed);
}
export const daysSurvived = (run: Run) => run.day - 1;

/** Flags that survive death: "legacy:" ones, and those set by one-time story cards, which never return. */
export function keptFlags(flags: string[]) {
  const story = loadCards()
    .filter((c) => c.isOneTimeStory)
    .flatMap((c) => [c.setsFlag, c.left.setsFlag, c.right.setsFlag]);
  return flags.filter((f) => f.startsWith('legacy:') || story.includes(f));
}
