import { Objectives } from './Objectives';
import { Admin } from './Admin';
import { useState } from 'react';
import type { useGame } from '@/game/useGame';
import { Modal } from './Modal';

interface SettingsDialogProps {
  game: ReturnType<typeof useGame>;
  open: boolean;
  onClose: () => void;
  /** Present only while there is a menu to go back to. */
  onMenu?: () => void;
  onReset: () => void;
}

export function SettingsDialog({ game, open, onClose, onMenu, onReset }: SettingsDialogProps) {
  const { t, lang, sound, showIntro } = game;
  const [asking, setAsking] = useState(false);
  const close = () => {
    setAsking(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t('settings')} closeLabel={t('close')} testId="dialog-settings">
      <div className="setting">
        <span id="setting-language">{t('language')}</span>
        <div className="segment" role="group" aria-labelledby="setting-language">
          <button
            type="button"
            lang="ar"
            aria-pressed={lang === 'ar'}
            onClick={() => game.setLang('ar')}
            data-testid="button-lang-ar"
          >
            {t('langAr')}
          </button>
          <button
            type="button"
            lang="en"
            aria-pressed={lang === 'en'}
            onClick={() => game.setLang('en')}
            data-testid="button-lang-en"
          >
            {t('langEn')}
          </button>
        </div>
      </div>
      <div className="setting">
        <span>{t('sound')}</span>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-checked={sound}
          aria-label={t('sound')}
          onClick={game.toggleSound}
          data-testid="switch-sound"
        >
          <span>{t(sound ? 'on' : 'off')}</span>
          <i aria-hidden="true" />
        </button>
      </div>
      <div className="setting">
        <span>{t('showIntro')}</span>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-checked={showIntro}
          aria-label={t('showIntro')}
          onClick={game.toggleIntro}
          data-testid="switch-intro"
        >
          <span>{t(showIntro ? 'on' : 'off')}</span>
          <i aria-hidden="true" />
        </button>
      </div>
      <Objectives game={game} />
      <div className="reset">
        {asking ? (
          <div role="alert">
            <p>{t('resetConfirm')}</p>
            <div className="pair">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setAsking(false)}
                autoFocus
                data-testid="button-reset-cancel"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setAsking(false);
                  onReset();
                }}
                data-testid="button-reset-confirm"
              >
                {t('confirm')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="reset-link"
            onClick={() => setAsking(true)}
            data-testid="button-reset"
          >
            {t('resetProgress')}
          </button>
        )}
      </div>
      {onMenu && (
        <button type="button" className="btn btn-ghost" onClick={onMenu} data-testid="button-settings-menu">
          {t('mainMenu')}
        </button>
      )}
      {open && (
        <Admin
          game={game}
          onReset={() => {
            setAsking(false);
            onReset();
          }}
        />
      )}
    </Modal>
  );
}
