import type { Card, StatKey } from './cards';

// Emergency work orders, separate from the authored deck and its editor/export.
// Each decision pairs two competing jobs. No pair can occur twice in a run.
const jobs: Record<StatKey, string[][]> = {
  oxygen: [
    ['سدّ شق الخزان', 'Seal the tank crack'],
    ['تنظيف مرشحات الهواء', 'Clean the air filters'],
    ['تشغيل مزرعة الطحالب', 'Power the algae farm'],
    ['فتح فتحات التهوية', 'Open the air vents'],
    ['شحن أسطوانات الغوص', 'Refill diving tanks'],
    ['تبديل صمام الضغط', 'Replace the pressure valve'],
    ['إصلاح مضخة الهواء', 'Repair the air pump'],
    ['فحص أنابيب التنفس', 'Inspect breathing lines'],
  ],
  order: [
    ['تأمين المخازن', 'Secure the stores'],
    ['تدريب الحراس', 'Train the guards'],
    ['ترميم بوابة الحجز', 'Fix the holding gate'],
    ['تركيب كاميرات الرصيف', 'Install dock cameras'],
    ['مرافقة قافلة الغذاء', 'Escort the food convoy'],
    ['تفتيش سوق الخردة', 'Inspect the scrap market'],
    ['فحص هويات الطاقم', 'Check crew IDs'],
    ['مراقبة أنفاق الخدمة', 'Patrol service tunnels'],
  ],
  resources: [
    ['حصاد الفطر', 'Harvest mushrooms'],
    ['انتشال شحنة نحاس', 'Salvage copper'],
    ['ترميم شباك الصيد', 'Mend fishing nets'],
    ['تدوير البطاريات', 'Recycle batteries'],
    ['إصلاح مبرد الطعام', 'Repair the food chiller'],
    ['جمع مياه التكثيف', 'Collect condensation'],
    ['طحن الحبوب', 'Mill the grain'],
    ['تفكيك حطام المسبار', 'Strip the broken probe'],
  ],
  sanity: [
    ['إضاءة حديقة القبة', 'Light the dome garden'],
    ['بث رسائل العائلات', 'Broadcast family messages'],
    ['تنظيم حفل موسيقي', 'Hold a concert'],
    ['عزل ضجيج المهاجع', 'Soundproof the bunks'],
    ['افتتاح قاعة اللعب', 'Open the playroom'],
    ['إحياء ذكرى الغرقى', 'Honor the drowned'],
    ['استعادة تسجيلات المطر', 'Restore the rain tapes'],
    ['تشغيل شمس صناعية', 'Power the artificial sun'],
  ],
};
const reports = [
  [
    'lyra',
    'لم يبقَ قبل انقطاع التيار وقت إلا لمهمة واحدة. ماذا ننجز؟',
    'One job before the blackout. Which do we finish?',
  ],
  [
    'marcus',
    'فريقان يطلبان آخر عربة نقل. أين أرسلها؟',
    'Two teams need the last cart. Where should I send it?',
  ],
  [
    'sara',
    'نصف الطاقم في الحجر. أي مهمة لا تحتمل التأجيل؟',
    'Half our crew is in quarantine. Which job cannot wait?',
  ],
  ['kael', 'المصعد يعمل لرحلة واحدة فقط. أي فريق يصعد؟', 'The lift has one trip left. Which team goes up?'],
  [
    'echo',
    'تعارض في جدول الصيانة. حدّد أولوية هذه الوردية.',
    'Scheduling conflict. Select this shift’s priority.',
  ],
  [
    'mora',
    'المتطوعون ينتظرون عند البوابة. أين نحتاجهم أكثر؟',
    'Volunteers are waiting at the gate. Where do we need them most?',
  ],
  [
    'lyra',
    'روبوت الخدمة الأخير جاهز. ماذا أبرمج له؟',
    'Our last service bot is ready. What should I program it to do?',
  ],
  [
    'marcus',
    'سنغلق الممر عند جرس الإنذار. أي مهمة نبدأ بها؟',
    'We seal the passage at the alarm. Which task comes first?',
  ],
];
const keys = Object.keys(jobs) as StatKey[];
export const reserveCards: Card[] = [];
for (const [i, a] of keys.entries())
  for (const [j, b] of keys.entries()) {
    if (j <= i) continue;
    for (let n = 0; n < 16; n++) {
      const x = n % 8,
        y = (n + i + j + Math.floor(n / 8)) % 8;
      const [character, ar, en] = reports[(n + 2 * i + 3 * j) % 8];
      const choice = (key: StatKey, index: number, other: StatKey) => {
        const [ar, en] = jobs[key][index];
        return { label: { ar, en }, effects: { [key]: 5, [other]: -5 } };
      };
      reserveCards.push({
        id: `shift_${a}_${x}_${b}_${y}`,
        chapter: 1,
        character,
        text: {
          ar: `${ar} ${jobs[a][x][0]} أم ${jobs[b][y][0]}؟`,
          en: `${en} ${jobs[a][x][1]} or ${jobs[b][y][1].toLowerCase()}?`,
        },
        left: choice(a, x, b),
        right: choice(b, y, a),
      });
    }
  }
export const reserveById = new Map(reserveCards.map((c) => [c.id, c]));
