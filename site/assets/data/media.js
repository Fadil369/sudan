// Media shipped with the site. Chapter times were taken from machine transcripts of each recording.

export const FILM = {
  duration: 408,
  poster: 'media/film-poster.webp',
  sources: { hd: { src: 'media/film-720.mp4', mb: 34, ar: 'عالية 720p', en: 'HD 720p' }, lite: { src: 'media/film-480.mp4', mb: 12, ar: 'موفّرة للبيانات 480p', en: 'Data saver 480p' } },
  captions: { ar: 'media/film.ar.vtt', en: 'media/film.en.vtt' },
  chapters: [
    [0, 'مفارقة الوفرة عند المقرن', 'Abundance at the confluence'],
    [41, 'لماذا تفشل التسويات المؤقتة', 'Why temporary pacts fail'],
    [68, 'الجهاز الأمني بوصفه جهاز مناعة', 'The security apparatus as an immune system'],
    [109, 'السلسلة المكسورة: السلاح والمال والسياسة', 'The broken chain: arms, money, politics'],
    [131, 'جمهورية النيل المتحدة', 'The Nile United States'],
    [142, 'من «ماعت» إلى أفلاطون وأرسطو', 'From Ma’at to Plato and Aristotle'],
    [198, 'العدالة البنيوية', 'Structural justice'],
    [223, 'الهندسة الدستورية والأعمدة الثلاثة', 'Constitutional engineering and three pillars'],
    [277, 'الخزانة الموحدة والهوية الرقمية', 'Single treasury account and digital identity'],
    [341, 'سودان تُنتِج', 'Sudan Produces'],
    [372, 'غرفة قيادة الأيام الخمسمئة', 'The 500-day command hub'],
  ],
};

export const AUDIO = [
  {
    id: 'plato', src: 'media/audio-plato-aristotle.m4a', duration: 728, mb: 8.9,
    ar: 'جمهورية أفلاطون ورؤية أرسطو لإنقاذ السودان', en: 'Plato’s Republic and Aristotle’s vision for rescuing Sudan',
    noteAr: 'حوار صوتي بالعربية، من نظرية المثل ودورة انهيار الحكم إلى الضمانات المؤسسية.', noteEn: 'A conversation in Arabic, from the theory of Forms and the cycle of regime decay to institutional guarantees.',
    chapters: [
      [0, 'فيلسوف قديم ومخطط لدولة حديثة', 'An ancient philosopher, a modern state'],
      [135, 'نظرية المثل وأسطورة الكهف', 'The theory of Forms and the cave'],
      [228, 'الملك الفيلسوف والطبقات الثلاث', 'The philosopher-king and three classes'],
      [332, 'أسطورة المعادن', 'The myth of the metals'],
      [393, 'نقد برتراند راسل', 'Bertrand Russell’s critique'],
      [436, 'كيف تنهار الدولة (الكتاب الثامن)', 'How states decay (Book VIII)'],
      [537, 'تشخيص الحالة السودانية', 'Diagnosing Sudan'],
      [574, 'ضمانات أرسطو: القانون والطبقة الوسطى', 'Aristotle’s guarantees: law and the middle class'],
      [663, 'الجمهورية داخل الإنسان', 'The republic within'],
    ],
  },
  {
    id: 'nile', src: 'media/audio-nile-digital-republic.m4a', duration: 790, mb: 9.6,
    ar: 'هندسة جمهورية النيل المتحدة الرقمية بالسودان', en: 'Engineering the digital Nile United States in Sudan',
    noteAr: 'حوار صوتي بالعربية عن الممرات الإنتاجية والخزانة الموحدة والهوية السيادية وخارطة الطريق.', noteEn: 'A conversation in Arabic on the production corridors, single treasury account, sovereign identity and roadmap.',
    chapters: [
      [0, 'مخطط هندسي لدولة خارجة من الحرب', 'A blueprint for a state leaving war'],
      [123, 'الجذور النيلية: ماعت والجسر العربي الإسلامي', 'Nilotic roots: Ma’at and the Arab-Islamic bridge'],
      [228, 'الأقاليم والممرات الاستراتيجية', 'Regions and strategic corridors'],
      [276, 'فصل السلاح عن المال والخزانة الموحدة', 'Separating arms from money; the single treasury'],
      [332, 'المشتريات المفتوحة وبورصة الذهب', 'Open procurement and the gold exchange'],
      [386, 'الهوية السيادية وبراهين المعرفة الصفرية', 'Sovereign identity and zero-knowledge proofs'],
      [529, 'الوصول بلا إنترنت وحماية الأرض', 'Offline access and land protection'],
      [593, 'التعاونيات والطبقة الوسطى', 'Cooperatives and the middle class'],
      [626, 'خارطة الطريق ومصفوفة الأيام الخمسمئة', 'The roadmap and the 500-day matrix'],
      [731, 'الجمهورية الداخلية', 'The inner republic'],
    ],
  },
];

export const DECK = {
  pdf: 'media/engineering-the-virtuous-state.pdf', mb: 34,
  slides: [
    ['الدولة الفاضلة', 'The Virtuous State'],
    ['سؤال التأسيس', 'The founding question'],
    ['اختلال الهندسة الدستورية', 'The broken constitutional structure'],
    ['احتكار العنف والثروة', 'Monopoly of violence and wealth'],
    ['نتيجة التشخيص: مفارقة الوفرة والخراب', 'Diagnosis: abundance and ruin'],
    ['المعادلة التأسيسية', 'The founding equation'],
    ['هندسة السلطة: الدستور المختلط المحصّن', 'Engineering power: the fortified mixed constitution'],
    ['إعادة تعريف الحراس (SSR & DDR)', 'Redefining the guardians (SSR and DDR)'],
    ['صمام الأمان: هندسة الطبقة الوسطى', 'The safety valve: engineering the middle class'],
    ['مبادرة سودان تُنتِج', 'The Sudan Produces initiative'],
    ['حوكمة الموارد: الخزانة الرقمية الموحدة', 'Governing resources: the single treasury account'],
    ['الهوية الرقمية السيادية', 'Sovereign digital identity'],
    ['الشمول الرقمي بلا إنترنت', 'Digital inclusion without the internet'],
    ['بناء وعي المواطن: التربية المدنية', 'Civic education'],
    ['الوحدة في التنوع: الفدرالية التعاونية', 'Unity in diversity: cooperative federalism'],
    ['خارطة الطريق: مصفوفة الأيام الـ٥٠٠', 'The 500-day roadmap'],
    ['أفق جمهورية النيل المتحدة', 'The Nile United States horizon'],
    ['المنصة الرقمية الحية', 'The live digital platform'],
    ['الخاتمة الفلسفية: الجمهورية الداخلية', 'Closing: the inner republic'],
    ['تفاعل مع رؤية سودان 369', 'Take part in sudan369'],
    ['كشّاف المصطلحات الفلسفية', 'Index of philosophical terms'],
  ],
};

export const BOOKS = {
  ar: { title: 'الدولة الفاضلة', subtitle: 'جمهورية النيل المتحدة وهندسة الدولة الممكنة', author: 'د. محمد الفاضل', cover: 'assets/img/cover-ar.webp', pdf: 'media/books/the-virtuous-state-ar.pdf', pages: 270, mb: 20 },
  en: { title: 'The Virtuous State', subtitle: 'The Nile United States (NUS) and the Architecture of the Viable State', author: 'Dr. Mohamed El Fadil', cover: 'assets/img/cover-en.webp', pdf: 'media/books/the-virtuous-state-en.pdf', pages: 318, mb: 20 },
};
