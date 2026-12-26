import { useState } from 'react';
import { BookUser, UserRound } from 'lucide-react';
import { CHARACTERS } from '@/data/characters';
import type { Game } from '@/game/useGame';
import { Modal } from './Modal';
import { Portrait } from './Portrait';
export function Codex({ game: g }: { game: Game }) {
  const [open, set] = useState(false),
    ar = g.lang === 'ar',
    title = ar ? 'التقدم والشخصيات' : 'Progress & Codex';
  return (
    <>
      <button className="codex-open" onClick={() => set(true)}>
        <BookUser size={17} />
        {title}
        <b dir="ltr">{g.met.length} / 15</b>
      </button>
      <Modal open={open} title={title} onClose={() => set(false)} closeLabel={g.t('close')} testId="codex">
        {[
          [ar ? 'أطول مدة بقاء' : 'Highest days survived', g.best],
          [ar ? 'عدد المحاولات / الوفيات' : 'Runs / Deaths', `${g.runNumber} / ${g.deaths}`],
          [ar ? 'إجمالي البطاقات الممررة' : 'Cards swiped', g.swipes],
          [g.t('endingsUnlocked'), `${g.storyCount} / 6`],
          [ar ? 'الشخصيات المكتشفة' : 'Characters discovered', `${g.met.length} / 15`],
        ].map(([label, value]) => (
          <div key={label} className="metric">
            {label}
            <b dir="ltr">{value}</b>
          </div>
        ))}
        <div className="roster">
          {Object.values(CHARACTERS).map((c) => (
            <div key={c.id}>
              {g.met.includes(c.id) ? (
                <>
                  <Portrait id={c.id} lang={g.lang} />
                  <strong>{c.name[g.lang]}</strong>
                  <small>{c.role[g.lang]}</small>
                </>
              ) : (
                <>
                  <UserRound size={49} fill="currentColor" />
                  ???
                </>
              )}
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}
