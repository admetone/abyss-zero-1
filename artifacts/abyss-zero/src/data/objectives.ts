export const objectives = [
  [
    'read_death_log',
    'اكشف سر المُشرف السابق',
    "Uncover the Predecessor's Secret",
    'في أول لقاء مع إيكو، تذكّر ما تركه سلفك.',
    'Remember what your predecessor left with ECHO.',
  ],
  [
    'recorded_knocks',
    'فك شفرة الطرق على الزجاج',
    'Decode the Glass Knocking',
    'بعض الأصوات تستحق أن تُسمع مرتين.',
    'Some sounds deserve a second listen.',
  ],
  [
    'heard_zero_ch1',
    'اعثر على التردد الغامض 99',
    'Find Frequency 99',
    'أنصت إلى التشويش في الأيام الأخيرة من الفصل الأول.',
    'Listen for static late in Chapter 1.',
  ],
  [
    'gate_opened',
    'افتح بوابة أتلانتس 0 القديمة',
    'Open Gate Atlantis 0',
    'ما وجده فانس أكبر من مجرد حطام.',
    'Vance found more than wreckage. Look beyond the markings.',
  ],
  [
    'chapter_3_unlocked',
    'اكشف حقيقة كذبة السطح',
    'Uncover the Surface Lie',
    'اصمد حتى اليوم الخمسين وراقب هوائيات السطح.',
    'Survive to day 50 and watch the surface antennas.',
  ],
  [
    'abyss_alliance',
    'اعقد تحالفاً مع كائنات الأعماق',
    'Forge the Abyssal Alliance',
    'قد تصبح الإشارة حواراً إن أرسلت ردّاً.',
    'A signal can become a conversation if you reply.',
  ],
  [
    'ending',
    'اكسر الحلقة الزمنية وافتح إحدى النهايات',
    'Break the Cycle',
    'في الفصل الأخير، اتبع أثر قراراتك السابقة.',
    'In the final chapter, follow the trail of your earlier decisions.',
  ],
] as const;

export function objectiveProgress(legacy: string[], current: string[], storyCount: number) {
  const flags = new Set([...legacy, ...current]);
  return objectives.map(([key]) => (key === 'ending' ? storyCount > 0 : flags.has(key)));
}
