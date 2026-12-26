import { CARDS, CHAPTERS, type Card, type StatKey } from '@/data/cards';
import type { EndingId } from '@/data/endings';

export const STAT_KEYS: StatKey[] = ['oxygen', 'order', 'resources', 'sanity'];
export type Side = 'left' | 'right';
export type Stats = Record<StatKey, number>;

export interface Run {
  day: number; // day currently being played, starts at 1
  stats: Stats;
  flags: string[];
  seen: string[]; // card ids played this run, in order
  cardId: string;
  ending: EndingId | null;
}

export const getCard = (id: string): Card => CARDS.find((c) => c.id === id) ?? CARDS[0];

export const getChapter = (day: number) =>
  [...CHAPTERS].reverse().find((c) => day >= c.minDay) ?? CHAPTERS[0];

function pickCard(day: number, flags: string[], seen: string[]): string {
  const chapter = getChapter(day).id;
  const eligible = CARDS.filter(
    (c) =>
      c.chapter <= chapter &&
      day >= (c.minDay ?? 1) &&
      (!c.requiredFlag || flags.includes(c.requiredFlag)) &&
      !(c.once && seen.includes(c.id)),
  );
  const recent = seen.slice(-4);
  const fresh = eligible.filter((c) => !recent.includes(c.id));
  const pool = fresh.length ? fresh : eligible.filter((c) => c.id !== seen.at(-1));
  // Unlocked story cards are three times as likely.
  const weighted = pool.flatMap((c) => (c.requiredFlag ? [c, c, c] : [c]));
  return (weighted[Math.floor(Math.random() * weighted.length)] ?? CARDS[0]).id;
}

export function createRun(legacyFlags: string[]): Run {
  const flags = [...legacyFlags];
  return {
    day: 1,
    stats: { oxygen: 50, order: 50, resources: 50, sanity: 50 },
    flags,
    seen: [],
    cardId: pickCard(1, flags, []),
    ending: null,
  };
}

/** Which bars a choice touches. The UI shows dots only; `delta` is reserved for a future exact-preview item. */
export function previewChoice(cardId: string, side: Side) {
  const { effects } = getCard(cardId)[side];
  return STAT_KEYS.filter((k) => effects[k]).map((key) => ({
    key,
    delta: effects[key]!,
    big: Math.abs(effects[key]!) >= 12,
  }));
}

export function applyChoice(run: Run, side: Side): Run {
  const card = getCard(run.cardId);
  const choice = card[side];
  const stats = { ...run.stats };
  let ending: EndingId | null = null;
  for (const key of STAT_KEYS) {
    stats[key] = Math.max(0, Math.min(100, stats[key] + (choice.effects[key] ?? 0)));
    if (!ending && stats[key] <= 0) ending = `${key}_low`;
    if (!ending && stats[key] >= 100) ending = `${key}_high`;
  }
  const flags = new Set(run.flags);
  for (const f of [card.setsFlag, choice.setsFlag]) if (f) flags.add(f);
  const seen = [...run.seen, card.id];
  const day = run.day + 1;
  const nextFlags = [...flags];
  return {
    day,
    stats,
    flags: nextFlags,
    seen,
    cardId: ending ? card.id : pickCard(day, nextFlags, seen),
    ending,
  };
}

export const daysSurvived = (run: Run) => run.day - 1;
