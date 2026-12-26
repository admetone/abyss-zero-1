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
  ...events,
];
