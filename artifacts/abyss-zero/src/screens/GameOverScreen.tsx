import { motion, useMotionValue } from 'framer-motion';
import { Crown } from 'lucide-react';
import type { StatKey } from '@/data/cards';
import { STORIES, storyIds, ENDINGS, type EndingId } from '@/data/endings';
import { daysSurvived, type Run } from '@/game/engine';
import type { useGame } from '@/game/useGame';
import { Tank } from '@/components/Tank';

interface GameOverScreenProps {
  game: ReturnType<typeof useGame>;
  run: Run;
  ending: EndingId;
  onMenu: () => void;
}

export function GameOverScreen({ game, run, ending, onMenu }: GameOverScreenProps) {
  const { t, lang, best, isNewBest, runNumber } = game;
  const lean = useMotionValue(0);
  const story = ending in STORIES;
  const number = storyIds.findIndex((id) => id === ending) + 1;
  const stat = (
    story || ending === 'silence' ? 'sanity' : ending === 'ocean' ? 'oxygen' : ending.split('_')[0]
  ) as StatKey;
  const cause = ENDINGS[ending];

  return (
    <main className="screen over" data-won={story}>
      {story ? (
        <>
          <motion.div
            className="victory-emblem"
            aria-hidden="true"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 60, damping: 9 }}
          >
            <i />
            <Crown size={46} strokeWidth={1.4} />
          </motion.div>
          <p className="over-kicker">
            {number > 3
              ? lang === 'ar'
                ? `النهاية السرية ${number}`
                : `Secret Ending ${number}`
              : lang === 'ar'
                ? `النهاية ${number}`
                : `Ending ${number}`}
          </p>
        </>
      ) : (
        <>
          <motion.div
            className="over-tank"
            initial={{ y: -60, rotate: -9 }}
            animate={{ y: 0, rotate: ending.endsWith('low') ? 7 : -5 }}
            transition={{ type: 'spring', stiffness: 45, damping: 8 }}
            role="img"
            aria-label={t(stat)}
          >
            <Tank stat={stat} value={run.stats[stat]} lean={lean} iconSize={34} />
          </motion.div>
          <p className="over-kicker">{t('gameOver')}</p>
        </>
      )}
      <motion.h1
        className="display"
        initial={{ scale: 1.16, opacity: 0.3 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        data-testid="text-ending-title"
      >
        {cause.title[lang]}
      </motion.h1>
      <p className="over-text" data-testid="text-ending">
        {cause.text[lang]}
      </p>

      <div className="over-days">
        <span className="caption">
          {t('overseer')} {runNumber}
        </span>
        <span className="num" data-testid="text-days-survived">
          {daysSurvived(run)}
        </span>
        <span>{t('daysSurvived')}</span>
        <p className="over-best" data-new={isNewBest} data-testid="text-best">
          {isNewBest ? (
            t('newRecord')
          ) : (
            <>
              {t('bestRecord')}: <span>{best}</span>
            </>
          )}
        </p>
      </div>

      <div className="over-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={game.startRun}
          data-testid="button-next-overseer"
        >
          {t('nextOverseer')}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            game.sfx('click');
            onMenu();
          }}
          data-testid="button-main-menu"
        >
          {t('mainMenu')}
        </button>
      </div>
    </main>
  );
}
