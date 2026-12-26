import type { StatKey } from './cards';

export type EndingId = StoryId | 'ocean' | 'silence' | `${StatKey}_${'low' | 'high'}`;
type Text = { ar: string; en: string };
function story(en: string, ar: string, body: string, arabic: string) {
  return { title: { en, ar }, text: { en: body, ar: arabic } };
}
export const STORIES = {
  ascension: story(
    'Free Ascension',
    'الصعود الحر',
    'The fleet breaks through the missiles. For the first time, your people breathe open air.',
    'يخترق الأسطول وابل الصواريخ. للمرة الأولى يتنفس شعبك هواء السماء.',
  ),
  abyss_children: story(
    'Children of the Abyss',
    'أبناء الأعماق',
    'The valves open and the light pours in. Humanity learns to live in the deep.',
    'تنفتح الصمامات ويغمركم الضوء. يتعلم البشر الحياة في الأعماق.',
  ),
  warden: story(
    'The Eternal Warden',
    'الحارس الأبدي',
    'You become the voice of the dome. The doors open, and you keep watch forever.',
    'تصبح صوت القبة. تنفتح الأبواب وتبقى أنت ساهراً إلى الأبد.',
  ),
  timeless: story(
    'Out of Time',
    'خارج الزمن',
    'The Three fold the sea around you. No one above will ever find this hour again.',
    'يطوي الثلاثة البحر من حولكم. لن يعثر أحد في الأعلى على هذه اللحظة أبداً.',
  ),
  stars: story(
    'Call of the Stars',
    'نداء النجوم',
    'A light answers from orbit. The way home leads past the surface, to the stars.',
    'يأتيكم الجواب ضوءاً من المدار. طريق النجاة يتجاوز السطح نحو النجوم.',
  ),
  emperor: story(
    'Emperor of the Abyss',
    'إمبراطور الأعماق',
    'The pulse silences the surface base. The world now waits for your command.',
    'تُسكت النبضة قاعدة السطح. العالم كله ينتظر الآن أمرك.',
  ),
};
export type StoryId = keyof typeof STORIES;
export const storyIds = Object.keys(STORIES) as StoryId[];

export const ENDINGS: Record<EndingId, { title: Text; text: Text }> = {
  ...STORIES,
  silence: {
    title: { ar: 'الصمت الطويل', en: 'The Long Silence' },
    text: {
      ar: 'لم يبقَ ما يُقال. خفتت القبة في صمت.',
      en: 'There was nothing left to decide. The dome went quiet.',
    },
  },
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
