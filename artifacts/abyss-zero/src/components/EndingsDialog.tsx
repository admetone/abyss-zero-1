import { useState } from 'react';
import { storyIds, ENDINGS, type EndingId } from '@/data/endings';
import { STAT_KEYS } from '@/game/engine';
import type { useGame } from '@/game/useGame';
import { Modal } from './Modal';
import { STAT_ICONS } from './Tank';

interface EndingsDialogProps {
  game: ReturnType<typeof useGame>;
  open: boolean;
  onClose: () => void;
}

/** One row per tank: how it ends when it runs dry, and when it overflows. */
export function EndingsDialog({ game, open, onClose }: EndingsDialogProps) {
  const { t, lang, endings } = game;
  const [picked, setPicked] = useState<EndingId | null>(null);
  const shown = picked && endings.includes(picked) ? picked : null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('endingsUnlocked')}
      closeLabel={t('close')}
      testId="dialog-endings"
    >
      {[0, 3].map((i) => (
        <section className="archive" key={i}>
          <h3>
            {i
              ? lang === 'ar'
                ? 'نهايات سرية'
                : 'Secret endings'
              : lang === 'ar'
                ? 'نهايات القصة'
                : 'Main endings'}
          </h3>
          {storyIds.slice(i, i + 3).map((id, j) =>
            endings.includes(id) ? (
              <details key={id}>
                <summary>
                  {i + j + 1} · {ENDINGS[id].title[lang]}
                </summary>
                {ENDINGS[id].text[lang]}
              </details>
            ) : (
              <p className="py-2 text-sm" key={id}>
                {i + j + 1} · {t('locked')}
              </p>
            ),
          )}
        </section>
      ))}
      <details className="archive">
        <summary>{lang === 'ar' ? 'سجل الوفيات' : 'Death log'}</summary>
        <div className="log-head">
          <span />
          <span>{t('drained')}</span>
          <span>{t('flooded')}</span>
        </div>
        {STAT_KEYS.map((key) => {
          const Icon = STAT_ICONS[key];
          return (
            <div className="log-row" key={key}>
              <Icon size={23} strokeWidth={1.6} role="img" aria-label={t(key)} />
              {(['low', 'high'] as const).map((end) => {
                const id: EndingId = `${key}_${end}`;
                const found = endings.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className="log-cell"
                    disabled={!found}
                    aria-pressed={shown === id}
                    onClick={() => {
                      game.sfx('click');
                      setPicked(id);
                    }}
                    data-testid={`button-ending-${id}`}
                  >
                    {found ? ENDINGS[id].title[lang] : t('locked')}
                  </button>
                );
              })}
            </div>
          );
        })}
        <p className="log-text" aria-live="polite" data-testid="text-ending-detail">
          {shown ? ENDINGS[shown].text[lang] : t('endingsHint')}
        </p>
        {endings.includes('ocean') && (
          <p>
            {ENDINGS.ocean.title[lang]} · {ENDINGS.ocean.text[lang]}
          </p>
        )}
      </details>
    </Modal>
  );
}
