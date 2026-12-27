import { reserveCards, reserveById } from '@/data/reserve';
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
  /** Tools obtained this run, counting those carried into it. Spending one never lowers it. */
  finds: number;
  cardId: string;
  ending: EndingId | null;
  notice?: 'ring' | 'pact' | 'activated' | 'vial';
}
export const getCard = (id: string): Card => lookupCard(id) ?? reserveById.get(id)!;
export const getChapter = (day: number) =>
  [...CHAPTERS].reverse().find((c) => day >= c.minDay) ?? CHAPTERS[0];
/** A spent pact can be offered again; a spent ring or vial waits for the next run. */
function canGain(run: Run, item: NonNullable<Card['left']['item']>) {
  if (item === 'book') return !run.book;
  return run[item] === 'absent' || run[item] === 'USED';
}
/** Tools are only found after this day, by their own roll: 5%, one point less per tool obtained, never under 2%. */
export const FIND_AFTER_DAY = 25;
const isFind = (c: Card) => !!(c.left.item || c.right.item);
export const findChance = (run: Run) => Math.max(2, 5 - run.finds) / 100;
export const heldTools = (items: ReturnType<typeof emptyItems>) =>
  [
    items.ring === 'ready',
    items.pact === 'ready' || items.pact === 'ACTIVE',
    items.vial === 'ready',
    items.book,
  ].filter(Boolean).length;
export const MYSTERY_TIERS = [
  { characters: ['noah', 'aris', 'silas', 'elena'], unlockDay: 75, chance: 0.07 },
  { characters: ['envoy', 'zero'], unlockDay: 95, chance: 0.06 },
];
const staff = [
  { characters: ['echo', 'lyra', 'marcus', 'sara', 'kael', 'mora'], unlockDay: 1 },
  { characters: ['vance', 'thorne', 'mira'], unlockDay: 30 },
  ...MYSTERY_TIERS,
];
const unlockDays = new Map(staff.flatMap((t) => t.characters.map((id) => [id, t.unlockDay] as const)));
export function unlocked(c: Card | undefined, day: number) {
  if (!c || day < (unlockDays.get(c.character) ?? Infinity) || day < (c.minDay ?? 1)) return false;
  const chapter = getChapter(day).id;
  return (!c.opening || day === 1) && (c.chapterOnly ? c.chapter === chapter : c.chapter <= chapter);
}
const tierOf = (c: Card) => MYSTERY_TIERS.find((t) => t.characters.includes(c.character));
const special = (c: Card) =>
  !!(
    c.isOneTimeStory ||
    c.drawChance !== undefined ||
    c.id.startsWith('riddle_') ||
    c.left.item ||
    c.right.item ||
    c.left.ending ||
    c.right.ending
  );
export function pickCard(run: Run, completed: string[], random = Math.random) {
  const { day, flags, stats } = run,
    chapter = getChapter(day).id;
  const excluded = new Set([...run.playedInCurrentRun, ...completed]);
  const cards = loadCards();
  const followUps = new Set(cards.flatMap((c) => [c.left.nextCardId, c.right.nextCardId]));
  const eligible = cards.filter(
    (c) =>
      !excluded.has(c.id) &&
      unlocked(c, day) &&
      !followUps.has(c.id) &&
      (!c.requiredFlag || flags.includes(c.requiredFlag)) &&
      ![c.left, c.right].some((s) => s.item && !canGain(run, s.item)),
  );
  const opening = eligible.find((c) => c.opening && !tierOf(c));
  if (opening) return opening.id;
  const sample = (pool: Card[]) => {
    const weighted = pool.flatMap((c) => (c.requiredFlag ? [c, c, c] : [c]));
    return weighted[Math.floor(random() * weighted.length)]?.id ?? '';
  };
  const finds = day > FIND_AFTER_DAY ? eligible.filter(isFind) : [];
  if (finds.length && random() >= 1 - findChance(run)) return sample(finds);
  // One roll, in percentage points. A rare event hosted by a mystery character
  // spends both budgets, never a second chance outside that character's tier.
  const groups = [...MYSTERY_TIERS, undefined].map((t) => {
    const members = eligible.filter((c) => tierOf(c) === t && !isFind(c));
    const events = members.filter(special),
      regular = members.filter((c) => !special(c));
    const size = t ? (members.length ? Math.round(t.chance * 100) : 0) : 100;
    return { events, regular, size, quota: t && !regular.length ? size : 0 };
  });
  // Allocate the remaining event slots fairly, including when a tier only has events.
  let remaining = 10 - groups.reduce((n, g) => n + g.quota, 0);
  while (remaining > 0) {
    const next = groups
      .filter((g) => g.events.length && g.quota < g.size)
      .sort((a, b) => a.quota - b.quota)[0];
    if (!next) break;
    next.quota++;
    remaining--;
  }
  const roll = random();
  let threshold = 0;
  let selected = groups[2];
  for (const group of groups) {
    threshold += group.quota;
    if (roll < threshold / 100) {
      const milestone = group.events.find((c) => c.setsFlag?.startsWith('chapter_'));
      if (milestone) return milestone.id;
      const finals = group.events.filter((c) => c.left.ending || c.right.ending);
      return sample(finals.length ? finals : group.events);
    }
    threshold += group.size - group.quota;
    if (roll < threshold / 100) {
      selected = group;
      break;
    }
  }
  const ordinary = selected.regular;
  const normal = ordinary.filter((c) => c.chapter === chapter);
  let pool = normal.length ? normal : ordinary;
  if (!pool.length) pool = reserveCards.filter((c) => !excluded.has(c.id) && unlocked(c, day));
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
  return { ...run, cardId, ending: cardId ? null : 'silence' };
}
export function createRun(
  legacyFlags: string[],
  completed: string[] = [],
  prior = emptyItems(),
): Run {
  // Only spent tools are lost between runs, except the Grimoire, which always ends with its run.
  const carried = {
    ...emptyItems(),
    ring: prior.ring === 'ready' ? prior.ring : ('absent' as const),
    pact: prior.pact === 'ready' || prior.pact === 'ACTIVE' ? prior.pact : ('absent' as const),
    vial: prior.vial === 'ready' ? prior.vial : ('absent' as const),
  };
  return draw(
    {
      day: 1,
      stats: balanced(),
      flags: [...legacyFlags, ...legacyFlags.map((f) => 'prior:' + f)],
      playedInCurrentRun: [],
      cardId: '',
      ending: null,
      ...carried,
      finds: heldTools(carried),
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
    stats: { ...run.stats },
    day: run.day + 1,
    playedInCurrentRun: [...run.playedInCurrentRun, card.id],
    flags: [...new Set([...run.flags, card.setsFlag, choice.setsFlag].filter((f): f is string => !!f))],
  };
  for (const k of STAT_KEYS)
    next.stats[k] = Math.max(0, Math.min(100, next.stats[k] + (choice.effects[k] ?? 0)));
  if (choice.item && canGain(next, choice.item)) {
    // The Grimoire opens the moment it is obtained and stays open for the rest of the run.
    if (choice.item === 'book') next.book = next.reading = true;
    else next[choice.item] = 'ready';
    next.finds++;
  }
  const result = resolve(next, choice.oceanFall);
  result.ending ??= choice.ending ?? null;
  if (result.ending) return result;
  const followUp = choice.nextCardId ? getCard(choice.nextCardId) : undefined;

  return followUp &&
    unlocked(followUp, result.day) &&
    !tierOf(followUp) &&
    ![...result.playedInCurrentRun, ...completed].includes(followUp.id)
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
