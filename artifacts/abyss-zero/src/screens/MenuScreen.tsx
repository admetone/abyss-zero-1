import { Objectives } from '@/components/Objectives';
import { Codex } from '@/components/Codex';
import { useState } from 'react';
import { storyIds } from '@/data/endings';
import type { useGame } from '@/game/useGame';
import { EndingsDialog } from '@/components/EndingsDialog';
import { Modal } from '@/components/Modal';

interface MenuScreenProps {
  game: ReturnType<typeof useGame>;
  onPlay: () => void;
}

const ALL_ENDINGS = storyIds;

export function MenuScreen({ game, onPlay }: MenuScreenProps) {
  const { t, run, best, endings, runNumber } = game;
  const [log, setLog] = useState(false);
  const [asking, setAsking] = useState(false);
  const active = run && !run.ending ? run : null;

  const start = () => {
    game.startRun();
    onPlay();
  };

  return (
    <main className="screen">
      <div className="menu-title">
        <h1 className="display" data-testid="text-title">
          {t('title')
            .split(' ')
            .map((word) => (
              <span key={word}>{word} </span>
            ))}
        </h1>
        <p>{t('tagline')}</p>
      </div>

      <div className="menu-foot">
        <div className="menu-guides">
          <Objectives game={game} />
          <Codex game={game} />
        </div>
        <div className="menu-record">
          <div>
            <small>{t('bestRecord')}</small>
            <strong className="num" data-testid="text-best">
              {best}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => {
              game.sfx('click');
              setLog(true);
            }}
            data-testid="button-endings"
          >
            <span>
              <small>{t('endingsUnlocked')}</small>
              <strong className="num" dir="ltr" data-testid="text-endings-count">
                {game.storyCount}/{ALL_ENDINGS.length}
              </strong>
            </span>
            <span className="pips" aria-hidden="true">
              {ALL_ENDINGS.map((id) => (
                <i key={id} data-on={endings.includes(id)} />
              ))}
            </span>
          </button>
        </div>

        {active ? (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                game.sfx('click');
                onPlay();
              }}
              data-testid="button-continue"
            >
              <span>{t('continueRun')}</span>
              <span className="font-normal">
                {t('overseer')} {runNumber}, {t('day')} {active.day}
              </span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setAsking(true)}
              data-testid="button-new-run"
            >
              {t('newRun')}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={start} data-testid="button-new-run">
            {t('newRun')}
          </button>
        )}
      </div>

      <EndingsDialog game={game} open={log} onClose={() => setLog(false)} />
      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={t('newRun')}
        closeLabel={t('close')}
        testId="dialog-new-run"
      >
        <p>{t('newRunConfirm')}</p>
        <div className="pair">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setAsking(false)}
            data-testid="button-new-run-cancel"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={start}
            data-testid="button-new-run-confirm"
          >
            {t('startOver')}
          </button>
        </div>
      </Modal>
    </main>
  );
}
