import { useEffect, useState } from 'react';
import { CARDS } from '@/data/cards';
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
  legacyFlags: string[];
}

const fresh = (): Save => ({
  lang: 'ar',
  sound: true,
  run: null,
  runNumber: 0,
  best: 0,
  isNewBest: false,
  endings: [],
  legacyFlags: [],
});

function load(): Save {
  try {
    const save: Save = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    // Drop a run that points at a card which no longer exists.
    if (save.run && !CARDS.some((c) => c.id === save.run!.cardId)) save.run = null;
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

  const sfx = (name: 'click' | 'swipe' | 'gameover') => {
    if (save.sound) playSound(name);
  };

  return {
    ...save,
    t: (key: TKey) => translations[save.lang][key],
    sfx,
    startRun() {
      sfx('click');
      setSave((s) => ({ ...s, run: createRun(s.legacyFlags), runNumber: s.runNumber + 1, isNewBest: false }));
    },
    choose(side: Side) {
      if (!save.run || save.run.ending) return;
      const run = applyChoice(save.run, side);
      sfx(run.ending ? 'gameover' : 'swipe');
      setSave((s) => {
        const days = daysSurvived(run);
        return {
          ...s,
          run,
          legacyFlags: [...new Set([...s.legacyFlags, ...run.flags.filter((f) => f.startsWith('legacy:'))])],
          best: run.ending ? Math.max(s.best, days) : s.best,
          isNewBest: run.ending ? days > s.best : false,
          endings: run.ending ? [...new Set([...s.endings, run.ending])] : s.endings,
        };
      });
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
