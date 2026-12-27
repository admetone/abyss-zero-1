import { STORIES } from '@/data/endings';
import { Intervention } from './components/Inventory';
import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Settings } from 'lucide-react';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/latin-400.css';
import '@fontsource/ibm-plex-sans-arabic/latin-500.css';
import '@fontsource/ibm-plex-sans-arabic/latin-600.css';
import '@fontsource-variable/reem-kufi';
import '@fontsource/michroma';
import { Sea, type View } from '@/components/Sea';
import { SettingsDialog } from '@/components/SettingsDialog';
import { isCritical } from '@/components/Tank';
import { getChapter, STAT_KEYS } from '@/game/engine';
import { useGame } from '@/game/useGame';
import { GameOverScreen } from '@/screens/GameOverScreen';
import { GameScreen } from '@/screens/GameScreen';
import { MenuScreen } from '@/screens/MenuScreen';
import { IntroScreen } from '@/screens/IntroScreen';
import { SplashScreen } from '@/screens/SplashScreen';

function App() {
  const game = useGame();
  const { run, runNumber, t } = game;
  const [inGame, setInGame] = useState(false);
  const [settings, setSettings] = useState(false);
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('abyss-zero-intro-splash-shown') !== '1';
    } catch {
      return true;
    }
  });
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    if (!showSplash) return;
    try {
      sessionStorage.setItem('abyss-zero-intro-splash-shown', '1');
    } catch {
      // The splash still runs for this mount if session storage is unavailable.
    }
    const fade = window.setTimeout(() => setSplashFading(true), 4300);
    const finish = window.setTimeout(() => setShowSplash(false), 5000);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(finish);
    };
  }, [showSplash]);

  const view: View = !inGame || !run ? 'menu' : run.ending ? 'over' : 'play';
  const intro = view === 'play' && game.showIntro && run?.day === 1;
  const won = view === 'over' && !!run?.ending && run.ending in STORIES;
  const toMenu = () => {
    setSettings(false);
    setInGame(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Sea
        view={won || intro ? 'menu' : view}
        depth={run?.day ?? 0}
        chapter={run ? getChapter(run.day).id : 1}
        alarm={
          (view === 'over' && !won) ||
          (view === 'play' && !!run && STAT_KEYS.some((k) => isCritical(run.stats[k])))
        }
      />
      {game.saveWarning && (
        <div role="alert" className="save-warning">
          {game.lang === 'ar'
            ? 'تعذّر الحفظ. تقدّمك الحالي مؤقت. تحقّق من تخزين المتصفح وعلامات التبويب الأخرى.'
            : 'Saving unavailable. Progress is temporary. Check browser storage and other tabs.'}
        </div>
      )}
      <div className="column">
        <motion.div
          key={`${view}-${runNumber}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          {view === 'menu' && <MenuScreen game={game} onPlay={() => setInGame(true)} />}
          {intro && <IntroScreen game={game} />}
          {view === 'play' && !intro && run && <GameScreen game={game} run={run} paused={settings} />}
          {view === 'over' && run?.ending && (
            <GameOverScreen game={game} run={run} ending={run.ending} onMenu={toMenu} />
          )}
        </motion.div>
        <button
          type="button"
          className="icon-btn gear"
          aria-label={t('settings')}
          onClick={() => {
            game.sfx('click');
            setSettings(true);
          }}
          data-testid="button-settings"
        >
          <Settings size={23} strokeWidth={1.7} />
        </button>
      </div>
      {inGame && !settings && <Intervention game={game} />}
      <SettingsDialog
        game={game}
        open={settings}
        onClose={() => setSettings(false)}
        onMenu={view === 'menu' ? undefined : toMenu}
        onReset={() => {
          game.resetProgress();
          toMenu();
        }}
      />
      {showSplash && <SplashScreen title={t('title')} fading={splashFading} />}
    </MotionConfig>
  );
}

export default App;
