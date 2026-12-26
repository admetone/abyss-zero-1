import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type PanInfo,
} from 'framer-motion';
import { CHARACTERS } from '@/data/characters';
import type { Card } from '@/data/cards';
import type { Lang } from '@/data/translations';
import type { Side } from '@/game/engine';
import { Portrait } from './Portrait';

export interface CardHandle {
  lean: (side: Side | null) => void;
  commit: (side: Side) => void;
}

interface PlayCardProps {
  card: Card;
  lang: Lang;
  hint: string | null;
  /** Mirrors this card's drag offset for the tanks. */
  lean: MotionValue<number>;
  onSide: (side: Side | null) => void;
  onSwipe: () => void;
  onChoose: (side: Side) => void;
  handle: Ref<CardHandle>;
}

const PEEK = 14;
const THRESHOLD = 88;
const HOME = { type: 'spring', stiffness: 260, damping: 21, mass: 0.9 } as const;

/*
 * Everything here is physical: x < 0 is the player's left in both languages.
 * Mount with a fresh `key` for every day.
 */
export function PlayCard({ card, lang, hint, lean, onSide, onChoose, onSwipe, handle }: PlayCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-15, 15]);
  const leftOpacity = useTransform(x, [-60, -PEEK], [1, 0]);
  const rightOpacity = useTransform(x, [PEEK, 60], [0, 1]);
  const hintOpacity = useTransform(x, [-PEEK, 0, PEEK], [0, 1, 0]);
  const reduced = useReducedMotion();

  const side = useRef<Side | null>(null);
  const gone = useRef(false);
  const motionRef = useRef<AnimationPlaybackControls | null>(null);
  const chooseRef = useRef(onChoose);
  chooseRef.current = onChoose;

  const character = CHARACTERS[card.character];
  const name = character?.name[lang] ?? card.character;
  const accent = character?.accent ?? '#00f0ff';

  useMotionValueEvent(x, 'change', (value) => {
    if (gone.current) return;
    lean.set(value);
    const next = value < -PEEK ? 'left' : value > PEEK ? 'right' : null;
    if (next !== side.current) {
      side.current = next;
      onSide(next);
    }
  });

  useEffect(() => () => motionRef.current?.stop(), []);

  const leanTo = (to: Side | null) => {
    if (gone.current) return;
    motionRef.current?.stop();
    motionRef.current = animate(x, to === 'left' ? -52 : to === 'right' ? 52 : 0, HOME);
  };

  const commit = (to: Side) => {
    if (gone.current) return;
    gone.current = true;
    onSwipe();
    motionRef.current?.stop();
    lean.set(0);
    onSide(null);
    const distance = window.innerWidth / 2 + 260;
    motionRef.current = animate(x, to === 'left' ? -distance : distance, {
      duration: reduced ? 0.01 : 0.26,
      ease: [0.35, 0.1, 0.75, 0.7],
      onComplete: () => chooseRef.current(to),
    });
  };

  useImperativeHandle(handle, () => ({ lean: leanTo, commit }));

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const offset = x.get();
    const flicked = Math.abs(info.velocity.x) > 480 && Math.abs(offset) > 26 && info.velocity.x * offset > 0;
    if (Math.abs(offset) > THRESHOLD || flicked) commit(offset < 0 ? 'left' : 'right');
    else leanTo(null);
  };

  return (
    <motion.div
      className="card-enter"
      initial={{ opacity: 0, y: -46, scale: 1.05 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 17, mass: 1.2, opacity: { duration: 0.18 } }}
    >
      <motion.article
        className="card"
        style={{ x, y, rotate, transformOrigin: '50% 115%' }}
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={{ left: 0.92, right: 0.92, top: 0.14, bottom: 0.14 }}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 21 }}
        onDragEnd={onDragEnd}
        data-testid={`card-${card.id}`}
      >
        <div className="card-window">
          <Portrait key={card.character} id={card.character} lang={lang} />
          <div className="nameplate">
            <h2 className="display" data-testid="text-character-name">
              {name}
            </h2>
            {character && (
              <p
                style={{ color: `color-mix(in srgb, ${accent} 62%, #e8f8fc)` }}
                data-testid="text-character-role"
              >
                {character.role[lang]}
              </p>
            )}
          </div>
          {hint && (
            <motion.p className="verdict verdict-hint" style={{ opacity: hintOpacity }}>
              {hint}
            </motion.p>
          )}
          <motion.p
            className="verdict"
            style={{ opacity: leftOpacity }}
            aria-hidden="true"
            data-testid="text-label-left"
          >
            {card.left.label[lang]}
          </motion.p>
          <motion.p
            className="verdict"
            style={{ opacity: rightOpacity }}
            aria-hidden="true"
            data-testid="text-label-right"
          >
            {card.right.label[lang]}
          </motion.p>
        </div>
      </motion.article>
    </motion.div>
  );
}
