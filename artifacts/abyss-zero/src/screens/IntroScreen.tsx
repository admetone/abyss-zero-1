import { motion } from 'framer-motion';
import type { Game } from '@/game/useGame';

export function IntroScreen({ game }: { game: Game }) {
  const { t } = game;
  return (
    <main className="screen intro" data-testid="screen-intro">
      <h1 className="display">{t('prologue')}</h1>
      <motion.div
        className="intro-story"
        tabIndex={0}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      >
        <p>{t('introStory')}</p>
      </motion.div>
      <button
        type="button"
        className="btn btn-primary"
        onClick={game.beginShift}
        data-testid="button-begin-shift"
      >
        {t('beginShift')}
      </button>
    </main>
  );
}
