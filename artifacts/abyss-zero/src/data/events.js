// Each row is a proposed action. The response profile encodes its tradeoff.
const profiles = {
  power: [
    'Conserve fuel',
    'وفّر الوقود',
    'Power it',
    'شغّله',
    { oxygen: -8, resources: 6 },
    { oxygen: 10, resources: -8 },
  ],
  aid: [
    'Keep reserves',
    'احتفظ بالمخزون',
    'Send supplies',
    'أرسل المؤن',
    { resources: 8, sanity: -8 },
    { resources: -10, sanity: 10 },
  ],
  guard: [
    'Trust them',
    'ثق بهم',
    'Post guards',
    'أرسل الحراس',
    { order: -8, sanity: 6 },
    { order: 10, sanity: -8 },
  ],
  truth: [
    'Keep it quiet',
    'أخفِ الأمر',
    'Tell everyone',
    'أخبر الجميع',
    { order: 8, sanity: -6 },
    { order: -10, sanity: 10 },
  ],
  dive: [
    'Stay inside',
    'ابقَ في الداخل',
    'Send a team',
    'أرسل فريقاً',
    { oxygen: 6, resources: -8 },
    { oxygen: -10, resources: 10 },
  ],
  lab: [
    'Deny access',
    'امنع الدخول',
    'Run the test',
    'ابدأ الاختبار',
    { order: 6, oxygen: -8 },
    { order: -8, oxygen: 8 },
  ],
  rest: [
    'Keep working',
    'واصلوا العمل',
    'Grant leave',
    'امنحهم إجازة',
    { sanity: -10, oxygen: 8 },
    { sanity: 8, oxygen: -6 },
  ],
  trade: [
    'Seize it',
    'صادِرها',
    'Allow trade',
    'اسمح بالتجارة',
    { order: 8, resources: -6 },
    { order: -8, resources: 10 },
  ],
};
const chapters = [
  `
kael power The glass is frosting. Can we run the rim heaters?|يتجمد الزجاج. هل نشغّل سخانات الحواف؟
mira dive Our spare bolts fell into a shallow vent. Recover them?|سقطت مساميرنا في فوهة ضحلة. هل نستعيدها؟
sara aid The nursery needs sterile wraps tonight.|تحتاج الحضانة إلى ضمادات معقمة الليلة.
silas trade A crate of surface coffee just came through my hatch.|وصلتني شحنة قهوة من السطح عبر فتحتي.
echo guard Two badges share a single heartbeat at the east gate.|بطاقتان عند البوابة الشرقية بنبض قلب واحد.
vance rest My pilots have slept in their seats for a week.|ينام طيارو فريقي على مقاعدهم منذ أسبوع.
elena truth The founders left no evacuation plan. Should I publish that?|لم يترك المؤسسون خطة إخلاء. هل أنشر الخبر؟
aris lab May I test a new oxygen culture in the restricted wing?|هل أختبر مزرعة أكسجين جديدة في الجناح المحظور؟
mora aid The eastern shelter has no blankets.|لا أغطية في الملجأ الشرقي.
thorne guard The gunners are betting on who cracks first.|يراهن المدفعيون على من ينهار أولاً.
lyra power An auxiliary turbine is ready for its first spin.|التوربين الاحتياطي جاهز لدورته الأولى.
marcus truth Someone stole the keys to the armory. Warn the crew?|سُرقت مفاتيح مستودع السلاح. هل نحذر الطاقم؟
noah rest The choir asks for a shift off to mourn our dead.|تطلب الجوقة إعفاءها من مناوبة لحداد الموتى.
mira dive A sunken tram still holds sealed batteries.|توجد بطاريات محكمة داخل عربة غارقة.
sara lab I need the sealed lab to test for lung spores.|أحتاج للمختبر المغلق لفحص أبواغ الرئة.
silas trade The guards found my shipment of handmade knives.|وجد الحراس شحنتي من السكاكين اليدوية.
echo power Backup fans offline. Authorize restart?|المراوح الاحتياطية متوقفة. هل تأذن بإعادة التشغيل؟
kael rest The welders are seeing sparks even with their eyes shut.|يرى اللحامون شرراً حتى وأعينهم مغلقة.
mora guard Strangers are sleeping in the school corridors.|غرباء ينامون في ممرات المدرسة.
aris dive A stranded whale carries a lost cargo net.|يحمل حوت جانح شبكة بضائع مفقودة.
thorne aid The perimeter watch needs warm meals.|يحتاج حرس المحيط إلى وجبات دافئة.
elena truth Our depth gauges have been wrong for decades.|قراءات العمق خاطئة منذ عقود.
`,
  `
echo truth The tapping outside spells our birth names.|النقر خلف الزجاج يتهجى أسماءنا عند الولادة.
noah guard My disciples are gathering at the listening hatch.|يجتمع أتباعي عند فتحة الإنصات.
aris lab Let me expose the air garden to that song.|دعني أعرّض حديقة الهواء لتلك الأغنية.
vance dive A beacon is flashing inside an abandoned freighter.|منارة تومض داخل سفينة شحن مهجورة.
sara rest Nurses hear patients calling from empty beds.|تسمع الممرضات نداءات من أسرّة فارغة.
lyra power A sonic screen could block the whispers.|قد يحجب درع صوتي الهمسات.
silas trade A shipment of wax earplugs arrived without papers.|وصلت شحنة سدادات أذن شمعية بلا أوراق.
mora aid The children refuse to eat near the windows. Move their kitchen?|يرفض الأطفال الأكل قرب النوافذ. هل ننقل مطبخهم؟
kael truth The glass is thinner wherever the voices gather.|يرق الزجاج حيث تتجمع الأصوات.
mira dive Something has woven copper into a nest on our roof.|نسج شيء ما عشاً نحاسياً فوق سقفنا.
marcus guard A crowd wants to answer the knocking.|يريد حشد الرد على الطرقات.
elena lab The archive contains a forbidden air purification diagram. Try it?|في الأرشيف مخطط محظور لتنقية الهواء. هل نجربه؟
thorne power Our sonar could map the moving shadows.|قد يرسم السونار خريطة للظلال المتحركة.
zero truth I recorded these very words before you were born.|سجلت هذه الكلمات ذاتها قبل مولدك.
envoy trade We bring a consignment of pearls that repeat secrets.|جلبنا شحنة لآلئ تردد الأسرار.
mora rest The night watch has forgotten how to dream.|نسي حراس الليل كيف يحلمون.
aris aid The hatchlings in quarantine are starving.|الصغار في الحجر تتضور جوعاً.
echo power Signal triangulation requires the main computer.|يتطلب تحديد مصدر الإشارة الحاسوب الرئيسي.
sara lab A forbidden fungus absorbs the gas causing hallucinations.|فطر محظور يمتص الغاز المسبب للهلوسة.
mira guard My divers are drawing the same spiral on every hatch.|يرسم غواصونا الحلزون نفسه على كل فتحة.
vance dive The voices led me to a field of intact solar panels.|قادتني الأصوات إلى حقل ألواح شمسية سليمة.
silas trade My shipment of recorded whispers is selling fast.|شحنة الهمسات المسجلة تباع بسرعة.
noah truth The song stops whenever our reactor sleeps.|ينقطع الغناء كلما نام مفاعلنا.
lyra rest My crew now speaks in perfect unison. They need sleep.|يتحدث فريقي بانسجام تام الآن. إنهم بحاجة للنوم.
kael aid The echoes shattered every cup in the southern wing.|حطّم الصدى كل الأكواب في الجناح الجنوبي.
`,
  `
elena truth The last surface weather report predicts rain, not radiation.|آخر نشرة للسطح تتوقع المطر لا الإشعاع.
echo power An old satellite is requesting a handshake.|قمر قديم يطلب الاتصال.
vance dive A buoy above carries samples of fresh soil.|تحمل عوامة فوقنا عينات تربة طازجة.
thorne guard Mutineers are printing maps to the surface.|يطبع المتمردون خرائط للسطح.
aris lab I can grow surface seeds inside the air ducts.|يمكنني زرع بذور السطح داخل قنوات الهواء.
mora aid Families camping under the launch rails need water.|تحتاج العائلات المخيمة تحت منصات الإطلاق للماء.
silas trade This shipment of forged boarding passes could fund a voyage.|قد تموّل شحنة تصاريح الصعود المزورة رحلة كاملة.
sara truth No one returning from above has radiation burns.|لا أحد من العائدين مصاب بحروق إشعاعية.
mira rest My divers climbed halfway to daylight before the recall.|صعد غواصونا نصف الطريق نحو الضوء قبل استدعائهم.
kael power The upper lift still works if we heat the shaft.|المصعد العلوي يعمل إن سخّنا البئر.
marcus guard The old council is meeting behind closed doors.|يجتمع المجلس القديم خلف أبواب مغلقة.
noah truth The forbidden scripture describes blue skies.|يصف النص المحظور سماء زرقاء.
zero lab I know a locked chamber full of breathable air. Test it?|أعرف غرفة مغلقة مليئة بالهواء النقي. هل نفحصها؟
envoy trade A shipment of sunlight in bottles. Your price?|شحنة من ضوء الشمس في زجاجات. ما سعرك؟
lyra dive A crashed surface drone holds a working fuel cell.|تحتوي مسيّرة محطمة من السطح على خلية وقود سليمة.
elena aid The witnesses need food before they testify.|يحتاج الشهود للطعام قبل الإدلاء بشهاداتهم.
echo truth Radiation alarms are playing a prerecorded loop.|تكرر إنذارات الإشعاع تسجيلاً قديماً.
vance power We could beam a question to the nearest island.|يمكننا بث سؤال إلى أقرب جزيرة.
aris dive A fishing boat dropped a net of oranges above us.|أسقط قارب صيد شبكة برتقال فوقنا.
thorne rest The pilots refuse to fly another false evacuation drill.|يرفض الطيارون تنفيذ تمرين إخلاء وهمي آخر.
mora guard A queue is forming at the sealed sky gate.|يتشكل طابور عند بوابة السماء المغلقة.
silas trade The council wants my collection of surface newspapers destroyed.|يريد المجلس إتلاف مجموعتي من صحف السطح.
sara aid The first returnee is begging for antibiotics.|يتوسل أول العائدين طلباً للمضادات الحيوية.
mira truth I saw birds. The council wants me silent.|رأيت الطيور. يريد المجلس إسكاتي.
kael lab Test the banned surface valve before we ascend?|هل نختبر صمام السطح المحظور قبل الصعود؟
marcus rest My interrogators need a break from the hearings.|يحتاج المحققون لاستراحة من جلسات الاستماع.
noah aid Those who lost faith are seeking refuge in my chapel.|يلجأ فاقدو الإيمان إلى معبدي.
zero power My memories are trapped in a dead terminal. Restore it?|ذكرياتي حبيسة جهاز مطفأ. هل تعيد تشغيله؟
lyra guard Council technicians are tampering with our ascent motors.|يعبث فنيو المجلس بمحركات الصعود.
echo dive A cache of emergency sails detected above the ridge.|رصدنا مخبأ أشرعة طوارئ فوق الحافة.
`,
  `
zero truth I was the first to ban the sky. Will you name me?|كنت أول من حظر السماء. هل تكشف اسمي؟
envoy guard Our three shadows wait at the gate.|تنتظر ظلالنا الثلاثة عند البوابة.
lyra power Prime the ascent engines for a final burn?|هل نجهّز محركات الصعود لدفعة أخيرة؟
mora aid The last shelter has drawn up its passenger list. Provision them?|أعد الملجأ الأخير قائمة ركابه. هل نزوّدهم بالمؤن؟
mira dive Salvage the anchors before we cut the cables?|هل نستعيد المراسي قبل قطع الكابلات؟
elena truth The dome was built as a prison, not a refuge.|بُنيت القبة سجناً لا ملاذاً.
marcus rest The guards have held the launch deck for three nights.|يحرس الجنود منصة الإطلاق منذ ثلاث ليالٍ.
sara lab The last sealed chamber may hold clean air for the ascent.|قد تحوي الغرفة الأخيرة هواء نقياً للصعود.
noah guard The faithful are blocking the ballast pumps.|يسد المؤمنون مضخات التوازن.
silas trade My final shipment contains maps of the new coast.|تحوي شحنتي الأخيرة خرائط الساحل الجديد.
kael power Engage the pressure locks for separation?|هل نشغّل أقفال الضغط استعداداً للانفصال؟
aris aid The last living reef needs our nutrient stores.|يحتاج آخر شعابنا الحية لمخزون المغذيات.
`,
];
export const events = chapters.flatMap((rows, i) =>
  rows
    .trim()
    .split('\n')
    .map((row, index) => {
      const [character, profile, ...words] = row.split(' '),
        [en, ar] = words.join(' ').split('|');
      const [l, a, r, b, left, right] = profiles[profile];
      return {
        id: `ch${i + 1}_${character}_${profile}_${index}`,
        chapter: i + 1,
        character,
        text: { en, ar },
        left: { label: { en: l, ar: a }, effects: left },
        right: { label: { en: r, ar: b }, effects: right },
      };
    }),
);
function event(id, character, chapter, en, ar, left, right, options = {}) {
  const choice = ([en, ar, props]) => ({ label: { en, ar }, effects: {}, ...props });
  events.push({
    id,
    character,
    chapter,
    text: { en, ar },
    left: choice(left),
    right: choice(right),
    ...options,
  });
}
event(
  'witch',
  'mira',
  1,
  'The Sea Witch offers a ring for two tanks of air. It can bring you back from the deep.',
  'تعرض ساحرة البحر خاتماً مقابل خزانَي هواء. يمكنه إعادتك من الأعماق.',
  ['Decline', 'ارفض', { effects: { order: 6 } }],
  ['Take the ring', 'خذ الخاتم', { effects: { oxygen: -8 }, item: 'ring' }],
);
event(
  'ink',
  'elena',
  1,
  'The Black Grimoire predicts the cost of every order. Shall we break its seal?',
  'يتنبأ كتاب العرافة الأسود بثمن كل أمر. هل نكسر ختمه؟',
  ['Leave it', 'اتركه', { effects: { sanity: 6 } }],
  ['Read it', 'اقرأه', { item: 'book', effects: { sanity: -6 } }],
);
event(
  'fall',
  'mira',
  2,
  'The outer bridge is gone. A pearl glows below. Jump into the abyss? Only the ring can save you.',
  'انهار الجسر الخارجي. تلمع لؤلؤة في الأسفل. أتقفز؟ لن ينقذك سوى الخاتم.',
  ['Turn back', 'تراجع', { effects: { order: 6 } }],
  ['Jump', 'اقفز', { oceanFall: true }],
);
event(
  'contract',
  'envoy',
  2,
  'Take our pact. When you invoke it, one citizen becomes ours.',
  'خذ ميثاقنا. حين تفعّله يصبح أحد السكان لنا.',
  ['Refuse', 'ارفض', { effects: { order: 6 } }],
  ['Keep the pact', 'خذ الميثاق', { item: 'pact' }],
  { isOneTimeStory: true },
);
event(
  'memory',
  'zero',
  3,
  'This is my last transmission. Keep my memories across lives?',
  'هذه رسالتي الأخيرة. هل تحفظ ذكرياتي عبر الحيوات؟',
  ['Erase them', 'امحها', { effects: { sanity: 10 } }],
  ['Remember', 'تذكّر', { setsFlag: 'legacy:memory', effects: { sanity: -8 } }],
  { isOneTimeStory: true },
);
const final = { final: true, minDay: 91 };
event(
  'fork',
  'vance',
  4,
  'The dome is free. Do we climb toward daylight or follow the lights below?',
  'تحررت القبة. هل نصعد نحو النهار أم نتبع الأضواء في العمق؟',
  ['Ascend', 'اصعد', { setsFlag: 'sky' }],
  ['Descend', 'انزل', { setsFlag: 'deep' }],
  final,
);
event(
  'sky',
  'elena',
  4,
  'The horizon opens. Who will inherit the truth?',
  'انفتح الأفق. من سيرث الحقيقة؟',
  ['Everyone', 'الجميع', { ending: 'dawn' }],
  ['Only the dome', 'القبة وحدها', { ending: 'haven' }],
  { ...final, requiredFlag: 'sky' },
);
event(
  'deep',
  'noah',
  4,
  'The trench sings. Shall we settle here or enter the hidden passage?',
  'يغني الخندق. أنستقر هنا أم ندخل الممر الخفي؟',
  ['Settle', 'استقر', { ending: 'reef' }],
  ['Enter', 'ادخل', { setsFlag: 'passage' }],
  { ...final, requiredFlag: 'deep' },
);
event(
  'passage',
  'envoy',
  4,
  'A fourth mask floats beside the Three. Will you wear it?',
  'يطفو قناع رابع بجوار الثلاثة. هل ترتديه؟',
  ['Wear it', 'ارتده', { ending: 'mask' }],
  ['Swim past', 'تابع السباحة', { setsFlag: 'mirror' }],
  { ...final, requiredFlag: 'passage' },
);
event(
  'mirror',
  'zero',
  4,
  'You see every life you have lived in the glass. Break it?',
  'ترى كل حيواتك في الزجاج. هل تكسره؟',
  ['Break it', 'اكسره', { ending: 'free' }],
  ['Step through', 'اعبره', { ending: 'loop' }],
  { ...final, requiredFlag: 'mirror' },
);
