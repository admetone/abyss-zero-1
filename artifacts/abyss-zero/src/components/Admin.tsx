import { useEffect, useRef, useState } from 'react';
import { loadCards, exportCards, saveCard, CHAPTERS } from '@/services/dataService';
import type { Card } from '@/data/cards';
import { CHARACTERS } from '@/data/characters';
import { balanced, STAT_KEYS } from '@/game/engine';
import type { Game } from '@/game/useGame';
import { inventory } from './Inventory';
import { Modal } from './Modal';

export function Admin({ game: g, onReset }: { game: Game; onReset: () => void }) {
  const [view, set] = useState<'hidden' | 'pin' | 'cards' | 'test'>('hidden');
  const [bad, error] = useState(false),
    timer = useRef<number>(0),
    ar = g.lang === 'ar';
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => {
    window.addEventListener('blur', stop);
    return () => {
      stop();
      window.removeEventListener('blur', stop);
    };
  }, []);
  return (
    <>
      <button
        type="button"
        dir="ltr"
        className="version"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          timer.current = window.setTimeout(() => {
            error(false);
            set('pin');
          }, 4000);
        }}
        onPointerCancel={stop}
        onPointerUp={stop}
        onLostPointerCapture={stop}
      >
        v2.0
      </button>
      <Modal
        open={view !== 'hidden'}
        title={view === 'pin' ? 'PIN' : ar ? 'لوحة المطور' : 'Developer'}
        onClose={() => set('hidden')}
        closeLabel={g.t('close')}
        testId="developer"
      >
        {view === 'pin' ? (
          <form
            className="editor"
            onSubmit={(e) => {
              e.preventDefault();
              const input = e.currentTarget.elements.namedItem('pin') as HTMLInputElement;
              if (input.value === '2114') set('cards');
              else {
                error(true);
                input.select();
              }
            }}
          >
            <input
              autoFocus
              name="pin"
              aria-label="PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
            />
            {bad && <p role="alert">{ar ? 'رمز غير صحيح' : 'Incorrect PIN'}</p>}
            <button className="btn btn-primary">{ar ? 'دخول' : 'Unlock'}</button>
          </form>
        ) : (
          <>
            <div className="pair mb-4">
              <button
                className={'btn ' + (view === 'cards' ? 'btn-primary' : 'btn-ghost')}
                onClick={() => set('cards')}
              >
                {ar ? 'البطاقات' : 'Cards'}
              </button>
              <button
                className={'btn ' + (view === 'test' ? 'btn-primary' : 'btn-ghost')}
                onClick={() => set('test')}
              >
                {ar ? 'اختبار' : 'Test'}
              </button>
            </div>
            {view === 'cards' ? <Editor game={g} /> : <Tests game={g} onReset={onReset} />}
          </>
        )}
      </Modal>
    </>
  );
}
function Tests({ game: g, onReset }: { game: Game; onReset: () => void }) {
  const [confirming, confirm] = useState(false);
  const ar = g.lang === 'ar',
    r = g.run && !g.run.ending ? g.run : null;
  const [day, set] = useState(String(r?.day ?? 1)),
    [stats, adjust] = useState(r?.stats ?? balanced()),
    [done, mark] = useState(false);
  const chapter = CHAPTERS.filter((c) => +day >= c.minDay).at(-1)?.id ?? 1;
  return (
    <form
      className="editor"
      onChange={() => mark(false)}
      onSubmit={(e) => {
        e.preventDefault();
        g.testRun({ day: +day, stats });
        mark(true);
      }}
    >
      <small>
        {ar ? 'تؤثر الاختبارات على الحفظ والإحصائيات الفعلية.' : 'Tests affect your live save and records.'}
      </small>
      {!r && <small>{ar ? 'سيبدأ الاختبار دورة جديدة' : 'Testing will start a new run.'}</small>}
      <label>
        {g.t('chapter')}
        <select value={chapter} onChange={(e) => set(String(CHAPTERS[+e.target.value - 1].minDay))}>
          {CHAPTERS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id} · {c.title[g.lang]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {g.t('day')}
        <input
          required
          type="number"
          min={1}
          max={Number.MAX_SAFE_INTEGER - 1}
          value={day}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {STAT_KEYS.map((k) => (
        <label key={k}>
          {g.t(k)} · {stats[k]}%
          <input
            type="range"
            min={0}
            max={100}
            value={stats[k]}
            onChange={(e) => adjust({ ...stats, [k]: +e.target.value })}
          />
        </label>
      ))}
      <button className="btn btn-primary">
        {done ? (ar ? 'تم التطبيق' : 'Applied') : ar ? 'تطبيق' : 'Apply'}
      </button>
      {(['ring', 'book', 'pact', 'vial'] as const).map((k) => {
        const has = r && (k === 'book' ? r.book : ['ready', 'ACTIVE'].includes(r[k]));
        return (
          <button
            type="button"
            key={k}
            className="btn btn-ghost"
            onClick={() =>
              g.testRun(k === 'book' ? { book: !has, reading: false } : { [k]: has ? 'absent' : 'ready' })
            }
          >
            {has ? '−' : '+'} {inventory(ar)[k].title}
          </button>
        );
      })}
      {confirming ? (
        <div role="alert">
          <p>
            {ar
              ? 'سيُحذف التقدم والدورة الحالية وكل الاكتشافات نهائياً من هذا المتصفح. ستبقى تعديلات البطاقات والإعدادات.'
              : 'Permanently erase this run, records and all discoveries in this browser? Card edits and preferences will stay.'}
          </p>
          <div className="pair">
            <button type="button" className="btn btn-ghost" onClick={() => confirm(false)}>
              {g.t('cancel')}
            </button>
            <button type="button" className="btn btn-danger" onClick={onReset}>
              {g.t('confirm')}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-danger" onClick={() => confirm(true)}>
          {ar ? 'مسح كل التقدم (اختبار من البداية)' : 'Reset All Progress (Test Fresh)'}
        </button>
      )}
    </form>
  );
}
function Editor({ game: g }: { game: Game }) {
  const ar = g.lang === 'ar',
    cards = loadCards();
  const [card, pick] = useState(cards.find((c) => c.id === g.run?.cardId) ?? cards[0]);
  const [message, say] = useState(''),
    [json, show] = useState('');
  const isNew = !cards.some((c) => c.id === card.id);
  function select(c: Card) {
    say('');
    show('');
    pick(c);
  }
  const full = () => {
    const data = exportCards();
    show(data);
    navigator.clipboard
      ?.writeText(data)
      .then(() => say(ar ? 'تم النسخ' : 'Copied'))
      .catch(() => say(ar ? 'انسخ النص أدناه' : 'Copy the text below'));
  };
  return (
    <div className="editor">
      <select
        aria-label={ar ? 'البطاقة' : 'Card'}
        value={card.id}
        onChange={(e) => select(cards.find((c) => c.id === e.target.value)!)}
      >
        {isNew && <option value={card.id}>+</option>}
        {cards.map((c) => (
          <option key={c.id} value={c.id}>
            {c.chapter} · {CHARACTERS[c.character].name[g.lang]} · {c.text[g.lang]}
          </option>
        ))}
      </select>
      <button
        className="btn btn-ghost"
        onClick={() =>
          select({
            id: 'custom_' + crypto.randomUUID(),
            character: 'lyra',
            chapter: 1,
            text: { ar: '', en: '' },
            left: { label: { ar: '', en: '' }, effects: {} },
            right: { label: { ar: '', en: '' }, effects: {} },
          })
        }
      >
        {ar ? '+ إضافة بطاقة جديدة' : '+ Add New Card'}
      </button>
      <form
        className="editor"
        key={card.id}
        onChange={() => {
          say('');
          show('');
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            val = (name: string) => String(data.get(name)).trim();
          const draft = structuredClone(card);
          draft.character = val('character');
          draft.chapter = +val('chapter');
          draft.isOneTimeStory = data.has('once');
          for (const lang of ['ar', 'en'] as const) {
            draft.text[lang] = val(lang);
            for (const side of ['left', 'right'] as const) draft[side].label[lang] = val(side + lang);
          }
          for (const side of ['left', 'right'] as const) {
            draft[side].effects = {};
            for (const k of STAT_KEYS) draft[side].effects[k] = +val(side + k);
          }
          if ([draft.text, draft.left.label, draft.right.label].some((t) => !t.en || !t.ar))
            return say(ar ? 'أكمل الحقول' : 'Fill all fields');
          try {
            saveCard(draft);
            pick(draft);
            g.updateRun({});
            say(ar ? 'تم الحفظ' : 'Saved');
          } catch {
            say(ar ? 'فشل الحفظ' : 'Save failed');
          }
        }}
      >
        <label>
          {ar ? 'الشخصية' : 'Character'}
          <select name="character" defaultValue={card.character}>
            {Object.values(CHARACTERS).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[g.lang]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {g.t('chapter')}
          <select name="chapter" defaultValue={card.chapter}>
            {CHAPTERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title[g.lang]}
              </option>
            ))}
          </select>
        </label>
        {!card.final && (
          <label>
            <input name="once" defaultChecked={card.isOneTimeStory} type="checkbox" />{' '}
            {ar ? 'مرة واحدة عبر كل الدورات' : 'One time across all runs'}
          </label>
        )}
        {(['ar', 'en'] as const).map((lang) => (
          <label key={lang}>
            {lang === 'ar' ? 'النص' : 'Story'}
            <textarea
              required
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              rows={3}
              name={lang}
              defaultValue={card.text[lang]}
            />
          </label>
        ))}
        {(['left', 'right'] as const).map((side) => (
          <fieldset key={side}>
            <legend>{side === 'left' ? (ar ? 'يسار' : 'Left') : ar ? 'يمين' : 'Right'}</legend>
            {(['ar', 'en'] as const).map((lang) => (
              <input
                key={lang}
                required
                aria-label={side + lang}
                placeholder={lang === 'ar' ? 'الخيار' : 'Choice'}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                name={side + lang}
                defaultValue={card[side].label[lang]}
              />
            ))}
            {STAT_KEYS.map((k) => (
              <label className="metric" key={k}>
                {g.t(k)}
                <input
                  dir="ltr"
                  required
                  type="number"
                  name={side + k}
                  min={-30}
                  max={30}
                  defaultValue={card[side].effects[k] ?? 0}
                />
              </label>
            ))}
          </fieldset>
        ))}
        <button className="btn btn-primary">{ar ? 'حفظ البطاقة' : 'Save card'}</button>
      </form>
      <p role="status">{message}</p>
      <button className="btn btn-ghost" onClick={full}>
        {ar ? 'تصدير / نسخ JSON كاملاً' : 'Export/Copy Full JSON'}
      </button>
      {json && (
        <>
          <textarea dir="ltr" readOnly value={json} onFocus={(e) => e.target.select()} />
          <a
            download="abyss-cards.json"
            href={'data:application/json;charset=utf-8,' + encodeURIComponent(json)}
          >
            {ar ? 'تنزيل' : 'Download JSON'}
          </a>
        </>
      )}
    </div>
  );
}
