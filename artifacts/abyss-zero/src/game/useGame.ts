import { useEffect, useState } from 'react';
import { ENDINGS, STORIES, storyIds } from '@/data/endings';
import { keptFlags, getCard, activate, draw, resolve, emptyItems } from './engine';
import { translations, type Lang, type TKey } from '@/data/translations';
import type { EndingId } from '@/data/endings';
import { applyChoice, createRun, daysSurvived, type Run, type Side } from './engine';
import { playSound } from './audio';

const KEY = 'abyss-zero-save-v1';

export interface Save {
  lang: Lang;
  sound: boolean;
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

const fresh = (): Save => ({
  lang: 'ar',
  sound: true,
  run: null,
  runNumber: 0,
  best: 0,
  isNewBest: false,
  endings: [],
  lostRing: false,
  legacyFlags: [],
  completed: [],
  met: [],
  deaths: 0,
  swipes: 0,
});

function load(): Save {
  try {
    const save: Save = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    const earned = save.completed.flatMap((id) => getCard(id)?.setsFlag ?? []);
    save.legacyFlags = [...new Set([...save.legacyFlags, ...earned])];
    // Endings from earlier versions no longer exist.
    save.endings = save.endings.filter((id) => id in ENDINGS);
    if (save.run?.ending && !(save.run.ending in ENDINGS)) save.run = null;
    if (save.run) {
      const { seen, ...old } = save.run as Run & { seen?: string[] };
      const played = old.playedInCurrentRun ?? seen ?? [];
      if (seen) {
        save.swipes = seen.length;
        save.met = [...new Set(seen.map((id) => getCard(id)?.character).filter(Boolean))];
        save.deaths = Math.max(Number(!!old.ending), save.endings.length);
        save.best = Math.max(save.best, old.day - 1);
      }
      const run = {
        ...emptyItems(),
        ...old,
        flags: [...new Set([...old.flags, ...earned])],
        playedInCurrentRun: [...new Set(played)],
      };
      save.run =
        !run.ending &&
        (!getCard(run.cardId) || played.includes(run.cardId) || save.completed.includes(run.cardId))
          ? draw(run, save.completed)
          : run;
    }
    return save;
  } catch {
    return fresh();
  }
}

export function useGame() {
  const [save, setSave] = useState<Save>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
      // Storage can be unavailable (private mode); the game still plays.
    }
  }, [save]);

  useEffect(() => {
    document.documentElement.lang = save.lang;
    document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = translations[save.lang].title;
  }, [save.lang]);

  const sfx = (name: 'click' | 'swipe' | 'gameover' | 'victory') => {
    if (save.sound) playSound(name);
  };

  function commit(run: Run, swiped = false) {
    const card = swiped && save.run ? getCard(save.run.cardId) : null;
    const days = daysSurvived(run);
    const death = !!run.ending && !(run.ending in STORIES);
    if (run.ending) sfx(death ? 'gameover' : 'victory');
    else if (!swiped) sfx('click');
    setSave((s) => ({
      ...s,
      run,
      runNumber: s.runNumber + Number(!s.run || !!s.run.ending),
      lostRing: run.ring === 'consumed',
      deaths: s.deaths + Number(death),
      swipes: s.swipes + Number(swiped),
      met: card ? [...new Set([...s.met, card.character])] : s.met,
      completed: card?.isOneTimeStory ? [...new Set([...s.completed, card.id])] : s.completed,
      legacyFlags: [...new Set([...s.legacyFlags, ...keptFlags(run.flags)])],
      best: Math.max(s.best, days),
      isNewBest: days > s.best || s.isNewBest,
      endings: run.ending ? [...new Set([...s.endings, run.ending])] : s.endings,
    }));
  }
  return {
    ...save,
    storyCount: storyIds.filter((id) => save.endings.includes(id)).length,
    updateRun(patch: Partial<Run>) {
      setSave((s) => (s.run ? { ...s, run: { ...s.run, ...patch } } : s));
    },
    testRun(patch: Partial<Run>) {
      const prior =
        save.run && !save.run.ending ? save.run : createRun(save.legacyFlags, save.completed, save.lostRing);
      const run = resolve({ ...prior, ...patch });
      commit(
        !run.ending && patch.day !== undefined && patch.day !== prior.day
          ? draw({ ...run, reading: false }, save.completed)
          : run,
      );
    },
    invoke() {
      if (save.run && !save.run.ending) commit(activate(save.run));
    },

    t: (key: TKey) => translations[save.lang][key],
    sfx,
    startRun() {
      sfx('click');
      setSave((s) => ({
        ...s,
        run: createRun(s.legacyFlags, s.completed, s.lostRing),
        runNumber: s.runNumber + 1,
        isNewBest: false,
      }));
    },
    choose(side: Side) {
      if (!save.run || save.run.ending) return;
      commit(applyChoice(save.run, side, save.completed), true);
    },
    setLang(lang: Lang) {
      sfx('click');
      setSave((s) => ({ ...s, lang }));
    },
    toggleSound() {
      if (!save.sound) playSound('click');
      setSave((s) => ({ ...s, sound: !s.sound }));
    },
    resetProgress() {
      sfx('click');
      setSave((s) => ({ ...fresh(), lang: s.lang, sound: s.sound }));
    },
  };
}

export type Game = ReturnType<typeof useGame>;
