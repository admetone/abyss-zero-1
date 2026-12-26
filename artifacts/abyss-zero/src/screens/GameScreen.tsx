import { Inventory } from '@/components/Inventory';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { StatKey } from '@/data/cards';
import { getCard, getChapter, previewChoice, STAT_KEYS, type Run, type Side } from '@/game/engine';
import type { useGame } from '@/game/useGame';
import { PlayCard, type CardHandle } from '@/components/PlayCard';
import { Tank } from '@/components/Tank';

interface GameScreenProps {
  game: ReturnType<typeof useGame>;
  run: Run;
  /** True while a dialog is open. */
  paused: boolean;
}

const NOTCH = 24;
const SIDES: Side[] = ['left', 'right'];
const sideOf = (key: string): Side | null =>
  key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : null;

export function GameScreen({ game, run, paused }: GameScreenProps) {
  const { t, lang } = game;
  const card = getCard(run.cardId);
  const chapter = getChapter(run.day);
  const lean = useMotionValue(0);
  const handle = useRef<CardHandle>(null);
  const [side, setSide] = useState<Side | null>(null);
  const [named, setNamed] = useState<StatKey | null>(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  paused = paused || inventoryOpen || !!run.notice;
  const touched = side ? previewChoice(card.id, side) : [];

  // A heartbeat runs while any bar is close to either fatal end.
  const beating = !paused && game.sound && STAT_KEYS.some((k) => run.stats[k] <= 15 || run.stats[k] >= 85);
  const { sfx } = game;
  const beat = useRef(sfx);
  beat.current = sfx;
  useEffect(() => {
    if (!beating) return;
    const timer = setInterval(() => document.hidden || beat.current('heartbeat'), 1300);
    return () => clearInterval(timer);
  }, [beating]);

  // Holding an arrow key previews; letting go decides; Escape backs out.
  useEffect(() => {
    if (paused) return;
    let held: Side | null = null;
    const cancel = () => {
      if (held) handle.current?.lean(null);
      held = null;
    };
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return cancel();
      const to = sideOf(e.key);
      if (!to || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      held = to;
      handle.current?.lean(to);
    };
    const up = (e: KeyboardEvent) => {
      if (!held || sideOf(e.key) !== held) return;
      held = null;
      handle.current?.commit(sideOf(e.key)!);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', cancel);
    return () => {
      cancel();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', cancel);
    };
  }, [paused]);

  // A choice button that kept keyboard focus should preview the new card too.
  useEffect(() => {
    const focused = document.querySelector<HTMLElement>('[data-side]:focus-visible');
    if (focused) handle.current?.lean(focused.dataset.side as Side);
  }, [run.day]);

  useEffect(() => {
    if (!named) return;
    const timer = setTimeout(() => setNamed(null), 1800);
    return () => clearTimeout(timer);
  }, [named]);

  const levelOf = (value: number) => t(value <= 20 ? 'levelLow' : value >= 80 ? 'levelHigh' : 'levelMid');

  return (
    <main className="screen">
      <div className="tanks">
        {STAT_KEYS.map((key) => {
          const hit = touched.find((p) => p.key === key);
          return (
            <button
              key={key}
              type="button"
              className="tank-wrap"
              aria-label={`${t(key)}: ${levelOf(run.stats[key])}`}
              title={t(key)}
              onClick={() => setNamed(key)}
              data-testid={`meter-${key}`}
            >
              <span
                className="tank-dot"
                data-size={hit ? (hit.big ? 'big' : 'small') : 'none'}
                data-testid={`dot-${key}`}
              >
                {run.reading && hit ? (
                  <b className="direction" dir="ltr">
                    {(hit.delta > 0 ? '↑' : '↓').repeat(hit.big ? 2 : 1)}
                  </b>
                ) : (
                  <i />
                )}
              </span>
              <Tank stat={key} value={run.stats[key]} lean={lean} />
            </button>
          );
        })}
      </div>

      <div className="strip">
        {named ? (
          <b data-testid="text-stat-name">{t(named)}</b>
        ) : (
          <>
            <b data-testid="text-day">
              {t('day')} <span className="num">{run.day}</span>
            </b>
            <span className="sep" />
            <span data-testid="text-chapter">
              {t('chapter')} {chapter.id}: {chapter.title[lang]}
            </span>
          </>
        )}
      </div>

      <div className="story" data-long={card.text[lang].length > 125} aria-live="polite">
        <motion.p
          key={run.day}
          initial={{ opacity: 0.2 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          data-testid="text-story"
        >
          {card.text[lang]}
        </motion.p>
      </div>

      <div className="stage">
        <div className="sounding" aria-hidden="true">
          <motion.div
            className="sounding-line"
            initial={false}
            animate={{ y: -run.day * NOTCH }}
            transition={{ type: 'spring', stiffness: 70, damping: 15 }}
          >
            {Array.from({ length: 27 }, (_, i) => run.day - 13 + i)
              .filter((d) => d >= 1)
              .map((d) => (
                <i key={d} style={{ top: d * NOTCH }} data-major={d % 5 === 0} />
              ))}
          </motion.div>
          <div className="sounding-mark" />
        </div>
        <div className="seat">
          <div className="card-back" aria-hidden="true">
            <svg viewBox="0 0 40 56" fill="none" stroke="currentColor" strokeWidth={5}>
              <ellipse cx={20} cy={28} rx={14} ry={22} />
            </svg>
          </div>
          <PlayCard
            key={run.day}
            card={card}
            lang={lang}
            hint={run.day === 1 ? t('swipeHint') : null}
            lean={lean}
            onSide={setSide}
            onSwipe={() => game.sfx('swipe')}
            onChoose={game.choose}
            handle={handle}
          />
        </div>
      </div>

      {/* Forced LTR so "left" sits on the player's left in Arabic too. */}
      <div className="choices" dir="ltr" role="group" aria-label={t('choices')}>
        {SIDES.map((s) => (
          <button
            key={s}
            type="button"
            className="choice"
            data-side={s}
            data-active={side === s}
            onClick={() => handle.current?.commit(s)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && handle.current?.lean(s)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && handle.current?.lean(null)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && handle.current?.lean(s)}
            onBlur={() => handle.current?.lean(null)}
            data-testid={`button-choose-${s}`}
          >
            {s === 'left' && <ChevronLeft size={20} aria-hidden="true" />}
            <span dir="auto">{card[s].label[lang]}</span>
            {s === 'right' && <ChevronRight size={20} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <Inventory game={game} onOpen={setInventoryOpen} />
    </main>
  );
}
