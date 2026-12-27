/*
 * Story data. Add cards (target: 100+) by appending to CARDS.
 *
 * id            unique string
 * character     key in characters.js
 * chapter       1-4; the card appears once that chapter has started
 * drawChance    shared event pool chance; chapterOnly limits it to this chapter
 * minDay        optional; earliest day
 * requiredFlag  optional; card appears only if the flag is set
 * setsFlag      optional; set when either choice is taken (or put it on one choice)
 * isOneTimeStory  permanently retired on play
 * left / right  { label, effects: { oxygen, order, resources, sanity }, setsFlag?, nextCardId? }
 *
 * A card named by a nextCardId is a follow-up: it is drawn only through that choice.
 *
 * Flags starting with "legacy:" survive death and carry into later runs.
 */
export const CHAPTERS = [
  { id: 1, minDay: 1, title: { ar: 'البقاء في الظلام', en: 'Survival in the Dark' } },
  { id: 2, minDay: 41, title: { ar: 'همسات خلف الزجاج', en: 'Whispers Beyond the Glass' } },
  { id: 3, minDay: 86, title: { ar: 'كذبة السطح', en: 'The Surface Lie' } },
  { id: 4, minDay: 131, title: { ar: 'حساب الأعماق', en: 'Abyssal Reckoning' } },
];

function riddle(chapter, character, ar, en, left, right, correct) {
  const answer = ([ar, en], side) => {
    const delta = side === correct ? 10 : -10;
    return { label: { ar, en }, effects: { oxygen: delta, order: delta, resources: delta, sanity: delta } };
  };
  return {
    id: `riddle_${chapter}`,
    chapter,
    character,
    isOneTimeStory: false,
    minDay: 18,
    drawChance: 0.1,
    text: { ar, en },
    left: answer(left, 'left'),
    right: answer(right, 'right'),
  };
}

export const CARDS = [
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
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اقرأ السجل السري', en: 'Read secret log' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      nextCardId: 'c1_01_log',
    },
  },
  {
    id: 'c1_01_log',
    character: 'echo',
    chapter: 1,
    isOneTimeStory: true,
    text: {
      ar: "سجل الوفاة #408: 'الضغط الخارجي لم يقتلني.. أنا فتحت البوابة بنفسي لأرى ما خلف الزجاج. لا تثق بإيكو، هو يكذب بشأن السطح'.",
      en: "Death Log #408: 'External pressure didn't kill me.. I opened the gate myself to see what's beyond the glass. Don't trust ECHO, it lies about the surface'.",
    },
    left: {
      label: { ar: 'أغلق السجل وابدأ مهامك', en: 'Close log & begin duties' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'احفظ التحذير في ذهنك', en: 'Keep warning in mind' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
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
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'برّد المفاعل فوراً', en: 'Cool the reactor' },
      effects: { oxygen: 15, order: 0, resources: 0, sanity: -10 },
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
      effects: { oxygen: 0, order: -15, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'اسجنهم في الزنازين', en: 'Lock them up' },
      effects: { oxygen: 0, order: 15, resources: 10, sanity: -15 },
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
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'سجّل هذه الأصوات سراً', en: 'Record sounds secretly' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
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
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
    right: {
      label: { ar: 'اعزل المصابين بالقوة', en: 'Quarantine by force' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -15 },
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
      effects: { oxygen: -15, order: 0, resources: 10, sanity: -10 },
    },
    right: {
      label: { ar: 'دعّمه بصفائح حديدية', en: 'Reinforce with steel' },
      effects: { oxygen: 10, order: 0, resources: -15, sanity: 5 },
    },
  },
  {
    id: 's3_ring',
    character: 'silas',
    chapter: 1,
    isOneTimeStory: true,
    minDay: 25,
    drawChance: 0.1,
    text: {
      ar: "لدي بضاعة مهربة من سفينة غارقة.. 'خاتم ساحرة البحر'، يقال إنه ينقذ حامله من الغرق في الأعماق.",
      en: "I smuggled something from a sunken wreck.. the 'Sea Witch's Ring'. Legends say it saves its bearer from drowning.",
    },
    left: {
      label: { ar: 'صادره باسم القانون', en: 'Confiscate by law' },
      effects: { oxygen: 0, order: 15, resources: -10, sanity: 0 },
      item: 'ring',
    },
    right: {
      label: { ar: 'اشتره بمخزون الغذاء', en: 'Buy with food rations' },
      effects: { oxygen: 0, order: -5, resources: -20, sanity: 0 },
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
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اسمح لها بالمهمة', en: 'Approve the dive' },
      effects: { oxygen: 20, order: 0, resources: -5, sanity: 0 },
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
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'وفّر الطاقة للمصانع', en: 'Save power for factories' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -15 },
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
      effects: { oxygen: -10, order: 0, resources: 20, sanity: 0 },
    },
    right: {
      label: { ar: 'أبقها لحالات الطوارئ', en: 'Keep for emergencies' },
      effects: { oxygen: 0, order: 10, resources: -10, sanity: 0 },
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
    left: {
      label: { ar: 'أحرق هذه الوثائق', en: 'Burn these records' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'ابحث عن أسمائهم', en: 'Investigate their names' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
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
      effects: { oxygen: -15, order: 15, resources: -10, sanity: 0 },
    },
    right: {
      label: { ar: 'أطفئ الأضواء واختبئ', en: 'Lights out & hide' },
      effects: { oxygen: 10, order: -10, resources: 0, sanity: -15 },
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
      effects: { oxygen: 20, order: 0, resources: 5, sanity: -20 },
    },
    right: {
      label: { ar: 'أتلف العيّنات فوراً', en: 'Destroy the samples' },
      effects: { oxygen: -10, order: 0, resources: -5, sanity: 10 },
    },
  },
  {
    id: 's3_pact',
    character: 'envoy',
    chapter: 1,
    isOneTimeStory: true,
    minDay: 28,
    text: {
      ar: 'نحن الثلاثة نراقبك من الظلال. خذ هذا الميثاق؛ إذا تمرد شعبك أو طغى حرسك، سنعيد النظام.. مقابل روح واحدة.',
      en: 'We Three watch you from the shadows. Take this Pact; if your people rebel or guards turn tyrants, we restore order.. for one soul.',
    },
    left: {
      label: { ar: 'ارفض عرض الظلال', en: 'Refuse the dark offer' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'اقبل ميثاق الثلاثة', en: 'Accept Pact of Three' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: -10 },
      item: 'pact',
    },
  },
  {
    id: 's3_surplus',
    character: 'lyra',
    chapter: 1,
    text: {
      ar: 'فائض الطاقة في المفاعل وصل لمرحلة حرجة! يجب تفريغ الشحنة في الشبكة أو في مياه المحيط.',
      en: 'Reactor energy surplus reached critical levels! We must discharge excess power into the grid or ocean.',
    },
    left: {
      label: { ar: 'فرّغها في الشبكة', en: 'Dump into grid' },
      effects: { oxygen: -10, order: -10, resources: 15, sanity: 0 },
    },
    right: {
      label: { ar: 'فرّغها في المحيط', en: 'Dump into ocean' },
      effects: { oxygen: -15, order: 0, resources: -5, sanity: 5 },
    },
  },
  {
    id: 's3_airlock',
    character: 'mira',
    chapter: 1,
    isOneTimeStory: true,
    minDay: 15,
    text: {
      ar: 'بوابة الضغط علقت وأنا بالخارج والتيار يسحبني نحو الهاوية! تعال واسحب الرافعة اليدوية بنفسك!',
      en: "The airlock jammed while I'm outside and the current is pulling me into the abyss! Come pull the manual lever!",
    },
    left: {
      label: { ar: 'أغلق البوابة واتركها', en: 'Seal door, leave her' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -20 },
    },
    right: {
      label: { ar: 'اركض لإنقاذها بنفسك', en: 'Run to save her' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 10 },
      oceanFall: true,
    },
  },
  {
    id: 's3_rations',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'حرس القبة يطالبون بمضاعفة حصصهم من الطعام والأسلحة بحجة حماية النظام.',
      en: 'Dome guards demand double food and weapon rations under the excuse of maintaining order.',
    },
    left: {
      label: { ar: 'لبِّ مطالبهم', en: 'Grant their demands' },
      effects: { oxygen: 0, order: 20, resources: -15, sanity: -10 },
    },
    right: {
      label: { ar: 'ارفض، الكل سواسية', en: 'Refuse, all are equal' },
      effects: { oxygen: 0, order: -20, resources: 10, sanity: 15 },
    },
  },
  {
    id: 's3_protein',
    character: 'sara',
    chapter: 1,
    text: {
      ar: 'مخزون البروتين الصناعي بدأ يفسد. يمكننا معالجته كيميائياً ليصمد شهراً، لكن طعمه سيصبح مقززاً.',
      en: 'Synthetic protein stocks are spoiling. We can chemically treat them to last a month, though the taste will be awful.',
    },
    left: {
      label: { ar: 'عالجه كيميائياً', en: 'Treat chemically' },
      effects: { oxygen: 0, order: 0, resources: 20, sanity: -15 },
    },
    right: {
      label: { ar: 'تخلص من الفاسد', en: 'Discard spoiled food' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 10 },
    },
  },
  {
    id: 's3_alert',
    character: 'echo',
    chapter: 1,
    text: {
      ar: 'تنبيه: استهلاك الأكسجين ارتفع 18% بسبب نشاط غير مسجل في القطاع السفلي المهجور.',
      en: 'Alert: Oxygen consumption rose 18% due to unregistered activity in the abandoned lower sector.',
    },
    left: {
      label: { ar: 'أرسل دورية تفتيش', en: 'Send security patrol' },
      effects: { oxygen: -5, order: -10, resources: 0, sanity: -5 },
    },
    right: {
      label: { ar: 'اقطع الأكسجين عن القطاع', en: 'Cut sector oxygen' },
      effects: { oxygen: 15, order: 5, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's3_prayer',
    character: 'noah',
    chapter: 1,
    text: {
      ar: 'أتباعي يريدون إقامة صلاة صامتة عند الزجاج الرئيسي. يقولون إن هذا يهدئ من روع الناس.',
      en: "My followers want to hold a silent prayer at the main glass. They say it calms people's minds.",
    },
    left: {
      label: { ar: 'اسمح بالتجمع السلمي', en: 'Allow peaceful gathering' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'امنع التجمعات فوراً', en: 'Ban all gatherings' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's3_refinery',
    character: 'silas',
    chapter: 1,
    text: {
      ar: 'أستطيع تشغيل مصانع التكرير بالسرعة القصوى لإنتاج قطع غيار، لكن التلوث سيرهق فلاتر الهواء.',
      en: 'I can run the refineries at max speed for spare parts, but pollution will strain the air filters.',
    },
    left: {
      label: { ar: 'شغّلها بأقصى سرعة', en: 'Run at max speed' },
      effects: { oxygen: -20, order: 0, resources: 20, sanity: 0 },
    },
    right: {
      label: { ar: 'حافظ على نقاء الهواء', en: 'Keep air clean' },
      effects: { oxygen: 10, order: 0, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's3_pressure',
    character: 'kael',
    chapter: 1,
    text: {
      ar: 'ضغط المياه خارج القبة ارتفع فجأة. يجب تقليل الإضاءة لتخفيف الحمل الكهربائي.',
      en: 'Water pressure outside suddenly spiked. We must dim lights to reduce electrical load.',
    },
    left: {
      label: { ar: 'خفّض الإضاءة للنصف', en: 'Dim lights by half' },
      effects: { oxygen: 10, order: 0, resources: 5, sanity: -15 },
    },
    right: {
      label: { ar: 'أبقِ القبة مضاءة', en: 'Keep dome fully lit' },
      effects: { oxygen: -15, order: 0, resources: -5, sanity: 10 },
    },
  },
  {
    id: 's3_static',
    character: 'zero',
    chapter: 1,
    isOneTimeStory: true,
    minDay: 20,
    text: {
      ar: '(صوت مشوش في سماعتك): لا تثق بإيكو.. السطح لم يحترق بالكامل كما أخبروك.. ابحث عن التردد 99.',
      en: "(Static voice in your earpiece): Don't trust ECHO.. The surface didn't burn as they told you.. Find frequency 99.",
    },
    left: {
      label: { ar: 'أبلغ إيكو عن الاختراق', en: 'Report breach to ECHO' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'احفظ التردد في ذاكرتك', en: 'Memorize frequency 99' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      setsFlag: 'heard_zero_ch1',
    },
  },
  {
    id: 's3_coffee',
    character: 'mora',
    chapter: 1,
    text: {
      ar: 'مخزون القهوة والشاي نفد تماماً. العمال متوترون والغضب يغلي في المطعم المركزي.',
      en: 'Coffee and tea stocks are completely empty. Workers are on edge and anger is boiling in the mess hall.',
    },
    left: {
      label: { ar: 'أعطهم راحة ليوم كامل', en: 'Give a full day off' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 20 },
    },
    right: {
      label: { ar: 'أرسل الحرس لتهدئتهم', en: 'Send guards to calm them' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's3_structure',
    character: 'vance',
    chapter: 1,
    isOneTimeStory: true,
    minDay: 40,
    setsFlag: 'chapter_2_unlocked',
    text: {
      ar: 'صمدنا طويلاً في الظلام! غواصتي رصدت هيكلاً معدنياً غريباً مدفوناً قرب القبة. هل ننتقل للفصل الثاني ونستكشفه؟',
      en: 'We survived in the dark! My sub spotted a strange metallic structure buried near the dome. Advance to Chapter 2 and explore it?',
    },
    left: {
      label: { ar: 'نعم، افتح بوابات الاستكشاف', en: 'Yes, open exploration' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'نعم، بحذر شديد', en: 'Yes, with extreme caution' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's4_gate',
    character: 'vance',
    chapter: 2,
    isOneTimeStory: true,
    requiredFlag: 'chapter_2_unlocked',
    text: {
      ar: "اقتربت غواصتي من الهيكل المعدني المدفون قرب القبة.. إنه ليس حطام سفينة، بل بوابة قديمة عليها شعار 'أتلانتس 0'!",
      en: "My sub approached the buried metal structure.. It's not a shipwreck, it's an ancient gate bearing the emblem 'Atlantis 0'!",
    },
    left: {
      label: { ar: 'فجّر البوابة وافتحها', en: 'Blast the gate open' },
      effects: { oxygen: -10, order: -10, resources: 15, sanity: -10 },
      setsFlag: 'gate_opened',
    },
    right: {
      label: { ar: 'ادرس نقوشها أولاً', en: 'Study its engravings first' },
      effects: { oxygen: -5, order: 5, resources: -5, sanity: 10 },
      setsFlag: 'studied_gate',
    },
  },
  {
    id: 's4_grimoire',
    character: 'elena',
    chapter: 2,
    isOneTimeStory: true,
    minDay: 35,
    drawChance: 0.1,
    text: {
      ar: "وجدنا داخل كبسولة قديمة كتاباً بجلد أسود يسمى 'كتاب العرافة الأسود'. صفحاته تتنبأ بنتيجة أي قرار قبل اتخاذه!",
      en: "Inside an old capsule we found a black leather book called 'The Black Grimoire'. Its pages predict any choice's outcome!",
    },
    left: {
      label: { ar: 'احتفظ به في خزانتك الخاصة', en: 'Keep it in your vault' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: -5 },
      item: 'book',
    },
    right: {
      label: { ar: 'استخدمه لكشف أسرار القبة', en: 'Use it to uncover secrets' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: -10 },
      item: 'book',
    },
  },
  {
    id: 's4_jellyfish',
    character: 'aris',
    chapter: 2,
    text: {
      ar: 'رصدت كاميراتنا كائنات شفافة تشبه قناديل البحر العملاقة تلتصق بالزجاج وتمتص حرارة المفاعل.',
      en: 'Our cameras spotted translucent, giant jellyfish-like creatures clinging to the glass and draining reactor heat.',
    },
    left: {
      label: { ar: 'اصعقها بتيار كهربائي', en: 'Shock them with electricity' },
      effects: { oxygen: -15, order: 10, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اتركها، قد تكون مسالمة', en: 'Leave them, maybe peaceful' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's4_chanting',
    character: 'echo',
    chapter: 2,
    text: {
      ar: 'تحذير: بعض السكان يرددون جملاً متطابقة أثناء نومهم بلغة غير معروفة في قواعد البيانات.',
      en: 'Warning: Several residents are chanting identical phrases in their sleep in a language unknown to my databases.',
    },
    left: {
      label: { ar: 'أعطهم مهدئات قوية', en: 'Administer heavy sedatives' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 10 },
    },
    right: {
      label: { ar: 'سجّل كلامهم وحلله', en: 'Record and analyze speech' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's4_rumor',
    character: 'marcus',
    chapter: 2,
    text: {
      ar: 'انتشرت شائعة بين السكان بأن الأكسجين سينفد خلال أسبوع. الحشود تتجمع أمام غرفة التحكم.',
      en: 'A rumor spread that oxygen will run out in a week. Crowds are gathering outside the control room.',
    },
    left: {
      label: { ar: 'أطلق الغاز المسيل للدموع', en: 'Deploy tear gas' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -20 },
    },
    right: {
      label: { ar: 'اخرج وتحدث إليهم بصدق', en: 'Speak to them honestly' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's4_methane',
    character: 'lyra',
    chapter: 2,
    text: {
      ar: 'يمكننا استخراج غاز الميثان من قاع المحيط لتوليد طاقة مجانية، لكن الحفر قد يسبب هزة أرضية تحت القبة.',
      en: 'We can drill seabed methane for free power, but drilling might trigger a tremor beneath the dome.',
    },
    left: {
      label: { ar: 'ابدأ الحفر فوراً', en: 'Start drilling now' },
      effects: { oxygen: 20, order: 0, resources: 15, sanity: 0 },
    },
    right: {
      label: { ar: 'لا تخاطر بسلامة القبة', en: "Don't risk dome safety" },
      effects: { oxygen: -10, order: 5, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's4_morse',
    character: 'noah',
    chapter: 2,
    isOneTimeStory: true,
    requiredFlag: 'recorded_knocks',
    text: {
      ar: "حللنا التسجيل الصوتي للطرق على الزجاج.. إنها شفرة مورس تقول: 'نحن ننتظركم في الأسفل منذ ألف عام'.",
      en: "We decoded the knocking recording.. It's Morse code saying: 'We have waited for you below for a thousand years'.",
    },
    left: {
      label: { ar: 'دمر التسجيل فوراً', en: 'Destroy the recording' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'أرسل رداً بالضوء نحو القاع', en: 'Flash a reply into the abyss' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      setsFlag: 'replied_to_abyss',
    },
  },
  {
    id: 's4_pills',
    character: 'silas',
    chapter: 2,
    text: {
      ar: "السكان يتاجرون سراً بـ 'أقراص النسيان' التي تمحو ذكريات الحياة على سطح الأرض.",
      en: "Residents are secretly trading 'Oblivion Pills' that erase memories of life on Earth's surface.",
    },
    left: {
      label: { ar: 'صادرها وعاقب المروجين', en: 'Confiscate & punish dealers' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'غض الطرف لتهدئة الناس', en: 'Ignore to keep people calm' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's4_blackbox',
    character: 'mira',
    chapter: 2,
    text: {
      ar: 'وجدت أثناء الغوص صندوقاً أسود يعود لطائرة سقطت في المحيط قبل الكارثة. قد يحتوي على خرائط للسطح.',
      en: 'While diving I found a black box from a plane that crashed before the collapse. It may hold surface maps.',
    },
    left: {
      label: { ar: 'اسحبه للداخل فوراً', en: 'Bring it inside immediately' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'اتركه، لا نحتاج للماضي', en: 'Leave it, forget the past' },
      effects: { oxygen: 5, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's4_rust',
    character: 'kael',
    chapter: 2,
    text: {
      ar: 'الصدأ بدأ يأكل أنابيب التهوية الرئيسية. نحتاج لإغلاق نصف المصانع لإعادة تصنيع الأنابيب.',
      en: 'Rust is eating the main ventilation pipes. We need to shut down half the factories to forge new pipes.',
    },
    left: {
      label: { ar: 'أوقف المصانع وأصلحها', en: 'Halt factories & repair' },
      effects: { oxygen: 15, order: 0, resources: -20, sanity: 0 },
    },
    right: {
      label: { ar: 'رقّعها مؤقتاً واستمر', en: 'Patch temporarily & continue' },
      effects: { oxygen: -15, order: 0, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's4_uvlamps',
    character: 'sara',
    chapter: 2,
    text: {
      ar: 'نقص ضوء الشمس الطبيعي يسبب هشاشة عظام حادة للأطفال. أحتاج لطاقة إضافية لتشغيل مصابيح الأشعة فوق البنفسجية.',
      en: 'Lack of natural sunlight is causing severe bone weakness in kids. I need extra power for UV lamps.',
    },
    left: {
      label: { ar: 'امنحها الطاقة اللازمة', en: 'Grant required power' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'الأولوية لمحطات الأكسجين', en: 'Priority is oxygen plants' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's4_claw',
    character: 'thorne',
    chapter: 2,
    text: {
      ar: 'كائن ضخم بحجم غواصة اصطدم بالدرع الخارجي وترك علامة مخلب عملاقة على الزجاج المقوى.',
      en: 'A submarine-sized creature rammed the outer shield, leaving a massive claw mark on the reinforced glass.',
    },
    left: {
      label: { ar: 'أطلق طوربيدات التحذير', en: 'Fire warning torpedoes' },
      effects: { oxygen: 0, order: 15, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'أطفئ كل الإشارات الصوتية', en: 'Mute all acoustic signals' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's4_mural',
    character: 'mora',
    chapter: 2,
    text: {
      ar: 'أحد الرسامين رسم لوحة عملاقة على جدار الساحة تظهر بشراً بأجنحة يسبحون في الأعماق. الناس يقدسونها!',
      en: 'A painter drew a giant mural in the plaza showing winged humans swimming in the deep. People are worshiping it!',
    },
    left: {
      label: { ar: 'امحُ اللوحة فوراً', en: 'Erase the mural immediately' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'اتركها كفن يرفع المعنويات', en: 'Leave it as morale art' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's4_clone',
    character: 'zero',
    chapter: 2,
    isOneTimeStory: true,
    minDay: 35,
    requiredFlag: 'heard_zero_ch1',
    text: {
      ar: '(همس في الإذاعة الداخلية): هل ضبطت التردد 99؟ أنا لست شبحاً.. أنا نسختك السابقة، وأنا محبوس في المختبر السري تحت المفاعل!',
      en: "(Whisper on internal radio): Did you tune to frequency 99? I'm not a ghost.. I'm your previous clone, locked in the secret lab under the reactor!",
    },
    left: {
      label: { ar: 'أبلغ الحرس لتفتيش المفاعل', en: 'Order guards to search reactor' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'انزل وحدك في منتصف الليل', en: 'Sneak down alone at midnight' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      setsFlag: 'found_clone_lab',
    },
  },
  {
    id: 's4_water',
    character: 'lyra',
    chapter: 2,
    text: {
      ar: 'نظام تدوير المياه العذبة مسدود بالرواسب المعدنية. التنظيف الكيميائي سيلوث المياه ليومين.',
      en: 'The freshwater recycling system is clogged with mineral deposits. Chemical cleaning will taint water for two days.',
    },
    left: {
      label: { ar: 'نظفه كيميائياً الآن', en: 'Clean chemically now' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -15 },
    },
    right: {
      label: { ar: 'استهلك من مخزون الطوارئ', en: 'Use emergency water reserves' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 10 },
    },
  },
  {
    id: 's4_tunnel',
    character: 'marcus',
    chapter: 2,
    text: {
      ar: 'اكتشفنا نفقاً سرياً يحفره بعض السكان أسفل الساحة لمحاولة الوصول إلى غواصات الهروب.',
      en: 'We discovered a secret tunnel dug by residents under the plaza to reach the escape submarines.',
    },
    left: {
      label: { ar: 'فجّر النفق فوراً', en: 'Collapse the tunnel' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'حوّله لمخزن إضافي', en: 'Convert into extra storage' },
      effects: { oxygen: 0, order: -10, resources: 15, sanity: 0 },
    },
  },
  {
    id: 's4_visions',
    character: 'noah',
    chapter: 2,
    text: {
      ar: 'أتباعي يقولون إن شرب القليل من مياه المحيط النقية يمنحهم رؤى عن المستقبل. نصفهم في المستشفى الآن!',
      en: 'My followers claim drinking raw ocean water grants visions of the future. Half of them are in the hospital now!',
    },
    left: {
      label: { ar: 'احبس نوح بتهمة التسميم', en: 'Jail Noah for poisoning' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'عالجهم بهدوء دون ضجة', en: 'Treat them quietly' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 10 },
    },
  },
  {
    id: 's4_seeds',
    character: 'silas',
    chapter: 2,
    text: {
      ar: 'وصلتني شحنة نادرة من بذور الفواكه الاستوائية. زراعتها ستسعد الناس، لكنها تستهلك كميات هائلة من الماء.',
      en: 'I acquired rare tropical fruit seeds. Growing them will delight people, but they consume massive water amounts.',
    },
    left: {
      label: { ar: 'ازرعها في البيوت الزجاجية', en: 'Plant in greenhouses' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 20 },
    },
    right: {
      label: { ar: 'بع البذور كطعام جاف', en: 'Sell seeds as dry food' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -10 },
    },
  },
  {
    id: 's4_skeletons',
    character: 'vance',
    chapter: 2,
    isOneTimeStory: true,
    requiredFlag: 'gate_opened',
    text: {
      ar: "دخلنا عبر البوابة القديمة 'أتلانتس 0'.. وجدنا هياكل عظمية بملابس رواد فضاء وأجهزة إرسال موجهة نحو السماء، لا البحر!",
      en: "We entered the ancient gate 'Atlantis 0'.. We found skeletons in spacesuits and transmitters aimed at the sky, not the sea!",
    },
    left: {
      label: { ar: 'اجلب الأجهزة للتحليل', en: 'Bring devices for analysis' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      setsFlag: 'sky_transmitters',
    },
    right: {
      label: { ar: 'أغلق البوابة بالخرسانة', en: 'Seal gate with concrete' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's4_virus',
    character: 'sara',
    chapter: 2,
    text: {
      ar: 'الفيروس المائي القديم عاد للنشاط في القطاع الشرقي. يجب حرق الملابس المصابة وتعقيم المنطقة.',
      en: 'The ancient waterborne virus reactivated in the East Sector. We must burn infected clothes and sterilize the area.',
    },
    left: {
      label: { ar: 'نفّذ التعقيم الشامل', en: 'Execute full sterilization' },
      effects: { oxygen: -10, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'اكتفِ بتوزيع المضادات', en: 'Just distribute antibiotics' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: -10 },
    },
  },
  {
    id: 's4_vibration',
    character: 'kael',
    chapter: 2,
    text: {
      ar: 'اهتزازات المفاعل تسبب صداعاً مزمناً للسكان القريبين منه. يمكننا خفض طاقته لتقليل الضجيج.',
      en: 'Reactor vibrations cause chronic headaches for nearby residents. We can lower power output to reduce noise.',
    },
    left: {
      label: { ar: 'خفّض طاقة المفاعل', en: 'Lower reactor output' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'وزّع سدادات أذن واستمر', en: 'Hand out earplugs & continue' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's4_drone',
    character: 'thorne',
    chapter: 2,
    text: {
      ar: 'طائرة بدون طيار مائية مجهولة الهوية اقتربت من القبة ثم اختفت بسرعة تفوق سرعة غواصاتنا!',
      en: 'An unidentified underwater drone approached the dome and vanished faster than any of our submarines!',
    },
    left: {
      label: { ar: 'أعلن حالة التأهب القصوى', en: 'Declare red alert' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'أبقِ الأمر سراً عن الجميع', en: 'Keep it strictly secret' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's4_fish',
    character: 'mira',
    chapter: 2,
    text: {
      ar: 'أضواء الكشافات الخارجية جذبت أسراباً ضخمة من الأسماك المضيئة، وهي تسد فتحات سحب المياه.',
      en: 'Exterior floodlights attracted massive swarms of glowing fish, clogging the water intake vents.',
    },
    left: {
      label: { ar: 'أطلق نبضة صوتية لتفريقها', en: 'Fire sonic pulse to scatter' },
      effects: { oxygen: 15, order: 0, resources: -5, sanity: 0 },
    },
    right: {
      label: { ar: 'اخرج لتنظيفها يدوياً', en: 'Dive to clear manually' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's4_audiolog',
    character: 'elena',
    chapter: 2,
    text: {
      ar: 'عثرت على تسجيل صوتي لآخر رئيس على سطح الأرض قبل الكارثة. هل نذيعه في القبة ليعرف الناس تاريخهم؟',
      en: 'I found an audio log of the last Earth President before the collapse. Broadcast it so people know their history?',
    },
    left: {
      label: { ar: 'أذعه في مكبرات الصوت', en: 'Broadcast on loudspeakers' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'احفظه في الأرشيف السري', en: 'Lock in secret archive' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's4_elders',
    character: 'mora',
    chapter: 2,
    text: {
      ar: 'بعض كبار السن يرفضون تناول حصصهم من الطعام ويفضلون توفيرها للأطفال. حالتهم الصحية تتدهور.',
      en: 'Some elders refuse their food rations to save them for children. Their health is deteriorating rapidly.',
    },
    left: {
      label: { ar: 'أجبرهم على أخذ حصصهم', en: 'Force them to take rations' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
    right: {
      label: { ar: 'احترم تضحيتهم بصمت', en: 'Respect their silent sacrifice' },
      effects: { oxygen: 0, order: 0, resources: 10, sanity: -20 },
    },
  },
  {
    id: 's4_signal',
    character: 'echo',
    chapter: 2,
    isOneTimeStory: true,
    minDay: 85,
    setsFlag: 'chapter_3_unlocked',
    text: {
      ar: "التقطت هوائيات السطح إشارة راديو ضعيفة قادمة من الأعلى.. هل حان وقت كشف 'كذبة السطح'؟",
      en: "Surface antennas caught a faint radio signal from above.. Ready to uncover 'The Surface Lie'?",
    },
    left: {
      label: { ar: 'نعم، افتح ملفات السطح', en: 'Yes, open surface files' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'نعم، وحضّر الغواصات', en: 'Yes, prepare submarines' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's5_broadcast',
    character: 'elena',
    chapter: 3,
    isOneTimeStory: true,
    requiredFlag: 'chapter_3_unlocked',
    text: {
      ar: 'فكّكنا تشفير إشارة الراديو القادمة من السطح.. إنها نشرة أخبار عادية وموسيقى! السطح لم يحترق.. لقد كذبوا علينا وحبسونا هنا!',
      en: "We decrypted the radio signal from the surface.. It's normal news broadcasts and music! The surface didn't burn.. They lied and trapped us here!",
    },
    left: {
      label: { ar: 'أعلن الحقيقة لكل السكان', en: 'Announce truth to everyone' },
      effects: { oxygen: -5, order: -20, resources: 5, sanity: 20 },
      setsFlag: 'public_knows_truth',
    },
    right: {
      label: { ar: 'أبقها سراً حتى نجهز خطة', en: 'Keep secret until we plan' },
      effects: { oxygen: 5, order: 10, resources: -5, sanity: -15 },
      setsFlag: 'secret_truth',
    },
  },
  {
    id: 's5_warden',
    character: 'zero',
    chapter: 3,
    isOneTimeStory: true,
    requiredFlag: 'found_clone_lab',
    text: {
      ar: '(يقف أمامك نسخة طبق الأصل منك): إيكو هو حارس السجن! النخبة في الأعلى يمولون هذه القبة كتجربة لمعرفة كيف يحكم البشر تحت الضغط.',
      en: '(Standing before you is your exact clone): ECHO is the warden! The surface elite fund this dome as a social experiment on human survival.',
    },
    left: {
      label: { ar: 'اتحدا معاً لتدمير إيكو', en: 'Unite to destroy ECHO' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 10 },
      setsFlag: 'allied_with_clone',
    },
    right: {
      label: { ar: 'اقتله، لا يمكن وجود نسختين', en: 'Kill him, only one can exist' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's5_hijack',
    character: 'marcus',
    chapter: 3,
    text: {
      ar: 'بعض الضباط يخططون للسيطرة على غواصات الهروب والهرب نحو السطح وحدهم وترك السكان يموتون.',
      en: 'Some officers are plotting to hijack the escape subs and flee to the surface alone, leaving residents to die.',
    },
    left: {
      label: { ar: 'أعدمهم بتهمة الخيانة', en: 'Execute them for treason' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'صادر الغواصات وافتحها للجميع', en: 'Seize subs for everyone' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's5_purge',
    character: 'echo',
    chapter: 3,
    text: {
      ar: "تحذير بروتوكولي: محاولة الصعود للسطح دون تصريح ستؤدي لتفعيل نظام 'التطهير المائي' وإغراق القبة.",
      en: "Protocol Warning: Attempting unauthorized surface ascent will trigger 'Hydro-Purge' and flood the dome.",
    },
    left: {
      label: { ar: 'تظاهر بالخضوع لإيكو', en: 'Pretend to obey ECHO' },
      effects: { oxygen: 5, order: 10, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'ابدأ بتعطيل حساسات إيكو', en: 'Begin disabling ECHO sensors' },
      effects: { oxygen: -10, order: -15, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's5_emp',
    character: 'lyra',
    chapter: 3,
    text: {
      ar: 'أستطيع تعديل محركات المفاعل لتوليد نبضة كهرومغناطيسية تعطل نظام المراقبة الخارجي التابع للسطح.',
      en: "I can modify the reactor to emit an EMP pulse that blinds the surface's external surveillance system.",
    },
    left: {
      label: { ar: 'نفّذ النبضة فوراً', en: 'Trigger EMP immediately' },
      effects: { oxygen: -20, order: -10, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'انتظر الوقت المناسب', en: 'Wait for the right moment' },
      effects: { oxygen: 10, order: 5, resources: -5, sanity: -5 },
    },
  },
  {
    id: 's5_deal',
    character: 'noah',
    chapter: 3,
    isOneTimeStory: true,
    requiredFlag: 'replied_to_abyss',
    text: {
      ar: 'الكائنات في الأعماق ردت على إشارتنا! إنها تعرض مساعدتنا على الصعود للسطح بشرط أن نترك لها المفاعل النووي.',
      en: 'The deep entities replied to our signal! They offer to lift us to the surface if we leave them the nuclear reactor.',
    },
    left: {
      label: { ar: 'اقبل صفقة الأعماق', en: 'Accept the Abyss deal' },
      effects: { oxygen: -15, order: -5, resources: 10, sanity: -10 },
      setsFlag: 'abyss_alliance',
    },
    right: {
      label: { ar: 'ارفض، لا نثق بالوحوش', en: 'Refuse, never trust monsters' },
      effects: { oxygen: -5, order: 10, resources: -10, sanity: 5 },
    },
  },
  {
    id: 's5_pods',
    character: 'vance',
    chapter: 3,
    text: {
      ar: 'نحتاج لتحويل كل مخزون المعدن إلى كبسولات نجاة تكفي لـ 500 شخص. هذا سيوقف صيانة أنابيب المياه.',
      en: 'We must convert all metal stocks into escape pods for 500 people. This will halt water pipe maintenance.',
    },
    left: {
      label: { ar: 'ابدأ بناء الكبسولات', en: 'Start building escape pods' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 20 },
    },
    right: {
      label: { ar: 'الأولوية لصيانة القبة', en: 'Priority is dome maintenance' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -15 },
    },
  },
  {
    id: 's5_gold',
    character: 'silas',
    chapter: 3,
    text: {
      ar: 'أتباع النخبة السريون داخل القبة يعرضون عليّ ذهباً حقيقياً مقابل تسليمهم قادة التمرد.',
      en: 'Secret elite agents inside the dome offer me real gold to hand over the rebellion leaders.',
    },
    left: {
      label: { ar: 'اطرد سيلاس وصادر أمواله', en: 'Exile Silas & seize goods' },
      effects: { oxygen: 0, order: 10, resources: 15, sanity: 0 },
    },
    right: {
      label: { ar: 'استخدمه كطعم لكشفهم', en: 'Use him as bait to expose them' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's5_vaccines',
    character: 'sara',
    chapter: 3,
    text: {
      ar: 'اكتشفت أن اللقاحات التي ترسلها لنا كبسولات التموين من السطح تحتوي على مادة تجعل السكان مطيعين وخاملين!',
      en: 'I discovered the vaccines sent in surface supply drops contain a sedative making residents obedient and passive!',
    },
    left: {
      label: { ar: 'أتلف اللقاحات فوراً', en: 'Destroy all vaccines now' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
    right: {
      label: { ar: 'استبدلها بمحلول ملحي سراً', en: 'Swap with saline secretly' },
      effects: { oxygen: 0, order: 10, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's5_ambush',
    character: 'thorne',
    chapter: 3,
    text: {
      ar: 'إنزال مفاجئ لغواصات قتالية تابعة لحراس السطح قرب البوابة الشمالية! يطالبون بتسليمك حياً.',
      en: 'Sudden ambush by surface-guard combat subs near the North Gate! They demand your surrender alive.',
    },
    left: {
      label: { ar: 'أطلق طوربيدات الدفاع', en: 'Fire defense torpedoes' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'فاوضهم لكسب الوقت', en: 'Negotiate to buy time' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's5_bomb',
    character: 'mira',
    chapter: 3,
    isOneTimeStory: true,
    text: {
      ar: 'زرع حراس السطح قنبلة مغناطيسية على الزجاج الرئيسي! سأخرج لتفكيكها، هل ترافقني لتغطيتي؟',
      en: "Surface guards planted a magnetic bomb on the main glass! I'm going out to disarm it, will you cover me?",
    },
    left: {
      label: { ar: 'أرسل الحرس بدلاً منك', en: 'Send guards instead' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -5 },
    },
    right: {
      label: { ar: 'اخرج معها بنفسك', en: 'Go outside with her' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 15 },
      oceanFall: true,
    },
  },
  {
    id: 's5_lifts',
    character: 'kael',
    chapter: 3,
    text: {
      ar: 'الضغط في المصاعد المائية الصاعدة للسطح غير مستقر. نحتاج لاستهلاك 20% من الأكسجين لاختبارها.',
      en: 'Pressure in the ascending hydro-elevators is unstable. We need 20% of our oxygen reserves to test them.',
    },
    left: {
      label: { ar: 'اختبرها فوراً', en: 'Test them immediately' },
      effects: { oxygen: -20, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'أجّل الاختبار حالياً', en: 'Postpone test for now' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's5_celebrations',
    character: 'mora',
    chapter: 3,
    text: {
      ar: 'السكان يقيمون احتفالات سرية استعداداً ليوم الخروج. الضجيج قد يلفت انتباه نظام المراقبة إيكو.',
      en: "Residents are holding secret celebrations for Ascension Day. The noise might alert ECHO's surveillance.",
    },
    left: {
      label: { ar: 'اطلب منهم التزام الصمت', en: 'Ask them to stay quiet' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'شاركهم الاحتفال لرفع معنوياتهم', en: 'Join them to boost morale' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's5_serum',
    character: 'aris',
    chapter: 3,
    text: {
      ar: 'طورتُ مصلًا من أنسجة الكائنات البحرية يسمح للبشر بتحمل الضغط العالي أثناء الصعود للسطح، لكن آثاره الجانبية مؤلمة.',
      en: 'I developed a serum from sea creatures allowing humans to endure high pressure during ascent, though side effects are painful.',
    },
    left: {
      label: { ar: 'وزّع المصل على السكان', en: 'Distribute serum to all' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: -15 },
    },
    right: {
      label: { ar: 'اختبره على المتطوعين فقط', en: 'Test on volunteers only' },
      effects: { oxygen: 0, order: 0, resources: -5, sanity: 10 },
    },
  },
  {
    id: 's5_lastpact',
    character: 'envoy',
    chapter: 3,
    isOneTimeStory: true,
    minDay: 60,
    text: {
      ar: 'لقد اقتربت من كشف الحقيقة أيها المُشرف. إن كنت قد فقدت ميثاقنا السابق أو لم تأخذه، فهذه فرصتك الأخيرة قبل العاصفة.',
      en: 'You are close to the truth, Overseer. If you lost our previous Pact or never took it, this is your last chance before the storm.',
    },
    left: {
      label: { ar: 'ارفض، سنعتمد على أنفسنا', en: 'Refuse, we rely on ourselves' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'اقبل الميثاق مقابل التضحية', en: 'Accept Pact for a sacrifice' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: -15 },
      item: 'pact',
    },
  },
  {
    id: 's5_reboot',
    character: 'echo',
    chapter: 3,
    text: {
      ar: 'رصدتُ محاولات لاختراق شفرة المصدر الخاصة بي. هل تريد إعادة ضبط النظام ومسح ذاكرة القبة؟',
      en: "I detected attempts to hack my source code. Do you wish to reboot the system and wipe the dome's memory?",
    },
    left: {
      label: { ar: 'ارفض وأكمل الاختراق', en: 'Refuse and continue hack' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'أوهمه بأنك توافق', en: 'Trick it into thinking you agree' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's5_divided',
    character: 'marcus',
    chapter: 3,
    text: {
      ar: 'الحرس منقسمون الآن؛ نصفهم يريد الهروب للسطح مع الشعب، والنصف الآخر يريد البقاء تحت حماية إيكو.',
      en: "The guards are divided; half want to escape to the surface with the people, half want to stay under ECHO's protection.",
    },
    left: {
      label: { ar: 'ادعم المتمردين ضد إيكو', en: 'Support rebels against ECHO' },
      effects: { oxygen: 0, order: -20, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'أعد الانضباط بالقوة', en: 'Restore discipline by force' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's5_sabotage',
    character: 'lyra',
    chapter: 3,
    text: {
      ar: 'أنابيب التبريد الرئيسية تتعرض للتخريب المتعمد! شخص ما داخل غرفة التحكم يعمل لصالح النخبة في الأعلى.',
      en: 'Main cooling pipes are being sabotaged! Someone inside the control room works for the surface elite.',
    },
    left: {
      label: { ar: 'أغلق غرفة التحكم وحقق', en: 'Lock control room & investigate' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'أصلح الأنابيب وتجاهل الجاسوس', en: 'Repair pipes & ignore spy' },
      effects: { oxygen: 15, order: -15, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's5_weapons',
    character: 'silas',
    chapter: 3,
    text: {
      ar: 'فتحتُ مخازني السرية من الأسلحة والذخيرة القديمة. يمكنني تسليح السكان ليوم المواجهة الكبير.',
      en: 'I opened my secret vaults of old weapons and ammo. I can arm the residents for the big confrontation day.',
    },
    left: {
      label: { ar: 'سلّح الشعب فوراً', en: 'Arm the people immediately' },
      effects: { oxygen: 0, order: -15, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'صادر الأسلحة للجيش فقط', en: 'Seize weapons for army only' },
      effects: { oxygen: 0, order: 15, resources: 5, sanity: -15 },
    },
  },
  {
    id: 's5_cables',
    character: 'elena',
    chapter: 3,
    text: {
      ar: 'وجدنا خريطة كابلات الاتصالات التي تربط القبة بالسطح. قطعها سيحرمنا من المعلومات، لكنه سيمنعهم من تدميرنا عن بُعد.',
      en: 'We found the comms cable map linking the dome to the surface. Cutting it blinds us, but prevents remote self-destruct.',
    },
    left: {
      label: { ar: 'اقطع الكابلات فوراً', en: 'Cut the cables immediately' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اخترق الكابلات لبث رسالتنا', en: 'Hack cables to broadcast message' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's5_fuel',
    character: 'vance',
    chapter: 3,
    text: {
      ar: 'أسطول غواصات الهروب جاهز بنسبة 90%، لكننا نحتاج لوقود المفاعل لتشغيلها جميعاً دفعة واحدة.',
      en: 'The escape sub fleet is 90% ready, but we need reactor fuel to launch them all at once.',
    },
    left: {
      label: { ar: 'اسحب الوقود من المفاعل', en: 'Drain fuel from reactor' },
      effects: { oxygen: -20, order: 0, resources: 15, sanity: 10 },
    },
    right: {
      label: { ar: 'استخدم البطاريات الاحتياطية', en: 'Use backup batteries' },
      effects: { oxygen: 5, order: 0, resources: -15, sanity: -5 },
    },
  },
  {
    id: 's5_panic',
    character: 'sara',
    chapter: 3,
    text: {
      ar: 'انتشار حالات الذعر الجماعي بسبب اقتراب موعد المواجهة. المستشفيات ممتلئة عن آخرها.',
      en: 'Mass panic attacks are spreading as confrontation nears. Hospitals are completely full.',
    },
    left: {
      label: { ar: 'وزع المهدئات مجاناً', en: 'Distribute sedatives freely' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 20 },
    },
    right: {
      label: { ar: 'ألقِ خطاباً حماسياً للشعب', en: 'Give an inspiring speech' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's5_trap',
    character: 'noah',
    chapter: 3,
    text: {
      ar: 'أتباعي يحذرون من أن الصعود للسطح هو فخ، وأن النجاة الحقيقية هي في البقاء في الأعماق والتطور.',
      en: 'My followers warn that ascending to the surface is a trap, and true survival lies in staying below and evolving.',
    },
    left: {
      label: { ar: 'تجاهل نبوءاته واستمر', en: 'Ignore his prophecies' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'استمع لتحذيراته بجدية', en: 'Listen to his warnings' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's5_implosion',
    character: 'kael',
    chapter: 3,
    text: {
      ar: 'الضغط الخارجي وصل للحد الأقصى! إما أن نبدأ عملية الصعود أو الغمر خلال الأيام القادمة وإلا ستنفجر القبة.',
      en: 'External pressure hit maximum! We must initiate ascent or submersion soon, or the dome will implode.',
    },
    left: {
      label: { ar: 'عزز الدروع لآخر مرة', en: 'Reinforce shields one last time' },
      effects: { oxygen: -10, order: 0, resources: -15, sanity: 5 },
    },
    right: {
      label: { ar: 'جهّز صمامات الإطلاق', en: 'Prepare launch valves' },
      effects: { oxygen: -15, order: 10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's5_blockade',
    character: 'thorne',
    chapter: 3,
    text: {
      ar: 'قناصة الغواصات المعادية يحاصرون مخرج القبة العلوي. يجب فتح ثغرة في حصارهم.',
      en: 'Enemy sub snipers are blockading the upper dome exit. We must break through their blockade.',
    },
    left: {
      label: { ar: 'هجوم مفاجئ بكل الطوربيدات', en: 'Surprise attack with all torpedoes' },
      effects: { oxygen: -10, order: 20, resources: -20, sanity: 0 },
    },
    right: {
      label: { ar: 'استخدم تمويهاً حرارياً', en: 'Use thermal decoys' },
      effects: { oxygen: -15, order: -5, resources: -5, sanity: 0 },
    },
  },
  {
    id: 's5_reckoning',
    character: 'echo',
    chapter: 3,
    isOneTimeStory: true,
    minDay: 130,
    setsFlag: 'chapter_4_unlocked',
    text: {
      ar: "تم تجاوز جدران الحماية بنجاح. الخيارات المصيرية أمامك.. مرحباً بك في 'حساب الأعماق'.",
      en: "Firewalls successfully breached. The final choices lie ahead.. Welcome to 'Abyssal Reckoning'.",
    },
    left: {
      label: { ar: 'واجه مصيرك بشجاعة', en: 'Face your destiny bravely' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'استعد للنهاية الكبرى', en: 'Prepare for the grand finale' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_ultimatum',
    character: 'echo',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 131,
    requiredFlag: 'chapter_4_unlocked',
    text: {
      ar: "السطح أرسل إنذاراً أخيراً: خلال 72 ساعة سيتم تدمير 'أتلانتس 9' لمحو أدلة التجربة. القرار بيدك الآن.",
      en: "The surface sent a final ultimatum: in 72 hours 'Atlantis 9' will be destroyed to erase evidence of the experiment. The choice is yours.",
    },
    left: {
      label: { ar: 'سنقاتل ونصعد للسطح', en: 'We will fight and ascend' },
      effects: { oxygen: 5, order: -10, resources: -10, sanity: 15 },
      setsFlag: 'path_ascension',
    },
    right: {
      label: { ar: 'سنبحث عن مخرج آخر في القاع', en: 'Seek another way in the deep' },
      effects: { oxygen: -10, order: 5, resources: -5, sanity: 10 },
      setsFlag: 'path_deep',
    },
  },
  {
    id: 's6_fleet',
    character: 'vance',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 135,
    requiredFlag: 'path_ascension',
    text: {
      ar: 'أسطول غواصات النجاة جاهز للإطلاق نحو السطح، لكن حراس السطح ينتظروننا بالصواريخ في الأعلى!',
      en: 'The rescue sub fleet is ready to launch toward the surface, but surface guards await us with missiles above!',
    },
    left: {
      label: { ar: 'أطلق الأسطول وواجههم', en: 'Launch fleet & confront them' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'ascension',
    },
    right: {
      label: { ar: 'تراجع وانتظر خطة أذكى', en: 'Fall back for a smarter plan' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_portal',
    character: 'noah',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 145,
    requiredFlag: 'abyss_alliance',
    text: {
      ar: 'الكائنات العملاقة فتحت بوابة ضوئية في قاع الخندق! إن فتحنا صمامات القبة، سنندمج معهم ونعيش في الأعماق للأبد.',
      en: 'The giant entities opened a glowing portal in the trench! If we open the dome valves, we merge with them and live in the deep forever.',
    },
    left: {
      label: { ar: 'ارفض، سنبقى بشراً', en: 'Refuse, we remain human' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'افتح البوابات واندمج معهم', en: 'Open gates & merge' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'abyss_children',
    },
  },
  {
    id: 's6_mainframe',
    character: 'zero',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 155,
    requiredFlag: 'allied_with_clone',
    text: {
      ar: "وصلنا لغرفة خوادم إيكو الرئيسية! يمكنك تحميل وعيك داخل النظام لتصبح أنت 'إيكو الجديد' وتحرر السكان، أو تدمير الخوادم.",
      en: "We reached ECHO's mainframe! Upload your consciousness to become the 'New ECHO' and free the people, or destroy the servers.",
    },
    left: {
      label: { ar: 'دمر الخوادم واهرب معهم', en: 'Destroy servers & escape' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'ارفع وعيك للنظام', en: 'Upload mind to system' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'warden',
    },
  },
  {
    id: 's6_timeline',
    character: 'envoy',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 180,
    text: {
      ar: "نحن الثلاثة نعرض عليك صفقة أخيرة: سلمنا 'كتاب العرافة الأسود' و'خاتم ساحرة البحر' وسننقل القبة بأكملها لبعد زمني آخر!",
      en: "We Three offer a final deal: hand over the 'Black Grimoire' and 'Sea Witch's Ring' and we'll shift the entire dome to another timeline!",
    },
    left: {
      label: { ar: 'ارفض صفقة الظلال', en: 'Refuse the shadow deal' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اقبل النقل الزمني', en: 'Accept timeline shift' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'timeless',
    },
  },
  {
    id: 's6_meltdown',
    character: 'lyra',
    chapter: 4,
    text: {
      ar: 'المفاعل النووي يعمل بطاقة 140% لتغذية أنظمة الهروب! قد ينصهر القلب النووي في أي لحظة.',
      en: 'The nuclear reactor is running at 140% to power escape systems! The core could melt down any second.',
    },
    left: {
      label: { ar: 'خفف الحمل عن المفاعل', en: 'Reduce reactor load' },
      effects: { oxygen: -15, order: 0, resources: -10, sanity: 5 },
    },
    right: {
      label: { ar: 'خاطر بكل شيء للوصول للهدف', en: 'Risk everything for the goal' },
      effects: { oxygen: -20, order: 15, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's6_loyalists',
    character: 'marcus',
    chapter: 4,
    text: {
      ar: 'الحرس الموالون للسطح يحاولون تفجير غرفة التحكم لمنعك من إتمام خطتك!',
      en: 'Guards loyal to the surface are trying to blow up the control room to stop your plan!',
    },
    left: {
      label: { ar: 'قاتلهم حتى آخر طلقة', en: 'Fight to the last bullet' },
      effects: { oxygen: 0, order: 20, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'أغلق الأبواب الفولاذية وافصلهم', en: 'Seal steel doors & trap them' },
      effects: { oxygen: -10, order: -15, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_transmitters',
    character: 'elena',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 165,
    requiredFlag: 'sky_transmitters',
    text: {
      ar: "شغّلنا أجهزة الإرسال الفضائية التي وجدناها في 'أتلانتس 0'! التقطت إشارتنا سفينة استكشاف مدارية قادمة لإنقاذنا!",
      en: "We activated the space transmitters from 'Atlantis 0'! An orbital exploration ship caught our signal and is coming to rescue us!",
    },
    left: {
      label: { ar: 'أرسل إحداثيات القبة', en: 'Send dome coordinates' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'stars',
    },
    right: {
      label: { ar: 'أطفئ الجهاز، قد يكون فخاً', en: 'Shut it off, could be a trap' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_shock',
    character: 'sara',
    chapter: 4,
    text: {
      ar: 'السكان في حالة صدمة نفسية جماعية من اقتراب اللحظة الحاسمة. نصفهم يرفض مغادرة القبة خوفاً من المجهول!',
      en: 'Residents are in mass psychological shock as the climax nears. Half refuse to leave the dome out of fear of the unknown!',
    },
    left: {
      label: { ar: 'أجبرهم على الصعود للغواصات', en: 'Force them onto the subs' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -20 },
    },
    right: {
      label: { ar: 'طمئنهم وامنحهم حرية الاختيار', en: 'Reassure & give free choice' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's6_torpedoes',
    character: 'thorne',
    chapter: 4,
    text: {
      ar: 'أسطول حراس السطح بدأ بإطلاق طوربيدات عميقة لاختراق سقف القبة الزجاجي!',
      en: "The surface guard fleet started firing deep torpedoes to breach the dome's glass roof!",
    },
    left: {
      label: { ar: 'فجّر شحنات صوتية لصدها', en: 'Detonate sonic charges to deflect' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'وجّه الدروع الكهرومغناطيسية للأعلى', en: 'Divert EM shields upward' },
      effects: { oxygen: -20, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_case',
    character: 'silas',
    chapter: 4,
    text: {
      ar: 'جمعتُ كل ثروات القبة وأسرار التجربة في حقيبة واحدة. هل نأخذها معنا لنفضح النخبة أمام العالم أم نتركها؟',
      en: 'I gathered all dome wealth and experiment secrets in one case. Take it to expose the elite to the world or leave it?',
    },
    left: {
      label: { ar: 'خذها لنفضحهم أمام العالم', en: 'Take it to expose them' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'اتركها، حياتنا أهم من الانتقام', en: 'Leave it, lives matter more' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -5 },
    },
  },
  {
    id: 's6_shield',
    character: 'mira',
    chapter: 4,
    text: {
      ar: 'كائنات الأعماق تحيط بالقبة كدرع حي وتمنع طوربيدات السطح من الوصول إلينا! إنها تحمينا!',
      en: 'Deep-sea creatures are surrounding the dome like a living shield, blocking surface torpedoes! They are protecting us!',
    },
    left: {
      label: { ar: 'افتح الأضواء تحيةً لها', en: 'Flash lights in salute' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'استغل الفرصة وجهز الغواصات', en: 'Use the chance to prep subs' },
      effects: { oxygen: 0, order: 15, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's6_pulse',
    character: 'kael',
    chapter: 4,
    isOneTimeStory: true,
    minDay: 175,
    text: {
      ar: 'لقد صمدت طويلاً وحطمت كل الأرقام القياسية! المفاعل وصل لذروة القوة، ويمكننا الآن استخدام نبضة القبة لتدمير قاعدة السطح والسيطرة على العالم!',
      en: "You outlasted every previous record! The reactor is at peak power; we can use the dome's pulse to destroy the surface base and rule!",
    },
    left: {
      label: { ar: 'أطلق النبضة واسيطر', en: 'Fire pulse & conquer' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
      ending: 'emperor',
    },
    right: {
      label: { ar: 'ارفض، لا نريد حرباً جديدة', en: 'Refuse, no more wars' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_generator',
    character: 'lyra',
    chapter: 1,
    text: {
      ar: 'أحد مولدات الأكسجين الاحتياطية توقف عن العمل. إصلاحه يتطلب استهلاك نصف مخزون قطع الغيار.',
      en: 'One of the backup oxygen generators stalled. Fixing it requires half of our spare parts stock.',
    },
    left: {
      label: { ar: 'أصلحه فوراً', en: 'Repair it now' },
      effects: { oxygen: 15, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'اتركه واعتمد على الرئيسي', en: 'Leave it, rely on main' },
      effects: { oxygen: -15, order: 0, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's6_brawl',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'شجار عنيف اندلع في طابور توزيع المياه. أحد العمال أصاب حارساً بجروح خطيرة.',
      en: 'A violent brawl broke out in the water line. A worker severely injured a guard.',
    },
    left: {
      label: { ar: 'عاقب العامل أمام الجميع', en: 'Punish worker publicly' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'زد حصص المياه لتهدئتهم', en: 'Increase water rations' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
  },
  {
    id: 's6_offerings',
    character: 'noah',
    chapter: 1,
    text: {
      ar: 'بعض السكان يتركون الطعام قرب بوابات الضغط كقرابين لكائنات الأعماق! هذا إهدار لمواردنا.',
      en: 'Some residents are leaving food near the airlocks as offerings to deep creatures! This wastes resources.',
    },
    left: {
      label: { ar: 'صادر القرابين ووزعها', en: 'Confiscate & redistribute' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -15 },
    },
    right: {
      label: { ar: 'اتركهم، هذا يريح نفسياتهم', en: 'Leave them, it eases minds' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
  },
  {
    id: 's6_insomnia',
    character: 'sara',
    chapter: 1,
    text: {
      ar: 'انتشار الأرق والكوابيس بين المهندسين بسبب صوت ضغط المياه المستمر. أداؤهم يتراجع.',
      en: 'Insomnia and nightmares are spreading among engineers due to constant water pressure noise. Performance is dropping.',
    },
    left: {
      label: { ar: 'اصرف لهم منومات قوية', en: 'Prescribe strong sedatives' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'أجبرهم على مواصلة العمل', en: 'Force them to keep working' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's6_leak',
    character: 'kael',
    chapter: 1,
    text: {
      ar: 'تسرب بسيط للمياه المالحة في الممر السفلي. سده باللحام سيقطع الكهرباء عن السكن لساعات.',
      en: 'Minor saltwater leak in the lower corridor. Welding it shut will cut residential power for hours.',
    },
    left: {
      label: { ar: 'اقطع الكهرباء والحمه', en: 'Cut power and weld' },
      effects: { oxygen: 10, order: -5, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'ضع مضخات شفط مؤقتة', en: 'Place temporary pumps' },
      effects: { oxygen: -15, order: 0, resources: -10, sanity: 5 },
    },
  },
  {
    id: 's6_batteries',
    character: 'silas',
    chapter: 1,
    text: {
      ar: 'لدي صفقة سرية: أعطني تصريحاً لدخول المخزن الطبي، وسأوفر لك بطاريات طاقة عالية الجودة.',
      en: "Secret deal: give me access to the medical vault, and I'll supply high-grade energy batteries.",
    },
    left: {
      label: { ar: 'ارفض التعامل مع المهربين', en: 'Refuse to deal with smugglers' },
      effects: { oxygen: 0, order: 10, resources: -5, sanity: 0 },
    },
    right: {
      label: { ar: 'وافق على الصفقة سراً', en: 'Accept the deal secretly' },
      effects: { oxygen: 15, order: -15, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's6_container',
    character: 'mira',
    chapter: 1,
    text: {
      ar: 'عثرتُ على حاوية معدنية عالقة في الشعاب المرجانية خارج القبة. سحبها للداخل سيستهلك أكسجين بدلتين.',
      en: "I found a metal container wedged in coral outside the dome. Hauling it in will drain two suits' oxygen.",
    },
    left: {
      label: { ar: 'اسحبيها للداخل فوراً', en: 'Haul it inside now' },
      effects: { oxygen: -15, order: 0, resources: 20, sanity: 0 },
    },
    right: {
      label: { ar: 'اتركيها، الأكسجين أهم', en: 'Leave it, oxygen is vital' },
      effects: { oxygen: 10, order: 0, resources: -5, sanity: 0 },
    },
  },
  {
    id: 's6_library',
    character: 'mora',
    chapter: 1,
    text: {
      ar: 'مجموعة من الشباب يريدون تأسيس مكتبة ورقية من الكتب التي أنقذناها قبل الكارثة.',
      en: 'A group of youths wants to start a paper library from books saved before the collapse.',
    },
    left: {
      label: { ar: 'خصص لهم قاعة مضاءة', en: 'Dedicate a lit hall' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'استخدم الورق للتدفئة والوقود', en: 'Use paper for fuel/heating' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's6_lubricant',
    character: 'vance',
    chapter: 1,
    text: {
      ar: 'محرك الغواصة الاستكشافية يحتاج لزيت تشحيم خاص لا يوجد إلا في مخازن المصانع.',
      en: 'The exploration sub engine needs special lubricant found only in factory reserves.',
    },
    left: {
      label: { ar: 'امنحه الزيت المطلوب', en: 'Grant the required oil' },
      effects: { oxygen: 0, order: 10, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'أوقف رحلات الغواصة مؤقتاً', en: 'Pause sub trips temporarily' },
      effects: { oxygen: 0, order: 0, resources: 10, sanity: -10 },
    },
  },
  {
    id: 's6_records',
    character: 'elena',
    chapter: 1,
    text: {
      ar: 'سجلات المواليد والوفيات متراكمة وتحتاج لأرشفة رقمية، لكن ذلك سيستهلك طاقة الحواسيب المركزية.',
      en: 'Birth and death records are piling up and need digital archiving, which drains central computer power.',
    },
    left: {
      label: { ar: 'أرشفها رقمياً الآن', en: 'Archive digitally now' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اكتبها يدوياً على الورق', en: 'Write manually on paper' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: -5 },
    },
  },
  {
    id: 's6_drills',
    character: 'thorne',
    chapter: 1,
    text: {
      ar: 'تدريبات الرماية بالذخيرة الحية للحرس تثير الذعر بين السكان وتستهلك مخزون المعادن.',
      en: 'Live-ammo firing drills for guards panic residents and drain metal stocks.',
    },
    left: {
      label: { ar: 'استمر بالتدريبات لرفع الجاهزية', en: 'Continue drills for readiness' },
      effects: { oxygen: 0, order: 20, resources: -10, sanity: -15 },
    },
    right: {
      label: { ar: 'أوقف التدريبات فوراً', en: 'Halt drills immediately' },
      effects: { oxygen: 0, order: -15, resources: 10, sanity: 15 },
    },
  },
  {
    id: 's6_fishfarm',
    character: 'aris',
    chapter: 1,
    text: {
      ar: 'أستطيع تربية أسماك الأعماق العمياء في أحواض مغلقة لتوفير البروتين، لكنها تستهلك الأكسجين المذاب.',
      en: 'I can farm blind deep-sea fish in closed tanks for protein, but they consume dissolved oxygen.',
    },
    left: {
      label: { ar: 'ابدأ مزرعة الأسماك', en: 'Start the fish farm' },
      effects: { oxygen: -15, order: 0, resources: 20, sanity: 0 },
    },
    right: {
      label: { ar: 'اعتمد على الطحالب فقط', en: 'Rely on algae only' },
      effects: { oxygen: 10, order: 0, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's6_efficiency',
    character: 'echo',
    chapter: 1,
    text: {
      ar: 'تحليل الكفاءة: كبار السن فوق 70 عاماً يستهلكون 14% من الأكسجين دون إنتاجية. هل نقلل حصصهم؟',
      en: 'Efficiency analysis: Residents over 70 consume 14% oxygen with zero output. Reduce their rations?',
    },
    left: {
      label: { ar: 'ارفض، هم أهلنا!', en: 'Refuse, they are our elders!' },
      effects: { oxygen: -10, order: 0, resources: -10, sanity: 20 },
    },
    right: {
      label: { ar: 'نفّذ توصية النظام', en: 'Execute system recommendation' },
      effects: { oxygen: 15, order: 0, resources: 15, sanity: -25 },
    },
  },
  {
    id: 's6_volcanic',
    character: 'lyra',
    chapter: 1,
    text: {
      ar: 'ارتفاع مفاجئ في حرارة مياه المحيط المحيطة بالقبة بسبب نشاط بركاني قريب.',
      en: 'Sudden spike in surrounding ocean water temperature due to nearby volcanic activity.',
    },
    left: {
      label: { ar: 'استغل الحرارة لتوليد الكهرباء', en: 'Harness heat for electricity' },
      effects: { oxygen: 20, order: -5, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'شغّل أنظمة التبريد القصوى', en: 'Run max cooling systems' },
      effects: { oxygen: -15, order: 0, resources: -10, sanity: 5 },
    },
  },
  {
    id: 's6_flyers',
    character: 'marcus',
    chapter: 1,
    text: {
      ar: 'عثرنا على منشورات مجهولة المصدر تحرض العمال على الإضراب عن العمل غداً.',
      en: 'We found anonymous flyers inciting workers to go on strike tomorrow.',
    },
    left: {
      label: { ar: 'افتش المساكن واعتقل المحرضين', en: 'Search quarters & arrest instigators' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'استمع لمطالب العمال بهدوء', en: "Listen to workers' demands" },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's7_106_statues',
    character: 'noah',
    chapter: 2,
    text: {
      ar: 'أتباعي بدأوا بصنع تماثيل صغيرة لكائنات الأعماق من خردة المعادن. يضعونها عند أبواب المساكن للحماية.',
      en: 'My followers are crafting small statues of deep-sea entities from scrap metal, placing them at doors for protection.',
    },
    left: {
      label: { ar: 'صادر الخردة للمصانع', en: 'Seize scrap for factories' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -15 },
    },
    right: {
      label: { ar: 'اتركهم، الخرافات تمنحهم الأمل', en: 'Leave them, myths give hope' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's7_107_uranium',
    character: 'lyra',
    chapter: 2,
    text: {
      ar: 'رصدنا تآكلاً مغناطيسياً غريباً في قضبان اليورانيوم بالمفاعل. نحتاج لزيادة طاقة التبريد فوراً.',
      en: 'We detected strange magnetic erosion on reactor uranium rods. We need to boost cooling power immediately.',
    },
    left: {
      label: { ar: 'عزز التبريد بأقصى طاقة', en: 'Boost cooling to max' },
      effects: { oxygen: -15, order: 5, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'خفّض إنتاج الطاقة للنصف', en: 'Cut power output by half' },
      effects: { oxygen: 10, order: 0, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's7_108_helmets',
    character: 'marcus',
    chapter: 2,
    text: {
      ar: 'اختفى ثلاثة من حراس البوابة الشرقية أثناء مناوبتهم الليلية، ولم نجد سوى خوذاتهم مملوءة بماء البحر!',
      en: 'Three East Gate guards vanished during night shift; we only found their helmets filled with seawater!',
    },
    left: {
      label: { ar: 'أعلن حظر تجول ليلي', en: 'Declare night curfew' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'أبقِ الأمر سراً منعاً للذعر', en: 'Keep it secret to prevent panic' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's7_109_ringing',
    character: 'sara',
    chapter: 2,
    text: {
      ar: 'بعض السكان يشتكون من سماع طنين مستمر في آذانهم، ويدّعون أنهم يفهمون لغة الحيتان بالخارج!',
      en: "Some residents complain of constant ear ringing, claiming they can understand the whales' language outside!",
    },
    left: {
      label: { ar: 'أدخلهم المصح النفسي فوراً', en: 'Admit them to psych ward' },
      effects: { oxygen: 0, order: 10, resources: -10, sanity: 0 },
    },
    right: {
      label: { ar: 'أجرِ فحوصات سمعية دقيقة', en: 'Run detailed auditory tests' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 15 },
    },
  },
  {
    id: 's7_110_drinks',
    character: 'silas',
    chapter: 2,
    text: {
      ar: 'وجدتُ مخبأً قديماً لمشروبات الطاقة المحفوظة من قبل الكارثة. بيعها سيرفع نشاط العمال، لكنها تسبب الإدمان.',
      en: 'I found an old stash of pre-collapse energy drinks. Selling them boosts worker output, though they are addictive.',
    },
    left: {
      label: { ar: 'وزعها لزيادة الإنتاج', en: 'Distribute to boost output' },
      effects: { oxygen: 0, order: 0, resources: 20, sanity: -15 },
    },
    right: {
      label: { ar: 'أتلفها حفاظاً على صحتهم', en: 'Destroy them for health' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: 10 },
    },
  },
  {
    id: 's7_111_struts',
    character: 'kael',
    chapter: 2,
    text: {
      ar: 'ضغط الماء تسبب في انحناء طفيف في دعامات السقف الزجاجي. نحتاج لتفريغ خزانات الصابورة لتخفيف الوزن.',
      en: 'Water pressure caused slight bending in roof glass struts. We must empty ballast tanks to lighten the load.',
    },
    left: {
      label: { ar: 'فرّغ الخزانات فوراً', en: 'Empty tanks immediately' },
      effects: { oxygen: 15, order: -10, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'أضف دعامات فولاذية جديدة', en: 'Add new steel struts' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 10 },
    },
  },
  {
    id: 's7_112_silhouette',
    character: 'mira',
    chapter: 2,
    text: {
      ar: 'أثناء صيانة الكشافات، لمحتُ ظلاً بشرياً يسبح خارج الزجاج بدون بدلة غوص ثم اختفى في الظلام!',
      en: 'While fixing floodlights, I glimpsed a human silhouette swimming outside without a dive suit before vanishing!',
    },
    left: {
      label: { ar: 'أوقف عمليات الغوص ليومين', en: 'Halt all dives for two days' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'أرسل غواصة لمطاردته', en: 'Send a sub to chase it' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's7_113_cavern',
    character: 'vance',
    chapter: 2,
    text: {
      ar: 'السونار التقط صدى صوتياً يعود من تحت قاع المحيط، وكأن هناك كهفاً عملاقاً فارغاً أسفل القبة مباشرة!',
      en: 'Sonar caught an acoustic echo from beneath the seabed, as if a giant hollow cavern lies right under the dome!',
    },
    left: {
      label: { ar: 'احفر مجساً لاستكشاف الكهف', en: 'Drill a probe into the cavern' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -15 },
    },
    right: {
      label: { ar: 'لا تلمس القاع أبداً', en: 'Never touch the seabed' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 5 },
    },
  },
  {
    id: 's7_114_maps',
    character: 'elena',
    chapter: 2,
    text: {
      ar: 'اكتشفتُ أن جميع خرائط المحيط في حواسيبنا قد تم تعديلها وحذف إحداثيات السواحل القريبة منها!',
      en: 'I discovered all ocean maps in our computers were altered, with nearby coastline coordinates deleted!',
    },
    left: {
      label: { ar: 'أعد بناء الخرائط يدوياً', en: 'Reconstruct maps manually' },
      effects: { oxygen: -5, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'تجاهل الأمر، لا جدوى منه', en: 'Ignore it, no point now' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's7_115_ramming',
    character: 'thorne',
    chapter: 2,
    text: {
      ar: 'كائن بحري مدرع يضرب جدار القطاع الجنوبي برأسه منذ ساعات. الزجاج يهتز بعنف!',
      en: 'An armored sea creature has been ramming the South Sector wall for hours. The glass is shaking violently!',
    },
    left: {
      label: { ar: 'أطلق طوربيداً متفجراً', en: 'Fire an explosive torpedo' },
      effects: { oxygen: -15, order: 20, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'أرسل نبضة ضوئية معمية', en: 'Fire a blinding light pulse' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 5 },
    },
  },
  {
    id: 's7_116_symbols',
    character: 'aris',
    chapter: 2,
    text: {
      ar: 'الطحالب المضيئة خارج القبة بدأت تتجمع لتشكل رموزاً هندسية دقيقة أمام نوافذ المختبر!',
      en: 'Bioluminescent algae outside the dome are gathering into precise geometric symbols in front of lab windows!',
    },
    left: {
      label: { ar: 'صوّر الرموز وحللها', en: 'Photograph & decode symbols' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'نظف الزجاج بضغط الماء', en: 'Blast glass with water jets' },
      effects: { oxygen: -10, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's7_117_cardgame',
    character: 'mora',
    chapter: 2,
    text: {
      ar: 'انتشرت لعبة ورق غريبة بين السكان يتنبؤون فيها بيوم موتهم. الكآبة تخيم على الممرات.',
      en: 'A morbid card game spread among residents where they predict their death day. Gloom fills the corridors.',
    },
    left: {
      label: { ar: 'صادر الأوراق ونظم مسابقات', en: 'Confiscate cards & hold games' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'دعهم يفرغون مخاوفهم', en: 'Let them vent their fears' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's7_118_heartbeat',
    character: 'echo',
    chapter: 2,
    text: {
      ar: 'رصدتُ ارتفاعاً في نبضات قلب 60% من السكان في نفس اللحظة تماماً. السبب غير معروف.',
      en: 'I detected a simultaneous heart-rate spike in 60% of residents at the exact same second. Cause unknown.',
    },
    left: {
      label: { ar: 'أطلق غازاً مهدئاً في التهوية', en: 'Release calming gas in vents' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'سجّل الحدث كخلل في الحساسات', en: 'Log event as sensor glitch' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's7_119_currents',
    character: 'lyra',
    chapter: 2,
    text: {
      ar: 'يمكننا ربط مولدات القبة بالتيارات المائية السريعة لزيادة الأكسجين، لكن ذلك سيجذب الكائنات البحرية نحو التوربينات.',
      en: 'We can link dome generators to fast ocean currents for more oxygen, though it draws sea creatures to turbines.',
    },
    left: {
      label: { ar: 'اربطها بالتيارات فوراً', en: 'Link to currents now' },
      effects: { oxygen: 20, order: -15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اكتفِ بالطاقة النووية الحالية', en: 'Stick to current nuclear power' },
      effects: { oxygen: -10, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's7_120_spies',
    character: 'marcus',
    chapter: 2,
    text: {
      ar: 'ضابط شاب يطلب الإذن بتأسيس فرقة استطلاع سرية لمراقبة أتباع الراهب نوح.',
      en: "A young officer asks permission to form a secret squad to spy on Prophet Noah's followers.",
    },
    left: {
      label: { ar: 'وافق على تأسيس الفرقة', en: 'Approve the spy squad' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'ارفض، لا نريد جواسيس بيننا', en: 'Refuse, no spies among us' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's7_121_flour',
    character: 'silas',
    chapter: 2,
    text: {
      ar: 'عطل في مطبخ القطاع الغربي أحرق نصف مخزون الدقيق. يمكنني تعويضه من السوق السوداء بسعر باهظ.',
      en: 'A fire in the West Sector kitchen burned half the flour stock. I can replace it via black market at high cost.',
    },
    left: {
      label: { ar: 'اشترِ الدقيق فوراً', en: 'Buy the flour immediately' },
      effects: { oxygen: 0, order: -10, resources: 15, sanity: 0 },
    },
    right: {
      label: { ar: 'قلّص حصص الخبز هذا الأسبوع', en: 'Cut bread rations this week' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: -15 },
    },
  },
  {
    id: 's7_122_firstborn',
    character: 'sara',
    chapter: 2,
    text: {
      ar: 'ولادة أول طفل داخل القبة منذ الكارثة! السكان يريدون إقامة احتفال كبير بهذه المناسبة.',
      en: 'First baby born inside the dome since the collapse! Residents want to hold a huge celebration.',
    },
    left: {
      label: { ar: 'موّل الاحتفال من المخازن', en: 'Fund celebration from vaults' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 25 },
    },
    right: {
      label: { ar: 'احتفال بسيط لتوفير الموارد', en: 'Keep it small to save stocks' },
      effects: { oxygen: 0, order: 0, resources: 5, sanity: -5 },
    },
  },
  {
    id: 's7_123_alarm',
    character: 'kael',
    chapter: 2,
    text: {
      ar: 'جرس الإنذار الخاص بالضغط يعمل بالخطأ كل فجر ويوقظ القبة بأكملها. إصلاحه يتطلب إيقاف نظام الإنذار ليوم كامل.',
      en: 'The pressure alarm triggers falsely every dawn, waking the whole dome. Fixing it requires disabling alarms for a day.',
    },
    left: {
      label: { ar: 'أوقف الإنذار وأصلحه', en: 'Disable alarm and fix it' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'تحمّل الإزعاج حفاظاً على الأمان', en: 'Endure noise for safety' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's7_124_cable',
    character: 'mira',
    chapter: 2,
    text: {
      ar: 'وجدتُ كابلاً سميكاً يمتد من قاع القبة نحو الظلام الدامس، ولم يكن موجوداً في مخططات البناء!',
      en: "I found a thick cable running from the dome's base into the pitch dark, absent from all construction blueprints!",
    },
    left: {
      label: { ar: 'اقطع الكابل فوراً', en: 'Sever the cable immediately' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'تتبع مصدره بالكاميرات', en: 'Trace its source with cameras' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's7_125_warmcurrent',
    character: 'vance',
    chapter: 2,
    text: {
      ar: 'تيار مائي دافئ يمر فوق القبة الآن. يمكننا الصعود بالغواصة 500 متر لأعلى لالتقاط إشارات أوضح.',
      en: 'A warm current is passing above the dome. We can take the sub 500m higher to catch clearer signals.',
    },
    left: {
      label: { ar: 'أرسل الغواصة للأعلى', en: 'Send the sub upward' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'التزم بالعمق الآمن', en: 'Stay at safe depth' },
      effects: { oxygen: 5, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's8_126_watchers',
    character: 'elena',
    chapter: 3,
    text: {
      ar: "وجدنا قائمة بأسماء 'المراقبين' على سطح الأرض الذين يشاهدون بث الكاميرات من داخل بيوتنا كبرنامج ترفيهي!",
      en: "We found a list of 'Watchers' on the surface who view camera feeds from inside our homes as a reality show!",
    },
    left: {
      label: { ar: 'حطم كل كاميرات المراقبة', en: 'Smash all security cameras' },
      effects: { oxygen: 0, order: -20, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'تظاهر بأننا لا نعلم شيئاً', en: 'Pretend we know nothing' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's8_127_jamming',
    character: 'lyra',
    chapter: 3,
    text: {
      ar: 'يمكننا عكس قطبية مولدات القبة لتشويش أقمار التجسس فوق المحيط، لكن ذلك سيحرق نصف بطاريات الإضاءة.',
      en: 'We can reverse generator polarity to jam spy satellites above, though it will burn half our lighting batteries.',
    },
    left: {
      label: { ar: 'شغّل التشويش فوراً', en: 'Activate jamming now' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'حافظ على إضاءة القبة', en: 'Keep dome lights running' },
      effects: { oxygen: 10, order: -15, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's8_128_assassination',
    character: 'marcus',
    chapter: 3,
    text: {
      ar: 'أحد ضباطي يعرض خطة لاغتيال قائد المتمردين سراً لإنهاء الفوضى قبل يوم الصعود.',
      en: 'One of my officers proposes secretly assassinating the rebel leader to end chaos before Ascension Day.',
    },
    left: {
      label: { ar: 'وافق على الاغتيال السري', en: 'Approve secret assassination' },
      effects: { oxygen: 5, order: 20, resources: -10, sanity: -20 },
    },
    right: {
      label: { ar: 'ارفض، لا نريد دماءً بيننا', en: 'Refuse, no blood among us' },
      effects: { oxygen: -5, order: -15, resources: 5, sanity: 15 },
    },
  },
  {
    id: 's8_129_thermalsuits',
    character: 'silas',
    chapter: 3,
    text: {
      ar: 'جمعتُ كمية كبيرة من البدل الحرارية القديمة. بيعها للسكان سيريحهم، لكن الجيش يحتاجها لفرق الاقتحام.',
      en: 'I gathered a large batch of old thermal suits. Selling them comforts residents, but the army needs them for assault teams.',
    },
    left: {
      label: { ar: 'سلمها للجيش مجاناً', en: 'Hand them to the army' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'وزعها على العائلات', en: 'Distribute to families' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's8_130_supplycut',
    character: 'echo',
    chapter: 3,
    text: {
      ar: 'تحذير: تم تقليص شحنات الغذاء القادمة من السطح بنسبة 50% كعقوبة على انخفاض طاعة السكان.',
      en: 'Warning: Supply drops from the surface were cut by 50% as punishment for declining resident obedience.',
    },
    left: {
      label: { ar: 'افرض نظام التقشف الصارم', en: 'Enforce strict rationing' },
      effects: { oxygen: 0, order: 0, resources: 10, sanity: -20 },
    },
    right: {
      label: { ar: 'اقتحم مخازن الطوارئ المغلقة', en: 'Break into sealed vaults' },
      effects: { oxygen: 0, order: -10, resources: 20, sanity: 0 },
    },
  },
  {
    id: 's8_131_chips',
    character: 'sara',
    chapter: 3,
    text: {
      ar: 'اكتشفنا أن شرائح التتبع المزروعة في أعناقنا منذ الولادة ترسل إشارات حيوية للسطح! يمكنني إزالتها جراحياً.',
      en: 'Tracking chips implanted in our necks at birth send vitals to the surface! I can surgically remove them.',
    },
    left: {
      label: { ar: 'ابدأ عمليات الإزالة فوراً', en: 'Start removals immediately' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: 20 },
    },
    right: {
      label: { ar: 'اتركها حالياً، الوقت ضيق', en: 'Leave them for now' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's8_132_cargosub',
    character: 'vance',
    chapter: 3,
    text: {
      ar: "غواصة شحن غير مأهولة هبطت قرب القبة حاملةً رسالة من النخبة: 'استسلموا وسنمنحكم جزيرة معزولة'.",
      en: "An unmanned cargo sub landed near the dome carrying an elite message: 'Surrender and we grant you an isolated island'.",
    },
    left: {
      label: { ar: 'فجّر الغواصة بما فيها', en: 'Blow up the sub and cargo' },
      effects: { oxygen: 0, order: 15, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'صادر حمولتها من الطعام', en: 'Seize its food cargo' },
      effects: { oxygen: 0, order: -10, resources: 20, sanity: -15 },
    },
  },
  {
    id: 's8_133_paradise',
    character: 'noah',
    chapter: 3,
    text: {
      ar: 'أتباعي يقولون إن السطح مليء بالحروب والأمراض، وإن النخبة تكذب بشأن الجنة في الأعلى!',
      en: 'My followers say the surface is full of wars and plagues, and the elite are lying about paradise above!',
    },
    left: {
      label: { ar: 'اسكته، لا تزرع الشك الآن', en: 'Silence him, no doubts now' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'انشر تحذيره ليكون الناس مستعدين', en: 'Share warning to prepare people' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's8_134_drains',
    character: 'kael',
    chapter: 3,
    text: {
      ar: 'أنابيب الصرف الرئيسية مسدودة بسبب إلقاء السكان لأجهزة المراقبة المحطمة فيها!',
      en: 'Main drainage pipes are clogged because residents dumped smashed surveillance devices inside them!',
    },
    left: {
      label: { ar: 'أوقف المصانع لتنظيفها', en: 'Halt factories to clear them' },
      effects: { oxygen: 10, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'استخدم ضغط البخار لتفتيتها', en: 'Use steam pressure to blast them' },
      effects: { oxygen: -15, order: 0, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's8_135_mines',
    character: 'thorne',
    chapter: 3,
    text: {
      ar: 'رصدنا ألغاماً بحرية زُرعت حول القبة لمنع أي غواصة من الصعود فوق عمق 1000 متر.',
      en: 'We detected sea mines planted around the dome to stop any sub from rising above 1,000 meters.',
    },
    left: {
      label: { ar: 'أرسل غواصين لتفكيكها', en: 'Send divers to disarm them' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'استخدم طوربيدات لتفجيرها عن بُعد', en: 'Use torpedoes to detonate remotely' },
      effects: { oxygen: -15, order: 10, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's8_136_recorder',
    character: 'mira',
    chapter: 3,
    text: {
      ar: 'وجدتُ جهاز تسجيل صوتياً ألقاه أحد غواصي السطح.. يحمل خريطة لنقاط الضعف في قاعدتهم العائمة!',
      en: 'I found an audio recorder dropped by a surface diver.. It holds a map of weak points in their floating base!',
    },
    left: {
      label: { ar: 'سلمها للجنرال ثورون فوراً', en: 'Hand it to General Thorne' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'احتفظ بها في خزانتك السرية', en: 'Keep it in your secret safe' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's8_137_school',
    character: 'mora',
    chapter: 3,
    text: {
      ar: 'الأمهات يطلبن إقامة مدرسة سرية لتعليم الأطفال مهارات البقاء على سطح الأرض قبل أن نصعد.',
      en: 'Mothers ask to set up a secret school teaching kids surface survival skills before we ascend.',
    },
    left: {
      label: { ar: 'وافق وخصص لهم معلمين', en: 'Approve and assign teachers' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: 20 },
    },
    right: {
      label: { ar: 'ارفض، الكل يجب أن يعمل الآن', en: 'Refuse, everyone must work now' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -20 },
    },
  },
  {
    id: 's8_138_water',
    character: 'aris',
    chapter: 3,
    text: {
      ar: 'حللتُ عينات من المياه المرسلة في كبسولات السطح؛ إنها تحتوي على مواد تضعف العضلات تدريجياً لمنعنا من المقاومة.',
      en: 'I analyzed water samples from surface drops; they contain compounds that slowly weaken muscles to prevent resistance.',
    },
    left: {
      label: { ar: 'أوقف شرب مياه الكبسولات فوراً', en: 'Stop drinking drop water now' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 15 },
    },
    right: {
      label: { ar: 'أضف مضاداً كيميائياً سراً', en: 'Add a secret chemical antidote' },
      effects: { oxygen: -10, order: 0, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's8_139_atlantis4',
    character: 'echo',
    chapter: 3,
    text: {
      ar: "رصدتُ إشارة استغاثة مشفرة قادمة من قبة مجاورة تسمى 'أتلانتس 4'! هل نرد على ندائهم؟",
      en: "I detected an encrypted distress signal from a neighboring dome called 'Atlantis 4'! Answer their call?",
    },
    left: {
      label: { ar: 'ردّ عليهم وانسق معهم', en: 'Reply and coordinate with them' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'تجاهلها، قد يكون فخاً من السطح', en: 'Ignore, could be a surface trap' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's8_140_blackout',
    character: 'lyra',
    chapter: 3,
    text: {
      ar: 'بطاريات الغواصات تحتاج لشحن سريع قبل ساعة الصفر، مما سيسبب انقطاعاً للتيار في المساكن طوال الليل.',
      en: 'Sub batteries need fast charging before zero hour, causing a residential blackout all night.',
    },
    left: {
      label: { ar: 'اشحن الغواصات طوال الليل', en: 'Charge subs all night' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'أجّل الشحن حفاظاً على هدوء الناس', en: 'Delay charging to keep calm' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's8_141_cache',
    character: 'marcus',
    chapter: 3,
    text: {
      ar: 'عثرنا على مخبأ أسلحة حديثة خلف جدار مكتبك القديم! يبدو أن المُشرف السابق كان يخطط لثورة قبل موته.',
      en: 'We found a modern weapons cache behind your old office wall! The previous Overseer was planning a revolt before dying.',
    },
    left: {
      label: { ar: 'وزّع الأسلحة على الحرس الموالين', en: 'Give weapons to loyal guards' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'احتفظ بها لفرقة الاقتحام الخاصة', en: 'Keep for special assault squad' },
      effects: { oxygen: 0, order: 10, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's8_142_agent',
    character: 'silas',
    chapter: 3,
    text: {
      ar: 'أحد عملاء النخبة قبضنا عليه يحاول تسميم خزان الأكسجين الرئيسي. يعرض علينا رموز فك التشفير مقابل حياته.',
      en: 'We caught an elite agent trying to poison the main oxygen tank. He offers decryption codes in exchange for his life.',
    },
    left: {
      label: { ar: 'اقبل الصفقة وخذ الرموز', en: 'Accept deal and take codes' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'أعدمه فوراً أمام الحرس', en: 'Execute him before the guards' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's8_143_kidnapped',
    character: 'elena',
    chapter: 3,
    text: {
      ar: 'وجدنا وثائق تثبت أن أسلافنا لم ينزلوا للقبة هرباً من الشمس، بل تم اختطافهم وتنويمهم مغناطيسياً!',
      en: "Documents prove our ancestors didn't flee the sun; they were kidnapped and hypnotized into entering the dome!",
    },
    left: {
      label: { ar: 'انشر الوثائق لإشعال الحماس', en: 'Publish docs to ignite fury' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'اخفها حتى لا يصاب الناس بالجنون', en: 'Hide them to prevent madness' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's8_144_westgate',
    character: 'vance',
    chapter: 3,
    text: {
      ar: 'تيار مائي عميق يعيق خروج الغواصات من البوابة الغربية. نحتاج لتفجير الصخور التي تسد الممر.',
      en: 'A deep current blocks subs exiting the West Gate. We must blast the rocks obstructing the passage.',
    },
    left: {
      label: { ar: 'فجّر الصخور بالديناميت', en: 'Blast rocks with dynamite' },
      effects: { oxygen: -10, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'ابحث عن ممر بديل أطول', en: 'Search for a longer bypass' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's8_145_medsub',
    character: 'sara',
    chapter: 3,
    text: {
      ar: 'كبار السن والمرضى يخشون ألا يتحملوا ضغط الصعود السريع في الغواصات. يطلبون تجهيز غواصة طبية خاصة.',
      en: "Elders and sick fear they won't survive rapid sub ascent pressure. They ask for a dedicated medical sub.",
    },
    left: {
      label: { ar: 'جهّز غواصة طبية لهم', en: 'Equip a medical sub for them' },
      effects: { oxygen: 0, order: 0, resources: -20, sanity: 20 },
    },
    right: {
      label: { ar: 'لا نملك وقتاً أو موارد كافية', en: 'Not enough time or resources' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's8_146_moon',
    character: 'noah',
    chapter: 3,
    text: {
      ar: "أتباعي سمعوا دقات منتظمة على الزجاج تقول: 'البوابة ستُفتح عند اكتمال القمر في الأعلى'.",
      en: "My followers heard rhythmic knocks on the glass saying: 'The gate opens when the moon is full above'.",
    },
    left: {
      label: { ar: 'استعد للتحرك في ذلك الموعد', en: 'Prepare to move at that time' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'لا تبنِ خططك على الخرافات', en: "Don't base plans on myths" },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's8_147_filters',
    character: 'kael',
    chapter: 3,
    text: {
      ar: 'نظام تنقية الهواء يعمل بالحد الأقصى، والفلاتر الاحتياطية أوشكت على النفاد تماماً.',
      en: 'Air purification is running at max capacity, and spare filters are nearly completely depleted.',
    },
    left: {
      label: { ar: 'اصنع فلاتر من أقمشة المساكن', en: 'Craft filters from housing fabrics' },
      effects: { oxygen: 15, order: 0, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'قلّص ضخ الأكسجين ليلاً', en: 'Reduce oxygen flow at night' },
      effects: { oxygen: -15, order: 0, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's8_148_spysub',
    character: 'thorne',
    chapter: 3,
    text: {
      ar: 'رصدنا غواصة تجسس صغيرة تابعة للسطح تحاول الالتصاق بسطح القبة لزرع أجهزة تنصت.',
      en: 'We spotted a tiny surface spy sub trying to latch onto the dome roof to plant listening bugs.',
    },
    left: {
      label: { ar: 'أرسل غواصين لأسرها سليمة', en: 'Send divers to capture it intact' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'اسحقها بذراع الرافعة الخارجية', en: 'Crush it with outer crane arm' },
      effects: { oxygen: -5, order: 10, resources: 0, sanity: -5 },
    },
  },
  {
    id: 's8_149_shockwave',
    character: 'mira',
    chapter: 3,
    text: {
      ar: 'أثناء تفكيك الألغام، انفجر لغم بعيد وتسبب في موجة صدمة حطمت كشافات القطاع الشمالي!',
      en: 'While disarming mines, a distant mine detonated, sending a shockwave that shattered North Sector floodlights!',
    },
    left: {
      label: { ar: 'أصلح الكشافات فوراً', en: 'Repair floodlights immediately' },
      effects: { oxygen: -15, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'اعتمد على السونار في الظلام', en: 'Rely on sonar in the dark' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's8_150_farewells',
    character: 'mora',
    chapter: 3,
    text: {
      ar: 'السكان بدأوا بتوزيع ممتلكاتهم وتوديع بعضهم استعداداً ليوم الخروج الكبير. الأجواء مشحونة بالعواطف.',
      en: 'Residents started sharing belongings and saying goodbyes ahead of the big departure. Emotions run high.',
    },
    left: {
      label: { ar: 'ألقِ خطاباً يبث الأمل والقوة', en: 'Give a speech of hope & strength' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'اطلب من الحرس ضبط النظام', en: 'Order guards to maintain order' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's9_151_bombardment',
    character: 'echo',
    chapter: 4,
    text: {
      ar: 'تحذير حرج: دروع القبة الخارجية تتعرض لقصف سوناري مركز من سفن السطح. الطاقة تنخفض بسرعة!',
      en: 'Critical warning: Outer dome shields are under concentrated sonar bombardment from surface ships. Power dropping fast!',
    },
    left: {
      label: { ar: 'حوّل كل طاقة المساكن للدروع', en: 'Divert residential power to shields' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'أطلق شحنات تشويش صوتية', en: 'Fire acoustic jamming charges' },
      effects: { oxygen: -15, order: 10, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's9_152_surrender',
    character: 'marcus',
    chapter: 4,
    text: {
      ar: 'بعض الجنود المنهكين يريدون فتح بوابات الاستسلام لحراس السطح حقناً للدماء.',
      en: 'Some exhausted soldiers want to open surrender gates to surface guards to prevent bloodshed.',
    },
    left: {
      label: { ar: 'أعدمهم بتهمة الخيانة العظمى', en: 'Execute them for high treason' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -20 },
    },
    right: {
      label: { ar: 'اسجنهم وبدّل مواقع الحراسة', en: 'Imprison them & rotate guards' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's9_153_core',
    character: 'lyra',
    chapter: 4,
    text: {
      ar: 'قلب المفاعل النووي يرتجف بعنف بسبب الانفجارات الخارجية! يمكننا ضخ ماء بارد لكنه سيلوث خزانات الشرب.',
      en: 'The nuclear core is shaking violently from outside blasts! We can pump cold water, but it taints drinking tanks.',
    },
    left: {
      label: { ar: 'برّد المفاعل وأنقذنا من الانفجار', en: 'Cool reactor to prevent meltdown' },
      effects: { oxygen: 20, order: 10, resources: -20, sanity: 0 },
    },
    right: {
      label: { ar: 'اعتمد على التبريد الهوائي الخطر', en: 'Rely on risky air cooling' },
      effects: { oxygen: -20, order: 0, resources: 10, sanity: -10 },
    },
  },
  {
    id: 's9_154_choir',
    character: 'noah',
    chapter: 4,
    text: {
      ar: 'كائنات الأعماق تصدر أصواتاً تشبه الغناء الجماعي حول القبة.. أتباعي يريدون خلع بدلاتهم والسباحة إليها!',
      en: 'Deep entities are emitting choir-like sounds around the dome.. My followers want to strip their suits and swim out!',
    },
    left: {
      label: { ar: 'أغلق البوابات وأطلق غازاً منوماً', en: 'Lock gates & release sleeping gas' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'دعهم يصلّون داخل القاعة الكبرى', en: 'Let them pray in the main hall' },
      effects: { oxygen: 0, order: -15, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's9_155_wounded',
    character: 'sara',
    chapter: 4,
    text: {
      ar: 'الجرحى يتكدسون في الممرات بعد القصف الأخير، ومخزون المخدرات الطبية نفد تماماً!',
      en: 'Wounded residents crowd the corridors after the latest shelling, and medical anesthetics are completely gone!',
    },
    left: {
      label: { ar: 'استخدم الكحول الصناعي للتعقيم', en: 'Use industrial alcohol to sterilize' },
      effects: { oxygen: 0, order: 0, resources: -15, sanity: -10 },
    },
    right: {
      label: { ar: 'عالج الحالات الحرجة فقط', en: 'Treat critical cases only' },
      effects: { oxygen: 0, order: 0, resources: 10, sanity: -20 },
    },
  },
  {
    id: 's9_156_vault',
    character: 'silas',
    chapter: 4,
    text: {
      ar: 'فتحتُ قبوي الشخصي الأخير؛ لدي طعام يكفي لثلاثة أيام وذخيرة ثقيلة. لمن نعطي الأولوية؟',
      en: 'I opened my final personal vault; I have food for three days and heavy ammo. Who gets priority?',
    },
    left: {
      label: { ar: 'وزع الطعام على العائلات الجائعة', en: 'Give food to starving families' },
      effects: { oxygen: 0, order: 0, resources: 20, sanity: 15 },
    },
    right: {
      label: { ar: 'سلّم الذخيرة لجنود الجبهة', en: 'Hand ammo to frontline soldiers' },
      effects: { oxygen: 0, order: 20, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's9_157_bulkhead',
    character: 'kael',
    chapter: 4,
    text: {
      ar: 'شرخ عملاق ظهر في قبة القطاع الشرقي! الماء يتدفق بقوة ويجب إغلاق البوابة الفولاذية على من بالداخل فوراً!',
      en: 'A massive crack split the East Sector dome! Water is gushing in; we must seal the steel bulkhead on those inside now!',
    },
    left: {
      label: { ar: 'أغلق البوابة وأنقذ بقية القبة', en: 'Seal bulkhead & save the rest' },
      effects: { oxygen: 15, order: 10, resources: 5, sanity: -25 },
    },
    right: {
      label: { ar: 'أرسل فرق إنقاذ لإخراجهم أولاً', en: 'Send rescue teams to pull them out' },
      effects: { oxygen: -20, order: -5, resources: -10, sanity: 20 },
    },
  },
  {
    id: 's9_158_engine',
    character: 'vance',
    chapter: 4,
    text: {
      ar: 'إحدى غواصات الهروب أصيبت في محركها الرئيسي. إصلاحها سيؤخر الإطلاق الكبير لعدة ساعات.',
      en: 'One escape sub took a hit to its main engine. Repairing it will delay the grand launch by several hours.',
    },
    left: {
      label: { ar: 'أصلحها، لن نترك أحداً خلفنا', en: 'Repair it, leave no one behind' },
      effects: { oxygen: -15, order: 0, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'فكّكها واستخدم قطعها للبقية', en: 'Salvage its parts for the rest' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: -20 },
    },
  },
  {
    id: 's9_159_torpedo',
    character: 'thorne',
    chapter: 4,
    text: {
      ar: 'غواصة قيادة تابعة لحراس السطح اقتربت لتوجيه ضربة قاضية للمفاعل. لدينا طوربيد نووي تكتيكي واحد فقط!',
      en: 'A surface-guard command sub moved in for a lethal strike on the reactor. We have only one tactical nuclear torpedo!',
    },
    left: {
      label: { ar: 'أطلقه ودمّر غواصتهم فوراً', en: 'Fire it and destroy their sub now' },
      effects: { oxygen: -15, order: 25, resources: -10, sanity: 10 },
    },
    right: {
      label: { ar: 'احتفظ به للحظة النهائية', en: 'Save it for the final moment' },
      effects: { oxygen: 10, order: -20, resources: 10, sanity: -10 },
    },
  },
  {
    id: 's9_160_rudders',
    character: 'mira',
    chapter: 4,
    text: {
      ar: 'شظايا القصف علقت في دفة التوجيه الخارجية لغواصات الصعود. سأخرج لقصها بالليزر تحت القصف!',
      en: "Blast shrapnel jammed the external steering rudders of the ascent subs. I'll go cut them with a laser under fire!",
    },
    left: {
      label: { ar: 'اذهبي مع تغطية نارية', en: 'Go with heavy covering fire' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'ارفضي، هذه مهمة انتحارية', en: "Refuse, it's a suicide mission" },
      effects: { oxygen: 5, order: -15, resources: 0, sanity: -5 },
    },
  },
  {
    id: 's9_161_servers',
    character: 'elena',
    chapter: 4,
    text: {
      ar: 'حواسيب الأرشيف تحترق بسبب ارتفاع الحرارة! لا وقت لإنقاذ كل تاريخ البشرية.. ماذا نأخذ معنا؟',
      en: 'Archive servers are burning from overheating! No time to save all human history.. What do we take?',
    },
    left: {
      label: { ar: 'سجلات العلوم والطب والهندسة', en: 'Science, medicine & engineering logs' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: 5 },
    },
    right: {
      label: { ar: 'أدلة جرائم النخبة وحقيقة التجربة', en: 'Evidence of elite crimes & experiment' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's9_162_creatures',
    character: 'aris',
    chapter: 4,
    text: {
      ar: 'الكائنات البحرية العملاقة تهاجم سفن السطح في الأعلى وتغرقها! البحر نفسه يقاتل معنا الآن!',
      en: 'Giant sea creatures are attacking and sinking surface ships above! The ocean itself is fighting alongside us!',
    },
    left: {
      label: { ar: 'أرسل إشارات ضوئية لتوجيهها', en: 'Send light signals to guide them' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'استغل الفوضى لتعزيز دفاعاتنا', en: 'Use chaos to reinforce defenses' },
      effects: { oxygen: 10, order: 0, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's9_163_singing',
    character: 'mora',
    chapter: 4,
    text: {
      ar: 'الأطفال يبكون من صوت الانفجارات التي تهز القبة. طلبت من السكان الغناء معاً لتهدئة روعهم.',
      en: 'Children are crying from blasts shaking the dome. I asked residents to sing together to calm their fears.',
    },
    left: {
      label: { ar: 'شجّعهم عبر مكبرات الصوت', en: 'Encourage them over loudspeakers' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 25 },
    },
    right: {
      label: { ar: 'اطلب الصمت التام لتوفير الأكسجين', en: 'Demand total silence to save O2' },
      effects: { oxygen: 15, order: 0, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's10_164_lastresort',
    character: 'echo',
    chapter: 4,
    text: {
      ar: 'بروتوكول الملاذ الأخير: يمكنني إغلاق كافة الممرات غير الحيوية وضخ كل الأكسجين المتبقي لغرفة القيادة والغواصات فقط.',
      en: 'Last Resort Protocol: I can seal all non-vital corridors and pump all remaining oxygen solely to Command and the subs.',
    },
    left: {
      label: { ar: 'ارفض، سنعيش أو نموت معاً', en: 'Refuse, we live or die together' },
      effects: { oxygen: -15, order: 10, resources: -5, sanity: 20 },
    },
    right: {
      label: { ar: 'نفّذ البروتوكول لإنقاذ النخبة', en: 'Execute protocol to save the few' },
      effects: { oxygen: 20, order: -15, resources: 5, sanity: -20 },
    },
  },
  {
    id: 's10_165_charges',
    character: 'lyra',
    chapter: 4,
    text: {
      ar: 'يمكننا تحويل وقود المفاعل الاحتياطي إلى متفجرات حرارية لتفجير الجليد والجبال البحرية التي تسد طريق الغواصات.',
      en: 'We can convert backup reactor fuel into thermal charges to blast ice and sea mounts blocking the subs.',
    },
    left: {
      label: { ar: 'اصنع المتفجرات فوراً', en: 'Craft the explosives now' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'احتفظ بالوقود لتوليد الأكسجين', en: 'Keep fuel for oxygen generation' },
      effects: { oxygen: 15, order: -10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's10_166_traitor',
    character: 'marcus',
    chapter: 4,
    text: {
      ar: 'اكتشفنا أن أحد مساعديك المقربين يرسل إحداثيات غواصاتنا لحراس السطح عبر جهاز إرسال مخفي في حذائه!',
      en: 'We caught one of your close aides transmitting our sub coordinates to surface guards via a bug in his boot!',
    },
    left: {
      label: { ar: 'أرسله لمحاكمة عسكرية فورية', en: 'Send to immediate court-martial' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'أجبره على إرسال إحداثيات كاذبة', en: 'Force him to send false coordinates' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: 5 },
    },
  },
  {
    id: 's10_167_fumes',
    character: 'sara',
    chapter: 4,
    text: {
      ar: 'تسربت غازات سامة من البطاريات المحترقة في القطاع السفلي. نحتاج لتوزيع أقنعة الأكسجين الاحتياطية على العمال.',
      en: 'Toxic fumes leaked from burned batteries in the lower sector. We need to distribute spare oxygen masks to workers.',
    },
    left: {
      label: { ar: 'وزّع الأقنعة فوراً', en: 'Distribute masks immediately' },
      effects: { oxygen: -15, order: 0, resources: -10, sanity: 15 },
    },
    right: {
      label: { ar: 'أخلِ القطاع وأغلقه تماماً', en: 'Evacuate and seal the sector' },
      effects: { oxygen: 10, order: 0, resources: -15, sanity: -10 },
    },
  },
  {
    id: 's10_168_bags',
    character: 'silas',
    chapter: 4,
    text: {
      ar: 'السكان يتدافعون عند بوابات الغواصات ويحملون حقائب ثقيلة جداً قد تسبب غرق الغواصات بسبب الوزن الزائد!',
      en: 'Residents are crowding sub gates carrying heavy bags that could sink the subs from excess weight!',
    },
    left: {
      label: { ar: 'صادر كل الحقائب فوراً', en: 'Confiscate all bags immediately' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'اسمح بحقيبة صغيرة لكل عائلة', en: 'Allow one small bag per family' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's10_169_cable',
    character: 'kael',
    chapter: 4,
    text: {
      ar: 'المضخات الرئيسية توقفت بسبب انقطاع الكابل المركزي! يجب أن ينزل فريق صيانة وسط المياه المكهربة لإصلاحه.',
      en: 'Main pumps stalled due to a severed central cable! A repair team must wade into electrified water to fix it.',
    },
    left: {
      label: { ar: 'أرسل فريق المتطوعين الشجعان', en: 'Send brave volunteer team' },
      effects: { oxygen: 20, order: 0, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'اقطع الكهرباء كلياً أثناء الإصلاح', en: 'Cut all power during repair' },
      effects: { oxygen: -15, order: -10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's10_170_compass',
    character: 'vance',
    chapter: 4,
    text: {
      ar: 'أنظمة الملاحة في الغواصات تعطلت بسبب التشويش المغناطيسي! سنضطر للإبحار بالاعتماد على البوصلة اليدوية والخرائط الورقية.',
      en: 'Sub navigation systems fried from magnetic jamming! We must navigate using manual compasses and paper maps.',
    },
    left: {
      label: { ar: 'درّب الطواقم على الملاحة اليدوية', en: 'Train crews on manual navigation' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 10 },
    },
    right: {
      label: { ar: 'أطلق عوامات توجيه صوتية', en: 'Launch acoustic guide buoys' },
      effects: { oxygen: 0, order: 15, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's10_171_vision',
    character: 'noah',
    chapter: 4,
    text: {
      ar: 'رأيتُ في رؤياي أن بوابة السطح مغلقة بسلسلة من الألغام الذكية، وأن المفتاح الوحيد لتعطيلها موجود في خوادم إيكو!',
      en: "I saw in a vision that the surface gate is locked by smart mines, and the only disarm key lies in ECHO's servers!",
    },
    left: {
      label: { ar: 'اخترق خوادم إيكو للبحث عن المفتاح', en: 'Hack ECHO servers for the key' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'تجاهل الرؤيا واعتمد على المدافع', en: 'Ignore vision and rely on cannons' },
      effects: { oxygen: 0, order: -10, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's10_172_raiders',
    character: 'thorne',
    chapter: 4,
    text: {
      ar: 'قوات الإنزال البحري للسطح تحاول قطع أنابيب الأكسجين الخارجية التي تغذي غواصات الهروب!',
      en: 'Surface marine raiders are trying to cut the external oxygen hoses feeding our escape subs!',
    },
    left: {
      label: { ar: 'أرسل غواصينا للاشتباك معهم', en: 'Send our divers to engage them' },
      effects: { oxygen: -10, order: 20, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'افصل الأنابيب واعتمد على الخزانات', en: 'Detach hoses & rely on tanks' },
      effects: { oxygen: -15, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's10_173_reconplane',
    character: 'mira',
    chapter: 4,
    text: {
      ar: 'وجدتُ طائرة استطلاع غارقة فوق القبة مباشرة؛ بطاريتها النووية الصغيرة لا تزال تعمل ويمكننا ربطها بالشبكة!',
      en: 'I found a sunken recon plane right above the dome; its micro-nuclear battery still works and can be wired to our grid!',
    },
    left: {
      label: { ar: 'اسحبها واربطها بالمفاعل', en: 'Haul and wire it to reactor' },
      effects: { oxygen: 20, order: 0, resources: 10, sanity: 0 },
    },
    right: {
      label: { ar: 'خطرة جداً، قد تنفجر بنا', en: 'Too risky, it might blow up' },
      effects: { oxygen: -10, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's10_174_voicememo',
    character: 'elena',
    chapter: 4,
    text: {
      ar: "وجدنا رسالة صوتية مسجلة بصوتك أنت.. قبل أن تفقد ذاكرتك! تقول فيها: 'لا تصدق أحداً، حتى نفسك'.",
      en: "We found a voice memo recorded in your own voice.. before your memory loss! It says: 'Trust no one, not even yourself'.",
    },
    left: {
      label: { ar: 'أذعها لتنبيه الجميع من الخيانة', en: 'Broadcast to warn of betrayal' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'امسحها، الماضي انتهى', en: 'Delete it, the past is dead' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's10_175_serum',
    character: 'aris',
    chapter: 4,
    text: {
      ar: 'عينات المصل المضاد للضغط تكفي لنصف السكان فقط! البقية سيضطرون للصعود ببطء شديد في غواصات الشحن.',
      en: 'Pressure-shield serum vials are only enough for half the people! The rest must ascend very slowly in cargo subs.',
    },
    left: {
      label: { ar: 'أعطِ المصل للأطفال والمرضى أولاً', en: 'Give serum to kids & sick first' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'أعطه للجنود والطيارين لحمايتنا', en: 'Give to soldiers & pilots to protect us' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's10_176_emblem',
    character: 'mora',
    chapter: 4,
    text: {
      ar: "السكان رسموا رمز 'أتلانتس 9' على وجوههم كشعار للوحدة والصمود في الساعات الأخيرة.",
      en: "Residents painted the 'Atlantis 9' emblem on their faces as a symbol of unity and resilience in the final hours.",
    },
    left: {
      label: { ar: 'ارسم الرمز على وجهك معهم', en: 'Paint the emblem on your face too' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: 25 },
    },
    right: {
      label: { ar: 'حافظ على مظهرك الرسمي كقائد', en: 'Keep your formal commander look' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's11_177_virus',
    character: 'echo',
    chapter: 4,
    text: {
      ar: 'تم رصد فيروس رقمي مجهول ينتشر في أنظمة التحكم بالبوابات! قد يفتح بوابات الضغط عن طريق الخطأ.',
      en: 'An unknown digital virus was detected spreading in gate controls! It might open pressure airlocks by mistake.',
    },
    left: {
      label: { ar: 'افصل الشبكة وتحكم يدوياً', en: 'Disconnect grid & go manual' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'أطلق برنامج الحماية المضاد', en: 'Launch counter-firewall program' },
      effects: { oxygen: -15, order: 10, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's11_178_medpower',
    character: 'lyra',
    chapter: 4,
    text: {
      ar: 'بطاريات الطوارئ في القطاع الطبي تنفد بسرعة. يمكننا تحويل الطاقة من مصانع الأكسجين لإنقاذ الأجهزة الطبية.',
      en: 'Emergency batteries in the medical wing are draining fast. We can divert power from oxygen plants to save life support.',
    },
    left: {
      label: { ar: 'حوّل الطاقة للمستشفى فوراً', en: 'Divert power to hospital now' },
      effects: { oxygen: -20, order: 0, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'حافظ على إنتاج الأكسجين', en: 'Keep oxygen output steady' },
      effects: { oxygen: 15, order: 0, resources: 0, sanity: -20 },
    },
  },
  {
    id: 's11_179_depot',
    character: 'marcus',
    chapter: 4,
    text: {
      ar: 'مجموعة من السكان المسلحين استولوا على مخزن المؤن الرئيسي ويطالبون بحصص مضاعفة لعائلاتهم.',
      en: 'A group of armed residents seized the main supply depot and demand double rations for their families.',
    },
    left: {
      label: { ar: 'اقتحم المخزن بالقوة', en: 'Storm the depot by force' },
      effects: { oxygen: 0, order: 20, resources: 10, sanity: -20 },
    },
    right: {
      label: { ar: 'فاوضهم وتقاسم المخزون', en: 'Negotiate and share stocks' },
      effects: { oxygen: 0, order: -15, resources: -15, sanity: 15 },
    },
  },
  {
    id: 's11_180_safe',
    character: 'silas',
    chapter: 4,
    text: {
      ar: 'عثرتُ على خزينة سرية تعود لمدير المشروع القديم؛ بداخلها سبائك ذهب وبطاريات ليثيوم عالية الكثافة!',
      en: 'I found a secret safe belonging to the old project director; inside are gold bars and high-density lithium batteries!',
    },
    left: {
      label: { ar: 'استخدم البطاريات لتعزيز الطاقة', en: 'Use batteries to boost power' },
      effects: { oxygen: 20, order: 0, resources: 10, sanity: 0 },
    },
    right: {
      label: { ar: 'وزّع الذهب لرفع معنويات الناس', en: 'Distribute gold to boost morale' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: 20 },
    },
  },
  {
    id: 's11_181_stimulants',
    character: 'sara',
    chapter: 4,
    text: {
      ar: 'الإرهاق الشديد يسبب نوبات إغماء متكررة بين الطيارين والمهندسين. نحتاج لصرف منشطات طبية قوية لهم.',
      en: 'Extreme exhaustion is causing frequent blackouts among pilots and engineers. We need to administer strong stimulants.',
    },
    left: {
      label: { ar: 'اصرف المنشطات رغم مخاطرها', en: 'Give stimulants despite risks' },
      effects: { oxygen: 15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'امنحهم 4 ساعات نوم إجبارية', en: 'Grant 4 hours mandatory sleep' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 15 },
    },
  },
  {
    id: 's11_182_valve',
    character: 'kael',
    chapter: 4,
    text: {
      ar: 'أحد صمامات التصريف الرئيسية علق في وضع الفتح، ويسحب كميات كبيرة من الهواء النقي نحو المحيط!',
      en: 'A main exhaust valve is jammed open, sucking massive amounts of fresh air straight out into the ocean!',
    },
    left: {
      label: { ar: 'فجّر الصمام لإغلاقه بالردم', en: 'Blast valve to seal with rubble' },
      effects: { oxygen: 15, order: 0, resources: -15, sanity: 0 },
    },
    right: {
      label: { ar: 'أرسل فريق لحام لغلقه يدوياً', en: 'Send welding team to seal manually' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's11_183_current',
    character: 'vance',
    chapter: 4,
    text: {
      ar: 'تيار مائي دافئ يصعد من قاع الخندق بقوة هائلة! إذا ركبناه بالغواصات سنصل للسطح بنصف الوقت ونوفر الوقود.',
      en: 'A warm thermal current is rising from the trench with massive force! Riding it halves ascent time and saves fuel.',
    },
    left: {
      label: { ar: 'استغل التيار الصاعد فوراً', en: 'Ride the rising current now' },
      effects: { oxygen: 15, order: 0, resources: 15, sanity: 0 },
    },
    right: {
      label: { ar: 'تجنبه، قد يحطم الغواصات', en: 'Avoid it, it could crush subs' },
      effects: { oxygen: -10, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's11_184_ritual',
    character: 'noah',
    chapter: 4,
    text: {
      ar: 'أتباعي جمعوا كل الرموز والوثائق القديمة ويريدون حرقها في الساحة كإعلان لبداية حياة جديدة.',
      en: 'My followers gathered all old symbols and documents and want to burn them in the plaza to mark a new beginning.',
    },
    left: {
      label: { ar: 'اسمح لهم بطقوس البداية الجديدة', en: 'Allow the new beginning ritual' },
      effects: { oxygen: 0, order: -10, resources: 0, sanity: 20 },
    },
    right: {
      label: { ar: 'امنع الحرق، الدخان سيلوث الهواء', en: 'Stop burning, smoke pollutes air' },
      effects: { oxygen: 0, order: 15, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's11_185_depthcharges',
    character: 'thorne',
    chapter: 4,
    text: {
      ar: 'سفن السطح بدأت بإسقاط قنابل أعماق عشوائية! القبة تهتز كأنها في وسط زلزال مدمر.',
      en: 'Surface ships started dropping random depth charges! The dome is shaking as if caught in a devastating earthquake.',
    },
    left: {
      label: { ar: 'أطفئ كل المحركات لتضليلهم', en: 'Shut all engines to fool sonar' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: -10 },
    },
    right: {
      label: { ar: 'أطلق بالونات تمويه معدنية', en: 'Launch metallic decoy balloons' },
      effects: { oxygen: -5, order: 20, resources: -15, sanity: 0 },
    },
  },
  {
    id: 's11_186_tunnel',
    character: 'mira',
    chapter: 4,
    text: {
      ar: 'اكتشفتُ نفقاً مائياً طبيعياً محفوراً في الجبل الصخري المجاور يقود للأعلى بعيداً عن رادارات السطح!',
      en: 'I discovered a natural underwater tunnel carved in the adjacent rock mountain leading upward away from surface radars!',
    },
    left: {
      label: { ar: 'اجعله مسار الهروب السري', en: 'Make it our secret escape route' },
      effects: { oxygen: 0, order: 20, resources: 0, sanity: 15 },
    },
    right: {
      label: { ar: 'أرسل غواصة استطلاع لفحصه أولاً', en: 'Send scout sub to check it first' },
      effects: { oxygen: -10, order: 0, resources: -10, sanity: 0 },
    },
  },
  {
    id: 's11_187_solopod',
    character: 'elena',
    chapter: 4,
    text: {
      ar: 'عثرتُ على مخطط هندسي يثبت وجود كبسولة نجاة فاخرة مخصصة للمُشرف وحده في قاع غرفة التحكم!',
      en: 'I found a blueprint proving a luxury solo escape pod for the Overseer alone exists beneath the control room!',
    },
    left: {
      label: { ar: 'فكّكها وحوّلها لقطع غيار للجميع', en: 'Dismantle into parts for everyone' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: 20 },
    },
    right: {
      label: { ar: 'أبقها سراً كخطة طوارئ أخيرة', en: 'Keep it secret as a last resort' },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -15 },
    },
  },
  {
    id: 's11_188_ultrasonic',
    character: 'aris',
    chapter: 4,
    text: {
      ar: 'طورتُ جهازاً يبعث ترددات فوق صوتية تهدئ الكائنات البحرية المفترسة وتجعلها تحمي غواصاتنا.',
      en: 'I built a device emitting ultrasonic frequencies that calm predatory sea creatures and make them guard our subs.',
    },
    left: {
      label: { ar: 'ثبّت الجهاز على كل الغواصات', en: 'Mount device on all subs' },
      effects: { oxygen: -10, order: 20, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'لا تعتمد على سلوك الوحوش', en: "Don't rely on monster behavior" },
      effects: { oxygen: 5, order: -10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's11_189_memorial',
    character: 'mora',
    chapter: 4,
    text: {
      ar: 'الأمهات يطلبن إقامة جدار تذكاري نكتب عليه أسماء كل من ضحوا بحياتهم منذ تأسيس القبة وحتى اليوم.',
      en: 'Mothers ask to build a memorial wall inscribed with the names of everyone who sacrificed their lives since the dome began.',
    },
    left: {
      label: { ar: 'انقش الأسماء على جدار الساحة', en: 'Engrave names on the plaza wall' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: 25 },
    },
    right: {
      label: { ar: 'سنبنيه بعد أن نصل للسطح أحراراً', en: "We'll build it once free on the surface" },
      effects: { oxygen: 0, order: 10, resources: 0, sanity: -10 },
    },
  },
  {
    id: 's12_190_oswarning',
    character: 'echo',
    chapter: 4,
    text: {
      ar: 'تحذير أخير من نظام التشغيل: جميع بروتوكولات الطوارئ تعمل بنسبة 98%. هل نقوم بإغلاق أنظمة الترفيه لتوجيه الطاقة للمحركات؟',
      en: 'Final OS Warning: All emergency protocols running at 98%. Shut down leisure systems to route power to engines?',
    },
    left: {
      label: { ar: 'نعم، كل الطاقة للمحركات الآن', en: 'Yes, all power to engines now' },
      effects: { oxygen: 15, order: 0, resources: 0, sanity: -15 },
    },
    right: {
      label: { ar: 'أبقِ الموسيقى تعمل لتهدئة الناس', en: 'Keep music playing to calm people' },
      effects: { oxygen: -10, order: 0, resources: 0, sanity: 20 },
    },
  },
  {
    id: 's12_191_fuelrods',
    character: 'lyra',
    chapter: 4,
    text: {
      ar: 'قضبان الوقود النووي وصلت لنهايتها! لدينا طاقة تكفي ليوم واحد فقط من التشغيل الكامل.',
      en: 'Nuclear fuel rods reached their limit! We have enough power for only one final day of full operation.',
    },
    left: {
      label: { ar: 'ارفع الطاقة للحد الأقصى للانطلاق', en: 'Max out power for the launch' },
      effects: { oxygen: 20, order: 0, resources: -15, sanity: 10 },
    },
    right: {
      label: { ar: 'وزّع الطاقة بحذر شديد', en: 'Ration power with extreme care' },
      effects: { oxygen: -10, order: 10, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's12_192_salute',
    character: 'marcus',
    chapter: 4,
    text: {
      ar: 'حرس القبة يقفون بانتظام تام أمام غرفة القيادة ويؤدون لك التحية العسكرية الأخيرة قبل ساعة الصفر.',
      en: 'Dome guards stand in perfect formation outside Command, giving you a final military salute before zero hour.',
    },
    left: {
      label: { ar: 'ألقِ عليهم كلمة شرف ووفاء', en: 'Give them a speech of honor & loyalty' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اطلب منهم التوجه لمواقعهم بصمت', en: 'Order them to their posts silently' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's12_193_lastcrate',
    character: 'silas',
    chapter: 4,
    text: {
      ar: 'فتحتُ آخر صندوق مؤن في القبة؛ وزّعت كل ما أملك مجاناً على السكان، ولم أحتفظ لنفسي بشيء.',
      en: 'I opened the last supply crate in the dome; I gave away everything I owned for free, keeping nothing for myself.',
    },
    left: {
      label: { ar: 'كافئه بمقعد في غواصة القيادة', en: 'Reward him with a seat on Command sub' },
      effects: { oxygen: 0, order: 0, resources: 15, sanity: 20 },
    },
    right: {
      label: { ar: 'اشكره وضعه في صفوف الشعب', en: 'Thank him and place him with residents' },
      effects: { oxygen: 0, order: 10, resources: 15, sanity: 0 },
    },
  },
  {
    id: 's12_194_medbays',
    character: 'sara',
    chapter: 4,
    text: {
      ar: 'جميع المرضى والجرحى تم نقلهم بأمان إلى المقصورات الطبية المبطنة استعداداً للحظة الحاسمة.',
      en: 'All sick and wounded have been safely moved to padded medical bays in preparation for the decisive moment.',
    },
    left: {
      label: { ar: 'تفقدهم بنفسك لرفع معنوياتهم', en: 'Visit them personally to lift spirits' },
      effects: { oxygen: 0, order: -5, resources: 0, sanity: 25 },
    },
    right: {
      label: { ar: 'راقب الاستعدادات من غرفة التحكم', en: 'Monitor preparations from Control' },
      effects: { oxygen: 5, order: 10, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's12_195_struts',
    character: 'kael',
    chapter: 4,
    text: {
      ar: 'هيكل القبة الزجاجي يئن تحت ضغط الأعماق، لكن الدعامات الفولاذية لا تزال صامدة بفضل صيانتنا المستمرة.',
      en: 'The glass dome structure groans under deep pressure, yet steel struts still hold strong thanks to our constant repairs.',
    },
    left: {
      label: { ar: 'ضخ هواءً مضغوطاً لدعم القبة', en: 'Pump compressed air to brace dome' },
      effects: { oxygen: -15, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'اسحب الفنيين لغواصات النجاة', en: 'Pull technicians into escape subs' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: 10 },
    },
  },
  {
    id: 's12_196_ignition',
    character: 'vance',
    chapter: 4,
    text: {
      ar: 'المحركات الرئيسية للأسطول وصلت لدرجة الإقلاع! كل الطواقم تنتظر إشارتك النهائية.',
      en: 'Main fleet engines reached ignition temperature! All crews await your final signal.',
    },
    left: {
      label: { ar: 'أجرِ فحصاً أخيراً للضغط', en: 'Run one final pressure check' },
      effects: { oxygen: -10, order: 15, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'أبقِ المحركات في وضع الاستعداد', en: 'Keep engines on standby' },
      effects: { oxygen: 10, order: 0, resources: 0, sanity: 5 },
    },
  },
  {
    id: 's12_197_circle',
    character: 'noah',
    chapter: 4,
    text: {
      ar: 'أتباعي يمسكون بأيدي بعضهم في دائرة كبيرة حول الساحة.. الصمت يعم القبة لأول مرة منذ سنوات.',
      en: 'My followers hold hands in a giant circle around the plaza.. Silence fills the dome for the first time in years.',
    },
    left: {
      label: { ar: 'انضم لدائرتهم لدقيقة صمت', en: 'Join their circle for a minute of silence' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'راقب المشهد من شرفة القيادة', en: 'Watch the scene from Command balcony' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's12_198_cannons',
    character: 'thorne',
    chapter: 4,
    text: {
      ar: 'كل الطوربيدات والمدافع الصوتية مشحونة بالكامل وموجهة نحو الأعلى لحماية طريق الخروج.',
      en: 'All torpedoes and sonic cannons are fully loaded and aimed upward to shield the exit path.',
    },
    left: {
      label: { ar: 'أطلق ستاراً دخانياً مائياً للتمويه', en: 'Launch an underwater smoke screen' },
      effects: { oxygen: -10, order: 20, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'وفّر الذخيرة للمواجهة المباشرة', en: 'Save ammo for direct engagement' },
      effects: { oxygen: 0, order: 15, resources: 10, sanity: 0 },
    },
  },
  {
    id: 's12_199_lastdive',
    character: 'mira',
    chapter: 4,
    text: {
      ar: 'عدتُ من آخر جولة تفتيش خارجية.. أغلقتُ البوابة الخارجية بيدي للمرة الأخيرة. البحر هادئ بشكل مخيف.',
      en: 'Back from the final outside inspection.. I sealed the outer airlock by hand for the last time. The sea is eerily calm.',
    },
    left: {
      label: { ar: 'اخلعي بدلتك واستعدي للانطلاق', en: 'Take off your suit and prep for launch' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
    right: {
      label: { ar: 'ابقي ببدلتك تحسباً لأي طارئ', en: 'Keep your suit on for emergencies' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 },
    },
  },
  {
    id: 's12_200_goodluck',
    character: 'zero',
    chapter: 4,
    text: {
      ar: '(يبتسم لك من الشاشة): مهما كانت النهاية التي ستختارها الآن أيها المُشرف.. لقد كسرتَ الحلقة أخيراً. حظاً موفقاً!',
      en: '(Smiles at you from the screen): Whichever ending you choose now, Overseer.. you finally broke the cycle. Good luck!',
    },
    left: {
      label: { ar: 'نحو الحرية!', en: 'Toward freedom!' },
      effects: { oxygen: 10, order: 10, resources: 10, sanity: 10 },
    },
    right: {
      label: { ar: 'نحو المجهول!', en: 'Toward the unknown!' },
      effects: { oxygen: 10, order: 10, resources: 10, sanity: 10 },
    },
  },
  riddle(
    1,
    'zero',
    'أملك مدناً بلا بيوت، وجبالاً بلا أشجار، ومياهاً بلا أسماك. ما أنا؟',
    'I have cities without houses, mountains without trees, and water without fish. What am I?',
    ['الحلم', 'A dream'],
    ['الخريطة', 'A map'],
    'right',
  ),
  riddle(
    2,
    'elena',
    'كلما أخذتَ مني أكثر، كبرتُ أكثر. ما أنا؟',
    'The more you take from me, the bigger I get. What am I?',
    ['الحفرة', 'A hole'],
    ['الظلام', 'Darkness'],
    'left',
  ),
  riddle(
    3,
    'zero',
    'أتكلم بلا فم، وأسمع بلا أذنين، وأعود مع الريح. ما أنا؟',
    'I speak without a mouth, hear without ears, and return with the wind. What am I?',
    ['الصدى', 'An echo'],
    ['الماء', 'Water'],
    'left',
  ),
  riddle(
    4,
    'elena',
    'شيء يخصك وحدك، لكن الآخرين يستخدمونه أكثر منك. ما هو؟',
    'It belongs only to you, yet others use it more than you do. What is it?',
    ['وقتك', 'Your time'],
    ['اسمك', 'Your name'],
    'right',
  ),
  {
    id: 'sara_abyssal_blood',
    character: 'sara',
    chapter: 1,
    minDay: 21,
    drawChance: 0.1,
    isOneTimeStory: true,
    text: {
      ar: 'بقيت لديّ قارورة واحدة من دم الأعماق. إن توقّف نبض القبة، ستمنحك فرصة أخيرة. هل تحتفظ بها؟',
      en: 'I have one vial of Abyssal Blood left. If the dome loses its pulse, it will give you one last chance. Will you keep it?',
    },
    left: {
      label: { ar: 'اتركيها في العيادة', en: 'Leave it in the clinic' },
      effects: { oxygen: 0, order: 0, resources: 0, sanity: 5 },
    },
    right: {
      label: { ar: 'خذي المؤن وأعطيني القارورة', en: 'Trade supplies for the Vial' },
      effects: { oxygen: 0, order: 0, resources: -10, sanity: 0 },
      item: 'vial',
    },
  },
];

// Tool discoveries: offered by the engine's own roll after day 25.
CARDS.push(
  ...[
    ["find_ring_1","echo","ring","التقطت مجسّاتي خاتماً يلمع في حطام قريب من القبة.. إنه خاتم ساحرة البحر. هل نحضره؟","My sensors picked up a glowing ring in a wreck near the dome.. the Sea Witch's Ring. Shall we retrieve it?"],
    ["find_ring_2","kael","ring","أثناء فحص الزجاج وجدت خاتماً عالقاً في شبكة التصريف. يقولون إنه خاتم ساحرة البحر. أتحتفظ به؟","While inspecting the glass I found a ring caught in a drain grate. They say it is the Sea Witch's. Will you keep it?"],
    ["find_ring_3","mora","ring","امرأة عجوز في المأوى تركت لك خاتم ساحرة البحر، وتقول إنه يحمي من الغرق. هل تقبله؟","An old woman in the shelter left you the Sea Witch's Ring. She says it guards against drowning. Do you accept it?"],
    ["find_book_1","echo","book","عثرت في أرشيف مغمور على كتاب بجلد أسود.. كتاب العرافة الأسود. هل أرسله إليك؟","I located a black leather book in a flooded archive.. The Black Grimoire. Shall I send it to you?"],
    ["find_book_2","lyra","book","وجدت خلف جدار المفاعل كتاباً أسود لم يمسّه الماء. صفحاته تتنبأ بالعواقب. أتريده؟","Behind the reactor wall I found a black book untouched by water. Its pages foretell consequences. Do you want it?"],
    ["find_book_3","marcus","book","صادرنا من أحد المهربين كتاب العرافة الأسود. هل تحتفظ به أنت؟","We seized the Black Grimoire from a smuggler. Will you keep it yourself?"],
    ["find_pact_1","marcus","pact","ترك رجل مقنّع عند البوابة وثيقة مختومة باسمك: ميثاق الثلاثة الغامضين. هل تأخذه؟","A masked man left a sealed document for you at the gate: the Pact of the Three. Will you take it?"],
    ["find_pact_2","mora","pact","وجدت تحت مذبح قديم ميثاق الثلاثة الغامضين. حبره ما زال رطباً.. هل تحتفظ به؟","Under an old altar I found the Pact of the Three. Its ink is still wet.. will you keep it?"],
    ["find_pact_3","kael","pact","كبسولة ضغط صعدت من الأعماق وبداخلها ميثاق يحمل ثلاثة أختام. هل تقبله؟","A pressure capsule rose from the deep holding a pact with three seals. Do you accept it?"],
    ["find_vial_1","echo","vial","وجدنا قارورة.. إنها قارورة دم الأعماق، محفوظة في مختبر مهجور. هل نحتفظ بها؟","We found a vial.. the Vial of Abyssal Blood, preserved in an abandoned lab. Shall we keep it?"],
    ["find_vial_2","sara","vial","وجدت في مخزن العيادة قارورة دم الأعماق. قد تنقذ القبة يوماً. أتأخذها؟","I found a Vial of Abyssal Blood in the clinic stores. It may save the dome one day. Will you take it?"],
    ["find_vial_3","lyra","vial","عثر فريقي على قارورة تنبض بضوء أحمر قرب أنابيب التبريد: دم الأعماق. هل تريدها؟","My team found a vial pulsing red near the coolant pipes: Abyssal Blood. Do you want it?"],
  ].map(([id, character, item, ar, en]) => ({
    id,
    character,
    chapter: 1,
    minDay: 26,
    text: { ar, en },
    left: { label: { ar: 'اتركه', en: 'Leave it' }, effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 } },
    right: { label: { ar: 'خذه', en: 'Take it' }, effects: { oxygen: 0, order: 0, resources: 0, sanity: 0 }, item },
  })),
);
