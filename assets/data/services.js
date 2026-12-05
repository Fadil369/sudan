// The service catalogue: every function of the platform, described as a task a person wants to do.
export const UPDATED = ['٥ ديسمبر ٢٠٢٦', '5 December 2026'];

export const TOPICS = [
  { id: 'learn', ar: 'اقرأ وافهم', en: 'Read and understand', noteAr: 'الكتاب، الفيلم، الحواران الصوتيان، الشرائح والمعجم', noteEn: 'The book, film, audio conversations, slides and lexicon' },
  { id: 'produce', ar: 'أنتِج ونظّم', en: 'Produce and organise', noteAr: 'حاسبة الأثر، عهد الإنتاج، ورقة العمل وخطة الـ٩٠ يومًا', noteEn: 'Impact calculator, production pledge, worksheet and 90-day plan' },
  { id: 'citizen', ar: 'الدستور والمواطنة', en: 'Constitution and citizenship', noteAr: 'المواد المحصّنة، محاكاة الهوية، الأرشيف والتربية', noteEn: 'Entrenched articles, identity simulator, archives and civic education' },
  { id: 'plan', ar: 'خطّط وتابع', en: 'Plan and track', noteAr: 'خارطة الأيام الـ٥٠٠ ومبادرات النيل المتحدة', noteEn: 'The 500-day roadmap and Nile United States initiatives' },
  { id: 'manage', ar: 'شارك وأدِر', en: 'Share and manage', noteAr: 'مساحتك، النسخ الاحتياطي، القراءة دون اتصال والنشر', noteEn: 'Your workspace, backups, offline reading and publishing' },
];

// [id, topic, to, titleAr, titleEn, summaryAr, summaryEn, minutes, needAr, needEn]
const ROWS = [
  ['read-ar', 'learn', { view: 'library', book: 'ar', ch: 'summary' }, 'اقرأ الكتاب بالعربية', 'Read the book in Arabic', 'النسخة العربية كاملة، فصلاً فصلاً، مع الملخص التنفيذي.', 'The complete Arabic edition, chapter by chapter, starting at the executive summary.', 20, 'لا شيء. يمكنك حفظ الكتاب للقراءة دون اتصال.', 'Nothing. You can save the book to read offline.'],
  ['read-en', 'learn', { view: 'library', book: 'en', ch: 'summary' }, 'اقرأ الكتاب بالإنجليزية', 'Read the book in English', 'النسخة الإنجليزية كاملة مع ملف الطباعة.', 'The complete English edition, with a print PDF.', 20, 'لا شيء.', 'Nothing.'],
  ['film', 'learn', { view: 'media', item: 'film' }, 'شاهد الفيلم', 'Watch the film', 'فيلم وثائقي بإنجليزية مع ترجمة عربية آلية.', 'A documentary in English with machine-made Arabic subtitles.', 7, 'نحو ٣٤ م.ب، أو ١٢ م.ب في وضع توفير البيانات.', 'About 34 MB, or 12 MB with data saver.'],
  ['audio', 'learn', { view: 'media', item: 'audio' }, 'استمع إلى الحوارين', 'Listen to the conversations', 'حواران صوتيان بالعربية يتابعانك أثناء التصفح.', 'Two Arabic audio conversations that keep playing as you browse.', 25, 'نحو ٩ م.ب لكل حوار.', 'About 9 MB for each.'],
  ['slides', 'learn', { view: 'media', item: 'slides' }, 'اعرض الشرائح', 'Present the slides', '٢١ شريحة للعرض أو التنزيل.', '21 slides to present or download.', 10, 'شاشة للعرض.', 'A screen to present on.'],
  ['lexicon', 'learn', { view: 'studio', mod: 'mod2' }, 'ابحث في المعجم المدني', 'Look up the civic lexicon', 'مفاهيم يونانية ونيلية وعربية مع ما يقابلها مؤسسيًا.', 'Greek, Nilotic and Arabic concepts with their institutional meaning.', 5, 'لا شيء.', 'Nothing.'],
  ['calculator', 'produce', { view: 'home', anchor: 'calc' }, 'قدّر أثر الإنتاج', 'Estimate production impact', 'غيّر عدد الأسر والمساحة وشاهد تقديرات توضيحية.', 'Change families and area to see illustrative estimates.', 3, 'تقدير لعدد الأسر والمساحة. الأرقام ليست توقعات رسمية.', 'A guess at families and area. The figures are not official forecasts.'],
  ['pledge', 'produce', { view: 'home', anchor: 'pledge' }, 'اكتب عهد إنتاج', 'Write a production pledge', 'سجّل ما ستنتجه أنت أو حلقتك.', 'Record what you or your circle will produce.', 3, 'اسم وجملة عهد. يُحفظ على جهازك فقط.', 'A name and one sentence. It is saved on your device only.'],
  ['worksheet', 'produce', { view: 'home', anchor: 'toolkit' }, 'اطبع ورقة العمل الميدانية', 'Print the field worksheet', 'ورقة عهد لتسعين يومًا للحلقات والقرى.', 'A 90-day pledge sheet for circles and villages.', 2, 'طابعة، أو احفظها PDF.', 'A printer, or save it as PDF.'],
  ['planner', 'produce', { view: 'studio', mod: 'mod6' }, 'ضع خطة ٩٠ يومًا', 'Make a 90-day plan', 'اختر الإقليم والمنتج ودورك لتحصل على خطة.', 'Choose a region, product and role to get a plan.', 5, 'إقليمك ومنتجك.', 'Your region and product.'],
  ['articles', 'citizen', { view: 'studio', mod: 'mod1' }, 'ادرس المواد المحصّنة', 'Study the entrenched articles', 'الديباجة والمواد المقترحة وأسانيدها.', 'The proposed preamble and articles with their grounding.', 15, 'لا شيء. هذه مقترحات المؤلف وليست قانونًا نافذًا.', 'Nothing. These are the author’s proposals, not law.'],
  ['identity', 'citizen', { view: 'studio', mod: 'mod3' }, 'جرّب محاكاة الهوية و USSD', 'Try the identity and USSD simulator', 'محاكاة للإفصاح الانتقائي. لا تصدر هوية.', 'A simulation of selective disclosure. It issues no identity.', 5, 'لا تُدخل بيانات حقيقية.', 'Do not enter real personal data.'],
  ['atlas', 'citizen', { view: 'studio', mod: 'mod4' }, 'تصفّح الأطلس والأرشيف', 'Browse the atlas and archives', 'الخط الزمني للحضارة ومراكز الأرشفة المقترحة.', 'The timeline of civilisation and proposed archive hubs.', 10, 'لا شيء.', 'Nothing.'],
  ['paideia', 'citizen', { view: 'studio', mod: 'mod5' }, 'شخّص التربية المدنية', 'Run the civic education check', 'حرّك المؤشرات لترى أثر كل دائرة تربوية.', 'Move the sliders to see the effect of each circle of education.', 5, 'لا شيء.', 'Nothing.'],
  ['roadmap', 'plan', { view: 'os' }, 'ابنِ سيناريو الأيام الـ٥٠٠', 'Build a 500-day scenario', 'اثنتا عشرة مهمة تفتح كل منها ما بعدها.', 'Twelve tasks, each opening the next.', 10, 'أداة تخطيط، وليست تقريرًا عن إنجاز حقيقي.', 'A planning tool, not a report of real progress.'],
  ['initiatives', 'plan', { view: 'nus', anchor: 'nusCorridorGrid' }, 'تابع ممرات ومبادرات النيل المتحدة', 'Track corridors and initiatives', 'ثلاثة ممرات وخمس مبادرات بمعالمها.', 'Three corridors and five initiatives with their milestones.', 8, 'لا شيء.', 'Nothing.'],
  ['workspace', 'manage', { view: 'account' }, 'تابع تقدمك', 'See your progress', 'كل ما حفظته في مكان واحد.', 'Everything you have saved, in one place.', 2, 'هذا المتصفح. لا يوجد تسجيل دخول.', 'This browser. There is no sign-in.'],
  ['backup', 'manage', { view: 'account', anchor: 'backup' }, 'انسخ بياناتك أو انقلها أو احذفها', 'Back up, move or delete your data', 'نزّل نسخة واستعدها على جهاز آخر.', 'Download a copy and restore it on another device.', 3, 'ملف النسخة عند الاستعادة.', 'Your backup file, when restoring.'],
  ['publish', 'manage', { act: 'openPublish' }, 'انشر صفحة في Google Sites', 'Publish a page to Google Sites', 'روابط جاهزة للتضمين.', 'Ready-made links to embed.', 3, 'صلاحية تحرير موقعك.', 'Permission to edit your site.'],
];

export const SERVICES = ROWS.map(([id, topic, to, ar, en, sumAr, sumEn, minutes, needAr, needEn]) => ({ id, topic, to, ar, en, sumAr, sumEn, minutes, needAr, needEn }));
export const POPULAR = ['read-ar', 'film', 'pledge', 'calculator', 'roadmap', 'workspace'];

// Step by step: each step is [titleAr, titleEn, service ids, 'and' | 'or'].
export const JOURNEYS = [
  { id: 'newcomer', ar: 'تعرّف على المشروع', en: 'Get to know the project', noteAr: 'للقارئ الجديد، في أقل من ساعة.', noteEn: 'For a first-time visitor, in under an hour.', steps: [
    ['شاهد الفكرة', 'See the idea', ['film'], 'and'], ['اسمع النقاش أو اعرض الشرائح', 'Hear the argument or see the slides', ['audio', 'slides'], 'or'], ['اقرأ الملخص', 'Read the summary', ['read-ar', 'read-en'], 'or']] },
  { id: 'circle', ar: 'ابدأ حلقة إنتاج', en: 'Start a production circle', noteAr: 'للأسر والتعاونيات والمدارس.', noteEn: 'For families, cooperatives and schools.', steps: [
    ['قدّر ما يمكنكم إنتاجه', 'Estimate what you could produce', ['calculator'], 'and'], ['ضعوا خطة', 'Make a plan', ['planner'], 'and'], ['التزموا واطبعوا الورقة', 'Commit and print the sheet', ['pledge', 'worksheet'], 'and']] },
  { id: 'constitution', ar: 'ناقش المقترح الدستوري', en: 'Discuss the constitutional proposal', noteAr: 'للطلاب والباحثين وحلقات الحوار.', noteEn: 'For students, researchers and discussion circles.', steps: [
    ['اقرأ المواد', 'Read the articles', ['articles'], 'and'], ['افهم المصطلحات', 'Understand the terms', ['lexicon', 'atlas'], 'and'], ['اختبر الأفكار', 'Test the ideas', ['identity', 'paideia'], 'or']] },
  { id: 'teach', ar: 'قدّم المشروع لغيرك', en: 'Present the project to others', noteAr: 'للمعلمين والميسّرين.', noteEn: 'For teachers and facilitators.', steps: [
    ['حضّر العرض', 'Prepare', ['slides', 'film'], 'and'], ['وزّع أداة العمل', 'Hand out an activity', ['worksheet'], 'and'], ['شارك الرابط', 'Share it', ['publish'], 'and']] },
];
