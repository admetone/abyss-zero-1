/*
 * Story data. Add cards (target: 100+) by appending to CARDS.
 *
 * id            unique string
 * character     key in characters.js
 * chapter       1-4; the card appears once that chapter has started
 * minDay        optional; earliest day
 * requiredFlag  optional; card appears only if the flag is set
 * setsFlag      optional; set when either choice is taken (or put it on one choice)
 * isOneTimeStory  permanently retired on play
 * left / right  { label, effects: { oxygen, order, resources, sanity }, setsFlag? }
 *
 * Flags starting with "legacy:" survive death and carry into later runs.
 */
export const CHAPTERS = [
  { id: 1, minDay: 1, title: { ar: 'البقاء في الظلام', en: 'Survival in the Dark' } },
  { id: 2, minDay: 26, title: { ar: 'همسات خلف الزجاج', en: 'Whispers Beyond the Glass' } },
  { id: 3, minDay: 51, title: { ar: 'كذبة السطح', en: 'The Surface Lie' } },
  { id: 4, minDay: 81, title: { ar: 'حساب الأعماق', en: 'Abyssal Reckoning' } },
];

import { events } from './events.js';
export const CARDS = [
  {
    id: 'lyra_filters',
    character: 'lyra',
    chapter: 1,
    text: {
      ar: 'مرشحات الهواء تختنق بالطحالب. أستطيع تنظيفها، لكن ذلك يستهلك مخزون المياه العذبة.',
      en: 'The air filters are choking on algae. I can flush them, but it will drain our fresh water.',
    },
    left: { label: { ar: 'وفّري الماء', en: 'Save the water' }, effects: { oxygen: -14, resources: 6 } },
    right: { label: { ar: 'نظّفي المرشحات', en: 'Flush them' }, effects: { oxygen: 14, resources: -12 } },
  },
  {
    id: 'marcus_curfew',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'شجار في قاعة الطعام. امنحني حظر تجول ليلياً ولن يتكرر الأمر.',
      en: 'A brawl broke out in the mess hall. Give me a night curfew and it will not happen again.',
    },
    left: { label: { ar: 'لا حظر تجول', en: 'No curfew' }, effects: { order: -12, sanity: 8 } },
    right: {
      label: { ar: 'افرض الحظر', en: 'Impose it' },
      effects: { order: 14, sanity: -10 },
      setsFlag: 'curfew',
    },
  },
  {
    id: 'noah_vigil',
    character: 'noah',
    chapter: 1,
    text: {
      ar: 'الأعماق تنادينا. دعني أقيم سهرة إنصات عند النافذة الكبرى.',
      en: 'The deep is calling us. Let me hold a listening vigil at the great window.',
    },
    left: {
      label: { ar: 'عودوا للعمل', en: 'Back to work' },
      effects: { sanity: -10, order: 6, resources: 6 },
    },
    right: {
      label: { ar: 'أقم السهرة', en: 'Hold the vigil' },
      effects: { sanity: 14, order: -8 },
      setsFlag: 'vigil',
    },
  },
  {
    id: 'lyra_specimen',
    character: 'lyra',
    chapter: 1,
    once: true,
    text: {
      ar: 'التقطنا كائناً مضيئاً لم يره بشر من قبل. أريد إبقاءه حياً في المختبر.',
      en: 'We caught a glowing organism no human has ever seen. I want to keep it alive in the lab.',
    },
    left: { label: { ar: 'أعيديه للبحر', en: 'Release it' }, effects: { sanity: -6, order: -6 } },
    right: {
      label: { ar: 'احتفظي به', en: 'Keep it' },
      effects: { oxygen: -8, sanity: 8 },
      setsFlag: 'specimen',
    },
  },
  {
    id: 'marcus_rations',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'المخازن تتناقص. أقترح تقليص الحصص، ورجالي سيتولون التوزيع.',
      en: 'Stores are thinning. I propose smaller rations, handed out by my guards.',
    },
    left: { label: { ar: 'حصص كاملة', en: 'Full rations' }, effects: { resources: -14, sanity: 10 } },
    right: {
      label: { ar: 'قلّص الحصص', en: 'Cut rations' },
      effects: { resources: 14, sanity: -10, order: -6 },
    },
  },
  {
    id: 'lyra_reactor',
    character: 'lyra',
    chapter: 1,
    minDay: 4,
    text: {
      ar: 'يمكنني دفع المفاعل فوق طاقته. أكسجين ودفء أكثر، إن صمدت اللحامات.',
      en: 'I can push the reactor past its rating. More air and heat, if the welds hold.',
    },
    left: { label: { ar: 'خطر جداً', en: 'Too risky' }, effects: { oxygen: -10, order: -6 } },
    right: {
      label: { ar: 'ارفعي الطاقة', en: 'Overclock it' },
      effects: { oxygen: 18, resources: -6, sanity: -5 },
    },
  },
  {
    id: 'noah_harvest',
    character: 'noah',
    chapter: 1,
    minDay: 3,
    text: {
      ar: 'رأيت في المنام حقول فطر دافئة قرب الفتحات الحرارية. أرسل أتباعي ليحصدوها.',
      en: 'I dreamed of warm fungus fields by the thermal vents. Send my followers to harvest them.',
    },
    left: { label: { ar: 'مجرد حلم', en: 'Only a dream' }, effects: { sanity: -8, order: 6 } },
    right: { label: { ar: 'أرسلهم', en: 'Send them' }, effects: { resources: 16, oxygen: -10, sanity: 5 } },
  },
  {
    id: 'lyra_bloom',
    character: 'lyra',
    chapter: 1,
    minDay: 6,
    requiredFlag: 'specimen',
    once: true,
    text: {
      ar: 'الكائن تكاثر! إنه ينتج الأكسجين، لكن الطاقم يقول إنه يهمس ليلاً.',
      en: 'The organism has multiplied! It produces oxygen, but the crew says it whispers at night.',
    },
    left: { label: { ar: 'أحرقيه', en: 'Burn it' }, effects: { oxygen: -10, sanity: 8 } },
    right: {
      label: { ar: 'ازرعيه', en: 'Cultivate it' },
      effects: { oxygen: 18, sanity: -14 },
      setsFlag: 'legacy:bloom',
    },
  },
  {
    id: 'marcus_underground',
    character: 'marcus',
    chapter: 1,
    minDay: 5,
    requiredFlag: 'curfew',
    once: true,
    text: {
      ar: 'ضبطنا اجتماعاً سرياً يخرق حظر التجول. أأعتقلهم أم أنصت إليهم؟',
      en: 'We found a secret meeting breaking curfew. Do I arrest them, or do we hear them out?',
    },
    left: { label: { ar: 'أنصت إليهم', en: 'Hear them out' }, effects: { order: -10, sanity: 12 } },
    right: { label: { ar: 'اعتقلهم', en: 'Arrest them' }, effects: { order: 16, sanity: -12 } },
  },
  {
    id: 'noah_predecessor',
    character: 'noah',
    chapter: 1,
    minDay: 2,
    requiredFlag: 'prior:legacy:bloom',
    once: true,
    text: {
      ar: 'المشرف الذي سبقك زرع النور في المختبر. إنه ما زال هناك، ويتذكر اسمك.',
      en: 'The overseer before you planted the light in the lab. It is still there, and it remembers your name.',
    },
    left: { label: { ar: 'أغلق المختبر', en: 'Seal the lab' }, effects: { oxygen: -12, order: 8 } },
    right: { label: { ar: 'خذني إليه', en: 'Take me to it' }, effects: { sanity: -10, oxygen: 14 } },
  },
  {
    id: 's3_welcome',
    character: 'echo',
    chapter: 1,
    isOneTimeStory: true,
    opening: true,
    setsFlag: 'awakened',
    text: {
      ar: "أهلاً بك أيها المُشرف الجديد. سلفك مات قبل 14 دقيقة بسبب 'فشل في الضغط'. هل تقرأ سجل وفاته أم تبدأ فوراً؟",
      en: "Welcome, new Overseer. Your predecessor died 14 minutes ago due to 'pressure failure'. Read his death log or start immediately?",
    },
    left: {
      label: { ar: 'ابدأ العمل فوراً', en: 'Start immediately' },
      effects: { order: 5, resources: 5, sanity: 5 },
    },
    right: {
      label: { ar: 'اقرأ السجل السري', en: 'Read secret log' },
      effects: { order: -5, sanity: -10 },
      setsFlag: 'read_death_log',
    },
  },
  {
    id: 's3_reactor',
    character: 'lyra',
    chapter: 1,
    text: {
      ar: 'المفاعل النووي يسخن بسرعة. يمكننا تبريده بضخ مياه المحيط المتجمدة، لكن ذلك سيقطع التدفئة عن السكان.',
      en: 'The nuclear reactor is overheating. We can cool it with freezing ocean water, but it will cut heating to residents.',
    },
    left: {
      label: { ar: 'أبقِ التدفئة للسكان', en: 'Keep heating on' },
      effects: { oxygen: -15, sanity: 10 },
    },
    right: {
      label: { ar: 'برّد المفاعل فوراً', en: 'Cool the reactor' },
      effects: { oxygen: 15, order: -5, sanity: -10 },
    },
  },
  {
    id: 's3_thieves',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'ضبطنا عمالاً يسرقون معلبات الطعام. الشعب جائع، لكن التساهل سيشجع الفوضى.',
      en: 'We caught workers stealing canned food. People are hungry, but leniency breeds chaos.',
    },
    left: {
      label: { ar: 'اعفُ عنهم ووزع الطعام', en: 'Pardon & share food' },
      effects: { order: -15, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'اسجنهم في الزنازين', en: 'Lock them up' },
      effects: { order: 15, resources: 10, sanity: -15 },
    },
  },
  {
    id: 's3_knocking',
    character: 'noah',
    chapter: 1,
    isOneTimeStory: true,
    text: {
      ar: 'في الليل نسمع طرقاً منتظماً على الزجاج الخارجي من عمق 4000 متر. البحر يحاول التحدث إلينا!',
      en: 'At night we hear rhythmic knocking on the outer glass from 4,000 meters deep. The sea is trying to speak!',
    },
    left: {
      label: { ar: 'مجرد تيارات مائية، اصمت', en: 'Just currents, silence' },
      effects: { order: 10, sanity: -5 },
    },
    right: {
      label: { ar: 'سجّل هذه الأصوات سراً', en: 'Record sounds secretly' },
      effects: { oxygen: -5, order: -5, sanity: -10 },
      setsFlag: 'recorded_knocks',
    },
  },
  {
    id: 's3_rash',
    character: 'sara',
    chapter: 1,
    text: {
      ar: 'ظهر طفح جلدي غريب بين عمال محطة المياه. قد يكون وباءً جديداً أو نقص فيتامينات الشمس.',
      en: 'A strange rash appeared among water-station workers. It could be a new plague or vitamin D deficiency.',
    },
    left: {
      label: { ar: 'افتح مخزون الأدوية', en: 'Open medical stocks' },
      effects: { resources: -15, sanity: 15 },
    },
    right: {
      label: { ar: 'اعزل المصابين بالقوة', en: 'Quarantine by force' },
      effects: { order: 10, resources: 5, sanity: -15 },
    },
  },
  {
    id: 's3_crack',
    character: 'kael',
    chapter: 1,
    text: {
      ar: 'رصدت شرخاً شعرياً في قبة القطاع الغربي. إصلاحه يتطلب قطع الأكسجين عن القطاع لـ 6 ساعات.',
      en: 'I spotted a hairline crack in the West Sector glass. Repairing it requires cutting oxygen there for 6 hours.',
    },
    left: {
      label: { ar: 'أغلق الأكسجين وأصلحه', en: 'Cut O2 and repair' },
      effects: { oxygen: -15, order: -5, resources: 10, sanity: -10 },
    },
    right: {
      label: { ar: 'دعّمه بصفائح حديدية', en: 'Reinforce with steel' },
      effects: { oxygen: 10, resources: -15, sanity: 5 },
    },
  },
  {
    id: 's3_ring',
    character: 'silas',
    chapter: 1,
    isOneTimeStory: true,
    text: {
      ar: "لدي بضاعة مهربة من سفينة غارقة.. 'خاتم ساحرة البحر'، يقال إنه ينقذ حامله من الغرق في الأعماق.",
      en: "I smuggled something from a sunken wreck.. the 'Sea Witch's Ring'. Legends say it saves its bearer from drowning.",
    },
    left: {
      label: { ar: 'صادره باسم القانون', en: 'Confiscate by law' },
      effects: { order: 15, resources: -10 },
      item: 'ring',
    },
    right: {
      label: { ar: 'اشتره بمخزون الغذاء', en: 'Buy with food rations' },
      effects: { order: -5, resources: -20, sanity: 5 },
      item: 'ring',
    },
  },
  {
    id: 's3_dive',
    character: 'mira',
    chapter: 1,
    text: {
      ar: 'أحتاج للخروج ببدلة الغوص لتنظيف توربينات الأكسجين الخارجية من الطحالب. الرؤية شبه معدومة.',
      en: 'I need to dive outside to clear giant algae from the oxygen turbines. Visibility is near zero.',
    },
    left: {
      label: { ar: 'ارفض، الخطر كبير', en: 'Deny, too dangerous' },
      effects: { oxygen: -15, sanity: 5 },
    },
    right: {
      label: { ar: 'اسمح لها بالمهمة', en: 'Approve the dive' },
      effects: { oxygen: 20, resources: -5, sanity: -5 },
    },
  },
  {
    id: 's3_sky',
    character: 'mora',
    chapter: 1,
    text: {
      ar: 'الأطفال في الملاجئ بدأوا ينسون شكل السماء والشمس. الحزن يقتل أرواحهم ببطء.',
      en: 'Children in the shelters are forgetting what the sky and sun look like. Sadness is slowly killing their spirits.',
    },
    left: {
      label: { ar: 'شغّل شاشات السماء الوهمية', en: 'Run fake sky screens' },
      effects: { oxygen: -10, resources: -5, sanity: 15 },
    },
    right: {
      label: { ar: 'وفّر الطاقة للمصانع', en: 'Save power for factories' },
      effects: { oxygen: 10, resources: 10, sanity: -15 },
    },
  },
  {
    id: 's3_minisub',
    character: 'vance',
    chapter: 1,
    text: {
      ar: 'غواصة الاستكشاف الصغيرة جاهزة. يمكننا إرسالها لقاع الخندق المجاور للبحث عن معادن نادرة.',
      en: 'The mini-sub is ready. We can send it to the nearby trench to scavenge for rare minerals.',
    },
    left: {
      label: { ar: 'أرسلها فوراً', en: 'Launch expedition' },
      effects: { oxygen: -10, resources: 20, sanity: -5 },
    },
    right: {
      label: { ar: 'أبقها لحالات الطوارئ', en: 'Keep for emergencies' },
      effects: { oxygen: 5, order: 10, resources: -10 },
    },
  },
  {
    id: 's3_pattern',
    character: 'elena',
    chapter: 1,
    isOneTimeStory: true,
    requiredFlag: 'read_death_log',
    text: {
      ar: 'وجدت في الأرشيف أن آخر 5 مشرفين ماتوا جميعاً في نفس اليوم من الشهر! هناك نمط يتكرر هنا.',
      en: 'I found in the archives that the last 5 Overseers all died on the exact same day of the month! A dark pattern repeats.',
    },
    left: { label: { ar: 'أحرق هذه الوثائق', en: 'Burn these records' }, effects: { order: 10, sanity: 5 } },
    right: {
      label: { ar: 'ابحث عن أسمائهم', en: 'Investigate their names' },
      effects: { order: -10, sanity: -15 },
      setsFlag: 'knows_cycle',
    },
  },
  {
    id: 's3_sonar',
    character: 'thorne',
    chapter: 1,
    text: {
      ar: 'السونار يرصد أجساماً ضخمة تسبح حول القبة. يجب أن نشحن طوربيدات الدفاع الصوتي.',
      en: 'Sonar detects massive shapes circling the dome. We must charge the sonic defense torpedoes.',
    },
    left: {
      label: { ar: 'اشحن الأسلحة فوراً', en: 'Charge weapons now' },
      effects: { oxygen: -15, order: 15, resources: -10 },
    },
    right: {
      label: { ar: 'أطفئ الأضواء واختبئ', en: 'Lights out & hide' },
      effects: { oxygen: 10, order: -10, sanity: -15 },
    },
  },
  {
    id: 's3_algae',
    character: 'aris',
    chapter: 1,
    text: {
      ar: 'عيّنات الطحالب المضيئة تنتج أكسجيناً نقياً بكميات هائلة، لكن رائحتها تسبب الهلوسة.',
      en: 'Bioluminescent algae samples produce huge amounts of pure oxygen, but their spores cause hallucinations.',
    },
    left: {
      label: { ar: 'ازرعها في كل مكان', en: 'Grow them everywhere' },
      effects: { oxygen: 20, resources: 5, sanity: -20 },
    },
    right: {
      label: { ar: 'أتلف العيّنات فوراً', en: 'Destroy the samples' },
      effects: { oxygen: -10, order: 5, resources: -5, sanity: 10 },
    },
  },
  ...events,
];
