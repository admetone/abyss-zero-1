import { useState } from 'react';
import { Compass, CircleCheck, Circle } from 'lucide-react';
import type { Game } from '@/game/useGame';
import { objectives, objectiveProgress } from '@/data/objectives';
import { Modal } from './Modal';

export function Objectives({ game }: { game: Game }) {
  const [open, setOpen] = useState(false);
  const ar = game.lang === 'ar';
  const title = ar ? 'أهداف القصة' : 'Story Objectives';
  const done = objectiveProgress(game.legacyFlags, game.run?.flags ?? [], game.storyCount);
  const count = done.filter(Boolean).length;
  return (
    <>
      <button
        type="button"
        className="codex-open objectives-button"
        onClick={() => {
          game.sfx('click');
          setOpen(true);
        }}
      >
        <Compass size={17} aria-hidden />
        {title}
        <b dir="ltr">
          {count} / {objectives.length}
        </b>
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        closeLabel={game.t('close')}
        testId="dialog-objectives"
      >
        <section className="objectives" dir={ar ? 'rtl' : 'ltr'} lang={game.lang}>
          <progress aria-label={title} max={objectives.length} value={count} />
          <ol>
            {objectives.map(([key, arabic, english, hintAr, hintEn], index) => {
              const Icon = done[index] ? CircleCheck : Circle;
              return (
                <li key={key} data-done={done[index]}>
                  <Icon size={19} aria-hidden />
                  <div>
                    <strong>{ar ? arabic : english}</strong>
                    <small>{done[index] ? (ar ? 'مكتمل' : 'Completed') : ar ? hintAr : hintEn}</small>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </Modal>
    </>
  );
}
