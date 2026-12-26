import { useEffect, useState } from 'react';
import { STORIES, storyIds } from '@/data/endings';
import {
  unlocked,
  keptFlags,
  getChapter,
  getCard,
  activate,
  draw,
  resolve,
  applyChoice,
  daysSurvived,
  type Run,
  type Side,
} from './engine';
import { translations, type Lang, type TKey } from '@/data/translations';
import { playSound, type Sound } from './audio';
import { fresh, load, persist, restart, type Save } from './save';
export type { Save } from './save';

export function useGame() {
  const [save, setSave] = useState<Save>(load);
  const [saveWarning, warn] = useState(false);
  useEffect(() => {
    warn(!persist(save));
  }, [save]);

  useEffect(() => {
    document.documentElement.lang = save.lang;
    document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = translations[save.lang].title;
  }, [save.lang]);

  const sfx = (name: Sound) => {
    if (save.sound) playSound(name);
  };

  function commit(run: Run, swiped = false) {
    const card = swiped && save.run ? getCard(save.run.cardId) : null;
    const days = daysSurvived(run);
    const death = !!run.ending && !(run.ending in STORIES);
    if (run.ending) sfx(death ? 'gameover' : 'victory');
    else if (!swiped) sfx('click');
    if (!run.ending && save.run && getChapter(run.day).id !== getChapter(save.run.day).id) sfx('sonar');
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
      isNewBest: days > s.best || (!!s.run && !s.run.ending && s.isNewBest),
      endings: run.ending ? [...new Set([...s.endings, run.ending])] : s.endings,
    }));
  }
  return {
    ...save,
    saveWarning,
    storyCount: storyIds.filter((id) => save.endings.includes(id)).length,
    updateRun(patch: Partial<Run>) {
      setSave((s) => {
        if (!s.run) return s;
        const run = { ...s.run, ...patch };
        return {
          ...s,
          run: !run.ending && !unlocked(getCard(run.cardId), run.day) ? draw(run, s.completed) : run,
        };
      });
    },
    testRun(patch: Partial<Run>) {
      const prior = save.run && !save.run.ending ? save.run : restart(save).run;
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
      setSave(restart);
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
    beginShift() {
      sfx('click');
      setSave((s) => ({ ...s, showIntro: false }));
    },
    toggleIntro() {
      sfx('click');
      setSave((s) => ({ ...s, showIntro: !s.showIntro }));
    },
    resetProgress() {
      sfx('click');
      setSave((s) => ({ ...fresh(), lang: s.lang, sound: s.sound }));
    },
  };
}

export type Game = ReturnType<typeof useGame>;
