import { Gem, Handshake, BookOpen } from 'lucide-react';
import { useState } from 'react';
import type { Game } from '@/game/useGame';
import { Modal } from './Modal';
export function inventory(ar: boolean) {
  return {
    ring: {
      Icon: Gem,
      title: ar ? 'خاتم ساحرة البحر' : 'Sea Witch’s Ring',
      desc: ar
        ? 'قد يعرضه سيلاس أو ميرا. ينقذك مرة من الغرق أو نفاد الأكسجين ويعيد كل المؤشرات إلى 50٪.'
        : 'Silas or Mira may offer it. Once, it saves you from a fall or zero oxygen and restores all levels to 50%.',
    },
    pact: {
      Icon: Handshake,
      title: ar ? 'ميثاق الثلاثة الغامضين' : 'Pact of the Three',
      desc: ar
        ? 'يأخذ المبعوث مواطناً وتخسر 25 نقطة معنويات فوراً. يعيد الميثاق الأمن إلى 50٪ عند انهياره أو طغيانه مرة واحدة.'
        : 'The Envoy takes a citizen. Lose 25 morale immediately. Once, the Three restore order to 50% at either extreme.',
    },
    book: {
      Icon: BookOpen,
      title: ar ? 'كتاب العرافة الأسود' : 'The Black Grimoire',
      desc: ar
        ? 'تملكه إيلينا. فعّله لعرض اتجاه التأثير وقوته أثناء السحب لهذه البطاقة.'
        : 'Elena guards this book. Toggle it to see direction and strength while dragging this card.',
    },
  };
}
export function Inventory({ game: g, onOpen }: { game: Game; onOpen: (b: boolean) => void }) {
  const [selected, set] = useState<'ring' | 'pact' | 'book' | null>(null),
    ar = g.lang === 'ar',
    items = inventory(ar),
    r = g.run!;
  function open(item: typeof selected) {
    set(item);
    onOpen(!!item);
  }
  const status = {
    ready: ar ? 'جاهز' : 'Ready',
    absent: ar ? 'مفقود' : 'Missing',
    ACTIVE: ar ? 'نشط' : 'Active',
    USED: ar ? 'مستخدم' : 'Used',
    consumed: ar ? 'مستهلك' : 'Consumed',
  };
  return (
    <div className="inventory">
      {(['ring', 'pact', 'book'] as const).map((k) => {
        const { Icon, title } = items[k];
        const state = k === 'book' ? (r.reading ? 'ACTIVE' : r.book ? 'ready' : 'absent') : r[k];
        return (
          <button
            key={k}
            title={title}
            aria-label={title + ' ' + status[state]}
            data-state={state}
            onClick={() => {
              if (k === 'book' && r.book) g.updateRun({ reading: !r.reading });
              else open(k);
            }}
          >
            <Icon size={18} />
            <span>
              {
                (ar
                  ? { ring: 'الخاتم', book: 'الكتاب', pact: 'الميثاق' }
                  : { ring: 'Ring', book: 'Grimoire', pact: 'Pact' })[k]
              }
              <small className="block">{status[state]}</small>
            </span>
          </button>
        );
      })}
      {selected && (
        <Modal
          open
          title={items[selected].title}
          closeLabel={g.t('close')}
          onClose={() => open(null)}
          testId="artifact"
        >
          <p>{items[selected].desc}</p>
          {selected === 'pact' && r.pact === 'absent' && (
            <button className="btn btn-ghost mt-4" onClick={() => g.updateRun({ pact: 'ready' })}>
              {ar ? 'مشاهدة إعلان (محاكاة)' : 'Watch Ad (simulated)'}
            </button>
          )}
          {selected === 'pact' && r.pact === 'ready' && (
            <button
              className="btn btn-danger mt-4"
              onClick={() => {
                open(null);
                g.invoke();
              }}
            >
              {ar ? 'تفعيل الميثاق (−25)' : 'Activate pact (−25)'}
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
export function Intervention({ game: g }: { game: Game }) {
  const n = g.run?.notice,
    ar = g.lang === 'ar';
  if (!n) return null;
  const { title, Icon } = inventory(ar)[n === 'ring' ? 'ring' : 'pact'];
  const close = () => g.updateRun({ notice: undefined });
  return (
    <Modal open title={title} closeLabel={g.t('close')} onClose={close} testId="intervention">
      <div className="rescue">
        <Icon size={52} />
        <p>
          {n === 'ring'
            ? ar
              ? 'عفت عنك مخلوقات الأعماق وأعادتك للقبة. استعاد كل مؤشر 50٪ وابتلع البحر خاتمك.'
              : 'The creatures spare you and carry you back to the dome. All levels return to 50%. The sea claims your ring.'
            : n === 'activated'
              ? ar
                ? 'أخذ المبعوث مواطناً. انخفضت المعنويات 25 نقطة. الميثاق نشط.'
                : 'The Envoy takes a citizen. Morale falls 25 points. The pact is active.'
              : ar
                ? 'تدخل الثلاثة. عاد الأمن إلى 50٪ وانتهى الميثاق.'
                : 'The Three intervene. Order returns to 50%. The pact expires.'}
        </p>
        <button className="btn btn-primary" onClick={close}>
          {g.t('continueRun')}
        </button>
      </div>
    </Modal>
  );
}
