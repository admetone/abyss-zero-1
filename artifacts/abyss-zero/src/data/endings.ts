import type { StatKey } from './cards';

export type EndingId = StoryId | 'ocean' | `${StatKey}_${'low' | 'high'}`;
type Text = { ar: string; en: string };
function story(en: string, ar: string, body: string, arabic: string) {
  return { title: { en, ar }, text: { en: body, ar: arabic } };
}
export const STORIES = {
  dawn: story(
    'First Dawn',
    'الفجر الأول',
    'Your broadcast brings a thousand domes to the surface.',
    'تصعد ألف قبة إلى السطح بفضل بثك.',
  ),
  haven: story(
    'Hidden Shore',
    'الشاطئ الخفي',
    'You erase the coordinates and build a refuge on the coast.',
    'تمحو الإحداثيات وتبني ملجأ على الساحل.',
  ),
  reef: story(
    'Living City',
    'المدينة الحية',
    'Coral grows over the glass. The dome learns to breathe.',
    'ينمو المرجان فوق الزجاج وتتعلم القبة التنفس.',
  ),
  mask: story(
    'The Fourth',
    'الرابع',
    'The mask fits. Now four voices answer every pact.',
    'يناسبك القناع. أربعة أصوات تجيب الآن عن كل ميثاق.',
  ),
  free: story(
    'Shattered Time',
    'الزمن المحطم',
    'Every overseer wakes at once. No one has to die again.',
    'يستيقظ كل المشرفين معاً. لا حاجة للموت مجدداً.',
  ),
  loop: story(
    'Day Zero',
    'اليوم صفر',
    'You become the voice that warned your first self.',
    'تصبح الصوت الذي حذّر ذاتك الأولى.',
  ),
};
export type StoryId = keyof typeof STORIES;
export const storyIds = Object.keys(STORIES) as StoryId[];

export const ENDINGS: Record<EndingId, { title: Text; text: Text }> = {
  ...STORIES,
  ocean: {
    title: { ar: 'السقوط في المحيط', en: 'Ocean Fall' },
    text: {
      ar: 'تلاشى ضوء القبة فوقك ولم يعد هناك هواء.',
      en: 'The dome faded overhead. There was no air left.',
    },
  },
  oxygen_low: {
    title: { ar: 'الاختناق', en: 'Suffocation' },
    text: {
      ar: 'خفتت الأضواء ثم صمتت المراوح. آخر ما سمعته كان أنفاسك.',
      en: 'The lights dimmed, then the fans fell silent. The last thing you heard was your own breathing.',
    },
  },
  oxygen_high: {
    title: { ar: 'انفجار المفاعل', en: 'Reactor Meltdown' },
    text: {
      ar: 'طاقة أكثر مما تحتمله الأنابيب. للحظة واحدة أشرق الفجر في قاع المحيط.',
      en: 'More power than the pipes could hold. For one instant, dawn broke on the ocean floor.',
    },
  },
  order_low: {
    title: { ar: 'التمرد', en: 'Rebellion' },
    text: {
      ar: 'اقتحموا غرفة القيادة وأخرجوك عبر غرفة الضغط.',
      en: 'They stormed the command deck and escorted you out through the airlock.',
    },
  },
  order_high: {
    title: { ar: 'الديكتاتورية', en: 'Dictatorship' },
    text: {
      ar: 'صار الأمن هو الحاكم. لم يعد يحتاج إلى مشرف.',
      en: 'Security became the law. It no longer needed an overseer.',
    },
  },
  resources_low: {
    title: { ar: 'المجاعة', en: 'Famine' },
    text: {
      ar: 'فرغت آخر علبة. نظرت العيون الجائعة نحو مقصورتك.',
      en: 'The last tin was empty. Hungry eyes turned toward your cabin.',
    },
  },
  resources_high: {
    title: { ar: 'ثقل الوفرة', en: 'Crushed by Plenty' },
    text: {
      ar: 'امتلأت المخازن حتى انهارت الدعامات، واندفع البحر ليأخذ حصته.',
      en: 'The holds swelled until the struts gave way, and the sea rushed in to take its share.',
    },
  },
  sanity_low: {
    title: { ar: 'الجنون', en: 'Madness' },
    text: {
      ar: 'فتح أحدهم البوابة ليصافح الظلام. وابتسم الجميع.',
      en: 'Someone opened the hatch to greet the dark. Everyone smiled.',
    },
  },
  sanity_high: {
    title: { ar: 'النشوة العمياء', en: 'Blind Rapture' },
    text: {
      ar: 'غمرتهم السعادة حتى نسوا المضخات. غنّوا بينما ارتفع الماء.',
      en: 'They were so blissful they forgot the pumps. They sang as the water rose.',
    },
  },
};
