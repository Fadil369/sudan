// Ministries and public bodies as the book proposes them. Every statement is taken from the book, and each one
// names its source: [chapter id, English heading anchor, Arabic heading anchor]. This is not a real government.
const S = {
  cabinet: ['appendix-c', 'article-5-the-executive-cabinet-of-competence-and-parliamentary-accountability', 'المادة-5-حكومة-الكفاءات-التنفيذية-والمساءلة-البرلمانية'],
  art6: ['appendix-c', 'article-6-the-supreme-council-for-strategic-planning-non-coercive-epistemic-pillar', 'المادة-6-المجلس-الأعلى-للتخطيط-الاستراتيجي-العنصر-المعرفي-غير-القهري'],
  art8: ['appendix-c', 'article-8-guardian-doctrine-monopoly-on-legitimate-force-and-commercial-divestiture', 'المادة-8-عقيدة-الحراس-احتكار-السلاح-الشرعي-والتجريد-الاقتصادي'],
  art9: ['appendix-c', 'article-9-sovereign-resource-governance-single-treasury-account-sta-and-middle-class-protection', 'المادة-9-سيادة-الموارد-الخزينة-الرقمية-الموحدة-وحماية-الطبقة-الوسطى'],
  art11: ['appendix-c', 'article-11-comprehensive-civic-education-paideia-and-restorative-transitional-justice', 'المادة-11-التربية-المدنية-الشاملة-والعدالة-التصالحية-والانتقالية'],
  sta: ['appendix-c', 'a.-founding-charter-of-the-single-treasury-account-sta', 'أ.-الميثاق-التأسيسي-للخزينة-الرقمية-الموحدة-single-treasury-account---sta'],
  council: ['appendix-c', 'b.-founding-charter-of-the-supreme-council-for-strategic-planning', 'ب.-الميثاق-التأسيسي-للمجلس-الأعلى-للتخطيط-الاستراتيجي'],
  checklist: ['appendix-c', 'iii.-operational-checklist-for-security-sector-reform-and-military-commercial-divestiture-ssr-ddr', 'ثالثا-القائمة-التشغيلية-المرجعية-لإصلاح-القطاع-الأمني-والتجريد-الاقتصادي-العسكري-ssr-military-commercial-divestiture-operational-checklist'],
  split: ['appendix-c', 'iv.-federal-fiscal-equalization-formula', 'رابعا-معادلة-المساواة-المالية-الفيدرالية-federal-fiscal-equalization-formula'],
  divest: ['ch5', 'pillar-one-economic-divestiture-and-strict-political-prohibition', 'الركيزة-الأولى-التجريد-الاقتصادي-والحظر-السياسي-الصارم'],
  vetting: ['ch5', 'individual-vetting-standards-and-civilian-reconstruction-corps-transition-pathways', 'معايير-التمحيص-vetting-ومسارات-التحويل-إلى-فيالق-مدنية-للإعمار'],
  audit: ['ch5', 'forensic-audit-protocol-and-transfer-of-militarymilitia-firms-to-the-civilian-sovereign-reconstruction-trust', 'بروتوكول-التدقيق-الجنائي-ونقل-الشركات-العسكرية-والمليشياوية-إلى-صندوق-الائتمان-السيادي-المدني'],
  hawakeer: ['ch7', 'a.-digital-cadastral-registry-and-the-hawakeer-to-title-settlement-protocol', 'أ.-آلية-السجل-العقاري-الرقمي-وتسوية-الحواكير-إلى-حيازات-مسجلة-hawakeer-to-title'],
  police: ['ch5', 'pillar-three-functional-separation-and-dignified-material-sufficiency-for-guardians', 'الركيزة-الثالثة-الفصل-الوظيفي-والضمان-المعيشي-الكريم-لطبقة-الحراس'],
  land: ['ch7', 'agricultural-land-the-hawakeer-system-and-modernizing-the-gezira-scheme', 'الأراضي-الزراعية-ونظام-الحواكير-وتحديث-مشروع-الجزيرة'],
  gold: ['ch7', 'mineral-wealth-and-gold-dismantling-the-shadow-economy-and-smuggling', 'الثروة-المعدنية-والذهب-تفكيك-اقتصاد-الظل-والتهريب'],
  service: ['ch9', 'governance-of-the-supreme-council-for-strategic-planning-and-civil-service-reform', 'حوكمة-المجلس-الأعلى-للتخطيط-الاستراتيجي-وإصلاح-الخدمة-المدنية'],
  schools: ['ch11', 'the-national-program-for-emergency-and-sustainable-educational-reconstruction', 'البرنامج-القومي-لإعادة-إعمار-التعليم-الطارئ-والمستدام'],
  curriculum: ['ch11', 'curriculum-overhaul-and-constitutional-civic-education', 'مراجعة-المناهج-وإرساء-التربية-المدنية-الدستورية'],
  truth: ['ch11', 'architecture-of-the-independent-commission-for-transitional-justice-and-national-reconciliation', 'هندسة-مفوضية-العدالة-الانتقالية-والمصالحة-الوطنية'],
  revenue: ['ch12', 'a-transparent-equitable-formula-for-sovereign-wealth-and-revenue-sharing', 'صيغة-عادلة-وشفافة-لقسمة-الثروة-والموارد-السيادية'],
  kpi: ['ch13', 'quantitative-key-performance-indicators-matrix-kpis-matrix', 'مصفوفة-مؤشرات-الأداء-الكمية-القابلة-للقياس-kpis-matrix'],
};

export const CABINET = {
  ar: 'يتولى السلطة التنفيذية مجلس وزراء كفاءات وطنية برئاسة رئيس وزراء يختاره البرلمان القومي. يُشترط في أعضائه الكفاءة المهنية والنزاهة والحكمة العملية وفق معايير معلنة، وهو مسؤول تضامنيًا وفرديًا أمام المجلس الوطني.',
  en: 'Executive power sits with a Cabinet of National Competence, led by a Prime Minister chosen by the National Parliament. Ministers must meet published standards of expertise, integrity and practical wisdom, and the Cabinet answers to the National Assembly both together and one by one.',
  source: S.cabinet,
};

export const GROUPS = [
  { id: 'ministry', ar: 'الوزارات', en: 'Ministries', noteAr: 'الوزارات التي يسند إليها الكتاب عملًا محددًا', noteEn: 'The ministries the book gives specific work to' },
  { id: 'body', ar: 'المجالس والمفوضيات والدواوين', en: 'Councils, commissions and audit', noteAr: 'مؤسسات مستقلة أو رقابية يقترح الكتاب دورها', noteEn: 'Independent and oversight institutions whose role the book sets out' },
];

// points: [Arabic, English, source]. target: [Arabic, English] from the book's indicator table (chapter 13).
const ROWS = [
  { id: 'finance', group: 'ministry', ar: 'وزارة المالية والتخطيط الاقتصادي', en: 'Ministry of Finance and Economic Planning',
    sum: ['الإشراف المالي على الخزينة الرقمية الموحدة وعلى الأصول المنقولة من القطاع الأمني', 'Runs the Single Treasury Account and receives the companies moved out of the security sector'],
    points: [
      ['الإشراف المالي على الخزينة الرقمية الموحدة التي تُدار تقنيًا في بنك السودان المركزي بمراقبة فورية من ديوان المراجعة القومي.', 'Fiscal administration of the Single Treasury Account, operated at the Central Bank of Sudan and audited in real time by the National Audit Chamber.', S.sta],
      ['تؤول إليها وإلى البنك المركزي ملكية وإدارة الشركات المدنية والتجارية وشركات الذهب والتصدير التابعة للقوات النظامية والمليشيات المنحلة.', 'With the Central Bank, takes over ownership and management of the civilian, commercial, gold and export companies tied to the armed forces, security services and dissolved militia.', S.divest],
      ['تشرف مع بنك السودان المركزي على بورصة وطنية منظمة للذهب.', 'Supervises a regulated Sudanese Gold Exchange together with the Central Bank of Sudan.', S.gold],
    ],
    target: ['مع البنك المركزي وبورصة الذهب وهيئة الأراضي: مرور ١٠٠٪ من إيرادات الجمارك والموانئ والتعدين عبر الخزينة الموحدة (١٨ شهرًا)، ومرور ٨٠٪ على الأقل من صادرات الذهب عبر القنوات الرسمية (خلال ٥ سنوات).', 'With the Central Bank, Gold Exchange and Land Commission: route 100% of customs, port and mining revenue through the Treasury Account (18 months), and bring at least 80% of gold exports into official channels (within 5 years).'],
    services: ['roadmap', 'calculator'], tasks: ['t1-3', 't2-3', 't3-1'] },
  { id: 'defence', group: 'ministry', ar: 'وزارة الدفاع المدنية', en: 'Civilian Ministry of Defense',
    sum: ['إشراف مدني على الصناعات الدفاعية ودمج المقاتلين في جيش وطني واحد', 'Civilian oversight of defence industry and of integration into one national army'],
    points: [
      ['تبقى المصانع الدفاعية البحتة (الذخيرة والصيانة والعتاد) وحدها تحت إشرافها، بميزانيات تخضع لرقابة البرلمان وديوان المراجعة القومي.', 'Keeps oversight of pure defence plants only (ammunition, maintenance and defensive hardware), with budgets scrutinised by Parliament and the National Audit Chamber.', S.audit],
      ['مع لجنة التمحيص المشتركة: فحص سجل كل مقاتل على حدة، واستبعاد مرتكبي الانتهاكات، وتوزيع المقبولين أفرادًا على وحدات قومية مختلطة.', 'With a joint vetting panel: screens individual records, excludes perpetrators and assigns qualified recruits to mixed national units.', S.vetting],
      ['مع وزارة الداخلية ولجنة الأمن البرلمانية: إعادة تأسيس العقيدة العسكرية على الدفاع عن الدستور والحدود لا الحكم، وإصلاح القبول بالكلية العسكرية على أساس الجدارة.', 'With the Ministry of Interior and the Parliamentary Security Committee: re-anchors military doctrine on defending the constitution and borders, not ruling, and puts military academy admission on merit.', S.checklist],
    ],
    target: ['مع وزارة المالية ولجنة التسريح وإعادة الدمج: نقل ١٠٠٪ من الأصول التجارية للقطاع الأمني إلى الخزينة العامة (١٨ شهرًا)، وتسريح ودمج ٨٥٪ على الأقل من مقاتلي المليشيات والمجموعات المسلحة (٤ سنوات).', 'With Finance and the DDR Commission: move 100% of security-sector commercial assets to the public treasury (18 months), and demobilise and reintegrate at least 85% of militia and armed-group combatants (4 years).'],
    services: ['roadmap', 'articles'], tasks: ['t1-2', 't2-1', 't2-2'] },
  { id: 'interior', group: 'ministry', ar: 'وزارة الداخلية', en: 'Ministry of Interior',
    sum: ['شرطة مدنية موحدة تتولى الأمن الداخلي بدلًا من الجيش', 'A single civilian police force takes over internal security from the army'],
    points: [
      ['تخضع لها، وللنيابة العامة والقضاء، شرطة مدنية موحدة ومحترفة تتولى وحدها الأمن الداخلي وحماية المدنيين وإنفاذ القانون.', 'A unified professional civilian police force, accountable to the Ministry, the Public Prosecution and the judiciary, alone handles internal security, protection of civilians and law enforcement.', S.police],
      ['يُسحب الجيش من المدن ومن ضبط النظام العام، ولا يُنشر داخليًا إلا في طوارئ قصوى معلنة بموافقة برلمانية مسببة ومؤقتة.', 'The army is withdrawn from cities and public-order policing; it deploys at home only in a declared extreme emergency, with reasoned and time-limited approval from Parliament.', S.police],
      ['مع وزارة الدفاع ولجنة الأمن البرلمانية: نقل كل أعمال الشرطة الداخلية إلى شرطة مدنية محترفة.', 'With the Ministry of Defense and the Parliamentary Security Committee: transfers all internal policing to professional civil police.', S.checklist],
    ],
    services: ['articles'], tasks: [] },
  { id: 'justice', group: 'ministry', ar: 'وزارة العدل', en: 'Ministry of Justice',
    sum: ['تشريع حظر النشاط التجاري والسياسي للقوات النظامية', 'Legislates the ban on commercial and political activity by uniformed forces'],
    points: [
      ['مع البرلمان القومي: إصدار قانون حظر النشاط التجاري والسياسي للقوات النظامية، وإلغاء الإعفاءات الضريبية والجمركية الاستثنائية لشركاتها.', 'With the National Parliament: enacts a law banning commercial and political activity by uniformed forces and revokes the special tax and customs exemptions of their companies.', S.checklist],
      ['عضو في لجنة التدقيق الجنائي ونقل الأصول الأمنية، مع ديوان المراجعة القومي والبنك المركزي ومدققين دوليين مستقلين.', 'Sits on the commission for forensic audit and transfer of security assets, with the National Audit Chamber, the Central Bank and independent international auditors.', S.audit],
    ],
    services: ['articles'], tasks: ['t1-2'] },
  { id: 'education', group: 'ministry', ar: 'وزارة التربية والتعليم العالي', en: 'Ministries of Education and Higher Education',
    sum: ['تعليم أساسي مجاني، وإعادة بناء المدارس، ومنهج للمواطنة', 'Free basic education, rebuilt schools and a curriculum for citizenship'],
    points: [
      ['التعليم الأساسي حق دستوري إلزامي ومجاني، بمناهج تنمّي التفكير الناقد والتعددية والمواطنة والتاريخ المشترك.', 'Basic education is a compulsory, free constitutional right, with curricula that build critical thinking, pluralism, citizenship and a shared history.', S.art11],
      ['برنامج إعادة الإعمار التعليمي: صندوق قومي لتأهيل المدارس والجامعات، ومراكز تعلم مجتمعية سريعة، ومنصات رقمية هجينة للنازحين واللاجئين.', 'The education reconstruction programme: a national fund to rehabilitate schools and universities, rapid community learning centres, and hybrid digital platforms for displaced and refugee learners.', S.schools],
      ['حد محمي لا يقل عن ٦٪ من الناتج المحلي للتعليم في المرحلة التأسيسية، ومنح للأقاليم المتأثرة بالحرب.', 'A protected floor of at least 6% of GDP for education in the founding phase, with scholarships for war-affected regions.', S.schools],
      ['مناهج للتاريخ الحضاري المشترك، والمنطق والتفكير الناقد والثقافة الإعلامية الرقمية، وإحياء العلوم والرياضة والفنون.', 'Curricula in shared civilisational history; logic, critical reasoning and digital media literacy; and a revival of science, sport and the arts.', S.curriculum],
    ],
    target: ['مع مفوضية العدالة الانتقالية: عودة ٩٠٪ على الأقل من الأطفال النازحين إلى المدارس (٢٤ شهرًا)، وتخصيص ٦٪ على الأقل من الناتج المحلي للتعليم.', 'With the transitional justice commission: return at least 90% of displaced children to school (24 months) and spend at least 6% of GDP on education.'],
    services: ['paideia', 'lexicon'], tasks: ['t3-3'] },
  { id: 'planning-council', group: 'body', ar: 'المجلس الأعلى للتخطيط الاستراتيجي', en: 'Supreme Council for Strategic Planning',
    sum: ['خبرة مستقلة تضع الخطة العشرية بلا أي سلطة تنفيذية أو قسرية', 'Independent expertise that drafts the ten-year plan, with no executive or coercive power'],
    points: [
      ['يصوغ الخطط القومية العشرية ويدقق جدوى المشاريع الكبرى، وتُعرض كل خططه على البرلمان القومي ليقرها أو يعدلها أو يرفضها.', 'Drafts ten-year national development plans and tests the feasibility of major projects; Parliament adopts, amends or rejects everything it proposes.', S.art6],
      ['١٥ عضوًا متفرغًا، ترشحهم لجنة مهنية مستقلة ويصادق عليهم البرلمان بأغلبية الثلثين لولاية ست سنوات تُجدد مرة واحدة.', 'Fifteen full-time members, shortlisted by an independent professional committee and confirmed by a two-thirds vote of Parliament for six-year terms, renewable once.', S.council],
      ['يصدر تقييم الأثر قبل إجازة المشاريع الكبرى، ويدير المرصد القومي للبيانات، ويرفع تقارير علنية نصف سنوية.', 'Issues impact assessments before major projects are approved, runs a national data observatory and publishes progress-gap reports twice a year.', S.council],
      ['لا يملك إصدار أوامر ملزمة للوزارات، ولا إدارة أموال المشاريع، ولا فرض ضرائب أو قيود أمنية.', 'It cannot give binding orders to ministries, administer project money, or levy taxes or security restrictions.', S.council],
    ],
    target: ['مع الصندوق القومي للتمويل الإنتاجي: خفض الفقر المدقع بنسبة ٣٠٪، وتمويل ٢٥٠ ألف منشأة صغيرة ومتوسطة على الأقل، ومضاعفة إنتاجية مشروع الجزيرة (من السنة الثانية إلى السابعة).', 'With the National Productive Finance Fund: cut extreme poverty by 30%, finance at least 250,000 small and medium firms, and double yields across the Gezira Scheme (years 2 to 7).'],
    services: ['roadmap'], tasks: [] },
  { id: 'civil-service', group: 'body', ar: 'مفوضية الجدارة وإصلاح الخدمة المدنية', en: 'Merit Commission for civil service renewal',
    sum: ['التعيين والترقية بالمنافسة لا بالمحاصصة', 'Appointment and promotion by open competition, not quotas'],
    points: [
      ['إعادة بناء الخدمة المدنية بتعيين وترقية إلكترونيين وتنافسيين لا يعرف فيهما المقيّم صاحب الملف، يقيسان الكفاءة التخصصية والأخلاقية.', 'Rebuilds the civil service through blind competitive electronic examinations that assess specialist and ethical competence.', S.service],
      ['حظر الفصل أو التعيين لأسباب سياسية أو جهوية، وربط الأجور بمؤشرات أداء واضحة.', 'Bans political or regional dismissal and appointment, and ties pay to transparent performance indicators.', S.service],
    ],
    target: ['ضمن مؤشرات الدستور والحكم الرشيد (مسؤوليتها على البرلمان القومي والمحكمة الدستورية): شغل ١٠٠٪ من وظائف الخدمة المدنية العليا عبر منافسات رقمية مفتوحة (من السنة الثانية إلى الرابعة).', 'In the book’s table this target belongs to Parliament and the Constitutional Court: fill 100% of senior civil service posts through open digital merit competitions (years 2 to 4).'],
    services: ['roadmap'], tasks: ['t1-4'] },
  { id: 'audit', group: 'body', ar: 'ديوان المراجعة القومي', en: 'National Audit Chamber',
    sum: ['رقابة فورية على المال العام والأصول المنقولة', 'Real-time audit of public money and of the transferred assets'],
    points: [
      ['يراقب الخزينة الرقمية الموحدة فوريًا.', 'Audits the Single Treasury Account in real time.', S.sta],
      ['تُورَّد كل الإيرادات العامة إلى الخزينة الموحدة، وتُدار الموارد السيادية تحت رقابة البرلمان والمراجع العام.', 'All public revenue goes into the Treasury Account, and sovereign resources are managed under the scrutiny of Parliament and the Auditor General.', S.art9],
      ['مع لجنة تصفية مستقلة: حصر كل الشركات والمزارع والمناجم والعقارات المسجلة للقوات النظامية والدعم السريع وواجهاتها، في سجل علني (الأشهر ١–٦).', 'With an independent divestiture commission: inventories every company, farm, mine and property registered to the forces, the RSF or their fronts, in a public register (months 1 to 6).', S.checklist],
    ],
    services: ['roadmap'], tasks: ['t1-3'] },
  { id: 'land', group: 'body', ar: 'الهيئة القومية المستقلة للأراضي', en: 'Independent National Land Commission',
    sum: ['مسح رقمي للأراضي وتسوية قانونية لنظام الحواكير', 'A digital land survey and a legal settlement of the Hawakeer system'],
    points: [
      ['هيئة متخصصة خارج المحاصصة تجري مسحًا جيوديسيًا ورقميًا للأراضي الزراعية والرعوية والسكنية وتنشئ سجلًا عقاريًا قوميًا موحدًا.', 'A specialist body outside party quotas that surveys farm, grazing and residential land and builds one national land registry.', S.land],
      ['تعمل على تسوية قانونية للحواكير بالتنسيق مع القضاء والإدارات المحلية.', 'Works through a legal settlement of Hawakeer land with the judiciary and local administrations.', S.hawakeer],
    ],
    target: ['مع وزارة المالية والبنك المركزي وبورصة الذهب: التسجيل الرقمي لما لا يقل عن ٦٠٪ من الأراضي الزراعية (خلال ٥ سنوات).', 'With Finance, the Central Bank and the Gold Exchange: digitally register at least 60% of agricultural land (within 5 years).'],
    services: ['roadmap'], tasks: ['t3-2'] },
  { id: 'revenue', group: 'body', ar: 'المفوضية القومية المستقلة لقسمة الإيرادات وتخصيص الموارد', en: 'Independent National Revenue Allocation Commission',
    sum: ['تحويل حصص الأقاليم آليًا وفق معادلة معلنة', 'Sends each region its share automatically by a published formula'],
    points: [
      ['تُربط بالخزينة الرقمية الموحدة لتنفيذ تحويلات شهرية تلقائية للأقاليم وفق معادلة رياضية معلنة.', 'Connected to the Single Treasury Account to make automatic monthly transfers to the regions by a public formula.', S.revenue],
      ['معايير المعادلة: السكان ٣٥٪، والفجوة التنموية ٣٠٪، والإنتاج والموارد المحلية ٢٠٪، والجهد الإيرادي والحوكمة ١٥٪.', 'The formula weighs population 35%, development gap 30%, local production and resources 20%, and revenue effort and good governance 15%.', S.revenue],
      ['القسمة الرأسية: ٤٥٪ للحكومة الاتحادية، و٥٠٪ لوعاء الأقاليم، و٥٪ لصندوق الأجيال والتنمية المتوازنة.', 'The national pool is split 45% to the federal government, 50% to the regions and 5% to a future generations and balanced development fund.', S.split],
    ],
    target: ['مع حكومات الأقاليم: تحويل ١٠٠٪ من حصص الأقاليم شهريًا وآليًا، وتضييق فجوة التنمية البشرية بين المركز والأقاليم بنسبة ٣٥٪ (من السنة الثانية إلى الخامسة).', 'With regional governments: transfer 100% of regional shares monthly and automatically, and narrow the human development gap between centre and regions by 35% (years 2 to 5).'],
    services: ['roadmap'], tasks: ['t3-1'] },
  { id: 'transitional-justice', group: 'body', ar: 'المفوضية المستقلة للعدالة الانتقالية والمصالحة الوطنية', en: 'Independent Commission for Transitional Justice and National Reconciliation',
    sum: ['محاسبة وكشف للحقيقة وجبر للضرر ومصالحة مجتمعية', 'Accountability, truth-telling, reparations and community reconciliation'],
    points: [
      ['مؤسسة دستورية لا تخضع للتدخل التنفيذي، تعمل في أربعة مسارات متوازية.', 'A constitutional body immune to executive interference, working on four tracks at once.', S.truth],
      ['المساءلة: محاكم وطنية مختصة ومستقلة لجرائم الحرب والجرائم ضد الإنسانية والانتهاكات الجسيمة.', 'Accountability: specialised, independent national courts try war crimes, crimes against humanity and grave violations.', S.truth],
      ['الحقيقة: أرشيف قومي محايد يوثق الانتهاكات والخسائر منذ ٢٠٢٣ والنزاعات الإقليمية السابقة.', 'Truth: an impartial national archive of violations and losses since 2023 and of earlier regional conflicts.', S.truth],
      ['جبر الضرر: صندوق للتعويض الفردي والجماعي ورد المنازل والأراضي، ومشاريع للمجتمعات الأشد تضررًا.', 'Reparations: a fund for individual and community compensation, the return of homes and land, and projects for the hardest-hit places.', S.truth],
      ['المصالحة: آليات الوساطة الأهلية للمخالفات الأقل جسامة، منضبطة بالدستور وحقوق الإنسان.', 'Reconciliation: community mediation, including Ajawid and peace conferences, for lesser offences, bound by the constitution and human rights.', S.truth],
    ],
    target: ['مع وزارة التربية والتعليم العالي: البت في ٨٠٪ على الأقل من ملفات استرداد الممتلكات وجبر الضرر الأولي (٤ سنوات).', 'With the education ministries: resolve at least 80% of property restitution and initial reparation files (4 years).'],
    services: ['atlas'], tasks: [] },
];

// Partners a body's own text names, in both languages. tools/check-ministries.mjs fails if a link is not backed by that text.
const WITH = { finance: ['audit', 'land'], defence: ['finance', 'interior', 'audit'], interior: ['defence'], justice: ['audit'], education: ['transitional-justice'], land: ['finance'], 'transitional-justice': ['education'] };

export const MINISTRIES = ROWS.map(({ sum: [sumAr, sumEn], target, ...m }) => ({ ...m, with: WITH[m.id] ?? [], sumAr, sumEn, target: target ? { ar: target[0], en: target[1], source: S.kpi } : null }));
