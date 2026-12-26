import { ENDINGS, STORIES, type EndingId } from '@/data/endings';
import type { Lang } from '@/data/translations';
import { versionedStore } from '@/services/storage';
import { unlocked, clampStats, createRun, draw, emptyItems, getCard, keptFlags, type Run } from './engine';

export interface Save {
  lang: Lang;
  sound: boolean;
  /** Show the prologue before the next run's first day. */
  showIntro: boolean;
  run: Run | null;
  runNumber: number; // which overseer this is
  best: number;
  isNewBest: boolean;
  endings: EndingId[];
  lostRing: boolean;
  legacyFlags: string[];
  completed: string[];
  met: string[];
  deaths: number;
  swipes: number;
}

export const fresh = (): Save => ({
  lang: 'ar',
  sound: true,
  showIntro: true,
  run: null,
  runNumber: 0,
  best: 0,
  isNewBest: false,
  endings: [],
  lostRing: false,
  legacyFlags: [],
  completed: [],
  met: ['echo'],
  deaths: 0,
  swipes: 0,
});

const store = versionedStore<Save>('abyss-zero-save');
const list = (x: unknown): string[] =>
  Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string'))] : [];
const count = (x: unknown) => (typeof x === 'number' && Number.isSafeInteger(x) && x >= 0 ? x : 0);
const isEnding = (id: string): id is EndingId => Object.hasOwn(ENDINGS, id);
let safe = false;
export function load(): Save {
  safe = false;
  const data = store.read();
  if (!data) return fresh();
  try {
    const save = migrate(data);
    // Damaged records remain read-only. Show any recoverable progress in memory.
    safe =
      ['completed', 'met', 'endings', 'legacyFlags'].every((key) => {
        const value = data[key as keyof Save];
        return (
          value === undefined || (Array.isArray(value) && value.every((entry) => typeof entry === 'string'))
        );
      }) &&
      (data.run == null ||
        (typeof data.run === 'object' && !Array.isArray(data.run) && !!count(data.run.day)));
    return save;
  } catch {
    return fresh();
  }
}
export const persist = (save: Save) => safe && store.write(save);
export function migrate(data: Partial<Save>): Save {
  const save = fresh();
  save.lang = data.lang === 'en' ? 'en' : 'ar';
  save.sound = data.sound !== false;
  save.showIntro = data.showIntro !== false;
  save.lostRing = data.lostRing === true;
  save.isNewBest = data.isNewBest === true;
  for (const key of ['runNumber', 'deaths', 'swipes', 'best'] as const) save[key] = count(data[key]);
  save.completed = list(data.completed);
  save.met = list(['echo', ...list(data.met)]);
  save.endings = list(data.endings).filter(isEnding);
  const old = data.run as (Run & { seen?: string[] }) | null;
  const earned = save.completed.flatMap((id) => getCard(id)?.setsFlag ?? []);
  save.legacyFlags = list([...list(data.legacyFlags), ...earned, ...keptFlags(list(old?.flags))]);
  if (!old || typeof old !== 'object') return save;
  const played = list(old.playedInCurrentRun ?? old.seen);
  const ending = typeof old.ending === 'string' && isEnding(old.ending) ? old.ending : null;
  const run: Run = {
    ...emptyItems(),
    day: count(old.day) || 1,
    stats: clampStats(old.stats ?? {}),
    flags: list([...list(old.flags), ...save.legacyFlags]),
    playedInCurrentRun: played,
    cardId: typeof old.cardId === 'string' ? old.cardId : '',
    ending,
    ring: save.lostRing || old.ring === 'consumed' ? 'consumed' : old.ring === 'ready' ? 'ready' : 'absent',
    pact: ['ready', 'ACTIVE', 'USED'].includes(old.pact) ? old.pact : 'absent',
    book: old.book === true,
    reading: old.book === true && old.reading === true,
    vial: ['ready', 'used'].includes(old.vial) ? old.vial : 'absent',
    notice: old.notice && ['pact', 'ring', 'activated', 'vial'].includes(old.notice) ? old.notice : undefined,
  };
  save.lostRing = run.ring === 'consumed';
  save.best = Math.max(save.best, run.day - 1);
  if (old.seen) {
    save.swipes = Math.max(save.swipes, played.length);
    save.met = list([...save.met, ...played.map((id) => getCard(id)?.character)]);
    save.deaths = Math.max(save.deaths, save.endings.filter((id) => !(id in STORIES)).length);
  }
  if (ending && !save.endings.includes(ending)) save.endings.push(ending);
  save.run =
    !ending &&
    (!unlocked(getCard(run.cardId), run.day) ||
      played.includes(run.cardId) ||
      save.completed.includes(run.cardId))
      ? draw(run, save.completed)
      : run;
  return save;
}
export function restart(save: Save) {
  return {
    ...save,
    run: createRun(save.legacyFlags, save.completed, save.lostRing, save.run ?? emptyItems()),
    runNumber: save.runNumber + 1,
    isNewBest: false,
  };
}
