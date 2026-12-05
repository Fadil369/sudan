// Platform content, extracted unchanged from the author's NUS platform prototype.
export const OS_TASKS = [
 {
  "id": "t1-1",
  "phase": 1,
  "ar": "إطلاق جذر الهوية الرقمية السيادية (OID 61026) وبوابة الريف والنازحين ⁦*61026#⁩",
  "en": "Deploy Sovereign Digital Identity Root (OID 61026) & Rural USSD *61026#",
  "mar": "شرط أساسي للمنح والتصويت",
  "men": "Prerequisite for grants & voting",
  "unlocks": "identity",
  "completed": true
 },
 {
  "id": "t1-2",
  "phase": 1,
  "ar": "إصدار مرسوم حظر تجارة الحراس وتجميد حسابات الشركات العسكرية والمليشياوية",
  "en": "Enact Guardian Commercial Prohibition Decree & Freeze Military/Militia Accounts",
  "mar": "فصل السلاح عن المال والسياسة",
  "men": "Severs armed forces from gold, ports & banks",
  "unlocks": "freeze",
  "completed": true
 },
 {
  "id": "t1-3",
  "phase": 1,
  "ar": "تفعيل حساب الخزانة الموحد (STA) وإلغاء تجنيب الإيرادات الوزارية والأمنية",
  "en": "Establish Single Treasury Account (STA) & Abolish Off-Budget Retention",
  "mar": "100% من الجمارك والموانئ والتعدين في سجل رقمي موحد",
  "men": "100% of customs, mining & ports in one auditable ledger",
  "unlocks": "sta",
  "completed": false
 },
 {
  "id": "t1-4",
  "phase": 1,
  "ar": "إقرار الميثاق الاجتماعي وميثاق الشرف السياسي (تقييد التعيينات الحزبية)",
  "en": "Ratify Social Charter & Political Honor Charter",
  "mar": "تحصين الخدمة المدنية بالكفاءة",
  "men": "Insulates civil service via merit exams",
  "unlocks": "charters",
  "completed": false
 },
 {
  "id": "t2-1",
  "phase": 2,
  "ar": "إتمام التصفية الجنائية وتوزيع 14.8 مليار دولار من الشركات الأمنية على السلال الثلاث",
  "en": "Complete 3-Basket Forensic Divestiture of $14.8B Security Conglomerates",
  "mar": "دفاع · صندوق إعمار · طرح عام",
  "men": "Defense · Reconstruction Trust · Public IPOs",
  "requires": "freeze",
  "unlocks": "divestiture",
  "completed": false
 },
 {
  "id": "t2-2",
  "phase": 2,
  "ar": "فحص 180 ألف مقاتل عبر لجان العدالة وإطلاق فيلق الإعمار المدني",
  "en": "Vet 180,000 Combatants & Launch Civilian Reconstruction Corps",
  "mar": "استبعاد مرتكبي الانتهاكات ودمج المسرحين",
  "men": "Disqualifies violators; transitions fighters into agro/eng corps",
  "requires": "identity",
  "unlocks": "ddr",
  "completed": false
 },
 {
  "id": "t2-3",
  "phase": 2,
  "ar": "تدشين بورصة الذهب الوطنية (مصفاة معتمدة) وسياسة التراكم الذهبي بالبنك المركزي",
  "en": "Launch National Gold Exchange (LBMA Refinery) & Gold Accumulation",
  "mar": "دمغة رقمية تُنهي التهريب العابر للحدود",
  "men": "RFID-QR assay tagging ends cross-border smuggling",
  "requires": "sta",
  "unlocks": "gold",
  "completed": false
 },
 {
  "id": "t2-4",
  "phase": 2,
  "ar": "تنصيب مجلس حكماء السودان الدستوري لفض النزاعات الأهلية وحماية الاستثمار",
  "en": "Inaugurate Constitutionalized Council of Sudanese Elders",
  "mar": "الإدارة الأهلية غرفة سلم ومسارات",
  "men": "Native Administration as formal peace & corridor mediators",
  "requires": "charters",
  "unlocks": "elders",
  "completed": false
 },
 {
  "id": "t3-1",
  "phase": 3,
  "ar": "تفعيل التحويلات المالية الفدرالية وفق معادلة العدالة التوزيعية للأقاليم السبعة",
  "en": "Activate Formula-Driven Federal Fiscal Equalization to 7 Regions",
  "mar": "تحويلات آلية موزونة بالسكان والحرمان ودمار الحرب",
  "men": "Automated STA transfers weighted by population & war damage",
  "requires": "sta",
  "unlocks": "federal",
  "completed": false
 },
 {
  "id": "t3-2",
  "phase": 3,
  "ar": "تشغيل 500 تعاونية «مثلث تآزر» زراعية ورعوية وإكمال السجل العقاري الرقمي للحواكير",
  "en": "Scale 500 Synergy-Triangle Cooperatives & Digital Land Cadastre",
  "mar": "إنهاء ربا الشيل وربط المنتجين بالخريجين ورأس المال المغترب",
  "men": "Replaces predatory Shayl; pairs producers, graduates & diaspora",
  "requires": "divestiture",
  "unlocks": "mesoi",
  "completed": false
 },
 {
  "id": "t3-3",
  "phase": 3,
  "ar": "تطبيق المنهج الوطني ثلاثي الدوائر وتدشين المدن الجامعية اللامركزية بالأقاليم",
  "en": "Deploy Three-Circle Curriculum & Decentralized Regional University Cities",
  "mar": "كسر التركز المفرط بالخرطوم",
  "men": "Breaks Khartoum hyper-centralization",
  "requires": "elders",
  "unlocks": "paideia",
  "completed": false
 },
 {
  "id": "t3-4",
  "phase": 3,
  "ar": "إجراء الاستفتاء الشعبي على الدستور المختلط (Politeia) والانتخابات العامة الحرة",
  "en": "Hold Referendum on the Mixed Constitution (Politeia) & General Elections",
  "mar": "ختام الفترة التأسيسية وشرعية الجمهورية الثانية",
  "men": "Completes the Foundational Period; Second Republic legitimacy",
  "requires": "federal",
  "unlocks": "mandate",
  "completed": false
 }
];
export const FOCUS = {
 "sugar": {
  "labelAr": "سكر",
  "labelEn": "Sugar",
  "prodAr": "الإنتاج السنوي المقدَّر (قصب السكر)",
  "prodEn": "Estimated annual output (sugarcane)",
  "benefitAr": "ما يُنتجه من (طن سكر)",
  "benefitEn": "Yielded as (tons of sugar)",
  "tonsPerFeddan": 38,
  "factor": 0.11
 },
 "wheat": {
  "labelAr": "قمح",
  "labelEn": "Wheat",
  "prodAr": "الإنتاج السنوي المقدَّر (قمح)",
  "prodEn": "Estimated annual output (wheat)",
  "benefitAr": "تكفي لـ (ربطة خبز يوميًا)",
  "benefitEn": "Enough for (daily bread loaves)",
  "tonsPerFeddan": 3.5
 },
 "oils": {
  "labelAr": "زيوت",
  "labelEn": "Oils",
  "prodAr": "الإنتاج السنوي المقدَّر (بذور زيتيّة)",
  "prodEn": "Estimated annual output (oilseeds)",
  "benefitAr": "تكفي لـ (لتر زيت نقي)",
  "benefitEn": "Enough for (litres of pure oil)",
  "tonsPerFeddan": 1.6
 }
};
export const PREAMBLE = {
 "ar": "نحن شعب السودان، ورثة الحضارة النيلية المتصلة من كرمة ونبتة ومروي، والنوبة المسيحية، وسلطنات الفونج والفور، وحاملي تراث العقلانية العربية–الإسلامية عند الفارابي وابن رشد، وامتداداً للدور الأكاديمي الرائد لكلية غردون التذكارية بالخرطوم في تعريب الفلسفة السياسية؛ إذ نرفض الاستقطاب الإثني والاغتراب الثقافي على السواء، نُبرم هذا العقد الدستوري لجمهورية المقرن، مؤسسين دولة مواطنة متساوية تخضع لسيادة القانون المجرد من الهوى (Nomos)، وتصون التنوع الثقافي واللغوي، وتكفل الكرامة الإنسانية والهوية السيادية لكل مواطن ومواطنة دون تمييز.",
 "en": "We, the People of Sudan—heirs to an unbroken Nilotic civilization spanning Kerma, Napata, Meroe, Christian Nubia, and the Sultanates of Funj and Fur; bearers of the Arab-Islamic rationalist tradition of Al-Farabi and Ibn Rushd; and custodians of Gordon Memorial College Khartoum's pioneering role in translating classical political philosophy—rejecting both exclusionary chauvinism and cultural alienation, hereby enact this Constitutional Compact of the Republic of the Confluence, establishing equal citizenship governed by passion-free Law (Nomos)."
};
export const ARTICLES = [
 {
  "id": "art1",
  "numAr": "المادة (1) — محصّنة",
  "numEn": "Article 1 — Entrenched",
  "titleAr": "المواطنة المتساوية ومنع التفاضل العرقي أو الديني أو الجهوي",
  "titleEn": "Sovereign Equal Citizenship & Non-Hierarchy",
  "bodyAr": "المواطنة هي الأساس الوحيد للحقوق والواجبات الدستورية. يُحظر بصورة قاطعة ومحصّنة أي تفاضل قانوني أو إداري أو اقتصادي على أساس العرق أو القبيلة أو الدين أو اللغة أو الإقليم أو النوع.",
  "bodyEn": "Equal citizenship is the sole foundation of constitutional rights and duties. Any legal, administrative, or economic hierarchy based on ethnicity, tribe, religion, language, region, or gender is permanently prohibited.",
  "badgeAr": "الماعت الكوشية + سيادة القانون (أرسطو 1287a)",
  "badgeEn": "Kushite Ma'at + Rule of Law (1287a)",
  "lineageAr": "تجمع بين مبدأ «الماعت» النيلي وبين تعريف أرسطو للقانون (Nomos) بوصفه «العقل مجرداً من الهوى».",
  "lineageEn": "Unites Nilotic Ma'at with Aristotle's Nomos ('reason unaffected by desire', Politics 1287a)."
 },
 {
  "id": "art2",
  "numAr": "المادة (2) — محصّنة",
  "numEn": "Article 2 — Entrenched",
  "titleAr": "الاستمرارية الحضارية النيلية والوحدة في التنوع",
  "titleEn": "Nilotic Civilizational Continuum & Pluralism",
  "bodyAr": "تعترف الدولة بالهوية السودانية بوصفها نسيجاً حضارياً متصلاً يجمع الجذور النيلية–الكوشية والأفريقية والعربية–الإسلامية في وحدة لا تلغي التعدد. يُحظر الصهر الثقافي القسري.",
  "bodyEn": "The State recognizes Sudanese identity as an unbroken civilizational continuum uniting Nilotic-Kushite, African, and Arab-Islamic layers without hierarchy. Forced assimilation is prohibited.",
  "badgeAr": "الوحدة في التنوع (أرسطو 1261a)",
  "badgeEn": "Unity in Diversity (Aristotle 1261a)",
  "lineageAr": "تستند إلى نقد أرسطو (1261a) للصهر القسري: «الدولة بطبيعتها كثرة وتنوع».",
  "lineageEn": "Grounded in Aristotle's Politics II (1261a): 'a state is by nature a plurality'."
 },
 {
  "id": "art3",
  "numAr": "المادة (3) — محصّنة",
  "numEn": "Article 3 — Entrenched",
  "titleAr": "المساواة اللغوية ومعهد الخرطوم للترجمة الدستورية",
  "titleEn": "Linguistic Equality & Translation Institute",
  "bodyAr": "جميع اللغات السودانية الحية (العربية، النوبية، البجاوية، الفور، وغيرها) تراث وطني أصيل. يُنشأ «معهد الخرطوم للترجمة الفلسفية والدستورية» لإنتاج المعجم المدني الموحد.",
  "bodyEn": "All living Sudanese languages constitute protected national heritage. The Khartoum Institute for Philosophical & Constitutional Translation publishes the unified Civic Lexicon.",
  "badgeAr": "إرث كلية غردون + الفارابي وابن رشد",
  "badgeEn": "Gordon College + Farabi & Ibn Rushd",
  "lineageAr": "تستعيد الدور التاريخي لكلية غردون بالخرطوم في توطين الفلسفة الدستورية.",
  "lineageEn": "Reclaims Gordon Memorial College Khartoum's pioneering translation legacy."
 },
 {
  "id": "art4",
  "numAr": "المادة (4) — محصّنة",
  "numEn": "Article 4 — Entrenched",
  "titleAr": "الهوية الرقمية السيادية (OID 61026) والفلتر التشفيري",
  "titleEn": "Sovereign Digital ID & Anti-Totalitarian Filter",
  "bodyAr": "لكل مواطن ومواطنة ونازح حق غير قابل للتصرف في هوية رقمية سيادية تحت المعرف (OID 1.3.6.1.4.1.61026) تعمل رقمياً وعبر ⁦*61026#⁩. يُحظر تشفيرياً كشف الانتماء القبلي أو الديني.",
  "bodyEn": "Every citizen and displaced person holds an inalienable right to Sovereign Digital ID (OID 1.3.6.1.4.1.61026) online and via *61026#. Tribal and religious attributes are cryptographically redacted.",
  "badgeAr": "فلتر راسل ضد الشمولية + W3C ZKP",
  "badgeEn": "Russell Filter + W3C ZKP",
  "lineageAr": "تمنع براهين المعرفة الصفرية (ZKP) تحويل الهوية الرقمية إلى أداة مراقبة أو تمييز قبلي.",
  "lineageEn": "Answers Bertrand Russell's critique via Zero-Knowledge Selective Disclosure."
 },
 {
  "id": "art5",
  "numAr": "المادة (5) — محصّنة",
  "numEn": "Article 5 — Entrenched",
  "titleAr": "حماية الذاكرة الوطنية والأرشيف اللامركزي",
  "titleEn": "National Memory & Decentralized Archives",
  "bodyAr": "تُخصّص الدولة 5% من صندوق إعادة الإعمار لبناء أربعة مراكز أرشيفية لامركزية خارج العاصمة، محمية بنسخ احتياطي مشفر ثلاثي العقد.",
  "bodyEn": "The State allocates 5% of the Reconstruction Fund to operate four decentralized regional archive hubs with 3-node encrypted backups.",
  "badgeAr": "الذاكرة السيادية (طيماوس 22b)",
  "badgeEn": "Sovereign Memory (Timaeus 22b)",
  "lineageAr": "مستلهمة من تحذير طيماوس (22b) ضد فقدان الذاكرة المكتوبة ودروس تمبكتو وسراييفو.",
  "lineageEn": "Inspired by Timaeus (22b) and post-conflict rescue lessons from Timbuktu and Sarajevo."
 },
 {
  "id": "art6",
  "numAr": "المادة (6) — محصّنة",
  "numEn": "Article 6 — Entrenched",
  "titleAr": "التربية المدنية (Paideia) وحرية البحث النقدي",
  "titleEn": "Civic Paideia & Critical Inquiry",
  "bodyAr": "التعليم حق سيادي يقوم على «الدوائر الثلاث»: التاريخ التعددي، المنطق الإلزامي، والفلسفة السياسية المقارنة. يُحظر توظيف المناهج للتحريض الإثني أو الحزبي.",
  "bodyEn": "Public education rests on the Three-Circle Curriculum: pluralistic history, mandatory logic, and comparative political philosophy.",
  "badgeAr": "التربية (أفلاطون 514a) + البيروني",
  "badgeEn": "Paideia (514a) + Al-Biruni",
  "lineageAr": "تترجم أسطورة الكهف (514a) إلى سياسة تعليمية تحرر العقل الجمعي من الظن (Doxa).",
  "lineageEn": "Translates Plato's Cave (514a) into civic education liberating citizens from Doxa."
 }
];
export const LEXICON = [
 {
  "id": "nomos",
  "cat": "const",
  "greek": "Nomos (Politics 1287a)",
  "niloticAr": "الماعت (Ma'at) — قانون التوازن",
  "niloticEn": "Ma'at — Cosmic & Legal Order",
  "arabAr": "سيادة القانون (ابن رشد)",
  "arabEn": "Supremacy of Law (Ibn Rushd)",
  "sudanAr": "القانون فوق الجميع — المحكمة الدستورية",
  "sudanEn": "Law Above Rulers — Constitutional Court",
  "genAr": "القواعد المكتوبة تحكم الرئيس والمواطن بالتساوي دون هوى.",
  "genEn": "Written law governs presidents and citizens alike.",
  "schAr": "تصحيح أرسطو (1287a): القانون عقل مجرد من الهوى.",
  "schEn": "Aristotle's corrective (1287a): reason unaffected by desire."
 },
 {
  "id": "dikaiosyne",
  "cat": "const",
  "greek": "Dikaiosyne (Republic 433a)",
  "niloticAr": "القسط والتناغم الوظيفي في كوش",
  "niloticEn": "Kushite Functional Harmony",
  "arabAr": "العدل ووضع الشيء في موضعه (الفارابي)",
  "arabEn": "Al-Adl (Al-Farabi)",
  "sudanAr": "فصل السلاح عن التجارة والسياسة",
  "sudanEn": "Separating Arms from Trade & Politics",
  "genAr": "كل مؤسسة تؤدي دورها دون تغول على غيرها.",
  "genEn": "Each institution stays in its lane.",
  "schAr": "العدالة البنيوية عند أفلاطون (433a).",
  "schEn": "Platonic structural justice (433a)."
 },
 {
  "id": "politeia",
  "cat": "const",
  "greek": "Politeia (Politics 1293b)",
  "niloticAr": "مجلس الكنداكة والشورى النوبية",
  "niloticEn": "Kandake & Nubian Council",
  "arabAr": "المدينة الفاضلة والشورى المنظمة",
  "arabEn": "Virtuous Polity & Regulated Shura",
  "sudanAr": "الدستور المختلط: برلمان + تكنوقراط + حكماء",
  "sudanEn": "Mixed Constitution: Parliament + Technocrats + Elders",
  "genAr": "حكم متوازن يجمع اختيار الناس وكفاءة الخبراء.",
  "genEn": "Balanced governance blending consent with competence.",
  "schAr": "المزج الأرسطي (1293b) لتحصين الجمهورية الثانية.",
  "schEn": "Aristotelian fusion fortifying the Second Republic."
 },
 {
  "id": "paideia",
  "cat": "civic",
  "greek": "Paideia (Republic 514a)",
  "niloticAr": "بيوت الحكمة ومعابد مروي",
  "niloticEn": "Meroitic Houses of Wisdom",
  "arabAr": "التأديب والتهذيب العقلي (الفارابي)",
  "arabEn": "Civic Cultivation (Al-Farabi)",
  "sudanAr": "منهج الدوائر الثلاث + مدرسة تُنتِج",
  "sudanEn": "Three-Circle Curriculum + Schools That Produce",
  "genAr": "تعليم يبني العقل الناقد والانتماء للوطن.",
  "genEn": "Education cultivating critical thought and shared citizenship.",
  "schAr": "الخروج من كهف الظن (514a–520a).",
  "schEn": "Exiting the Cave of Doxa (514a–520a)."
 },
 {
  "id": "phronesis",
  "cat": "civic",
  "greek": "Phronesis (NE 1140b)",
  "niloticAr": "حكمة إدارة فيضان النيل والزراعة",
  "niloticEn": "Nilotic Flood & Agrarian Wisdom",
  "arabAr": "الحكمة العملية والمصلحة العامة",
  "arabEn": "Practical Wisdom & Public Interest",
  "sudanAr": "التكنوقراطية الأخلاقية والخدمة المدنية",
  "sudanEn": "Ethical Technocracy & Merit Civil Service",
  "genAr": "قرارات عملية صائبة تخدم الناس يومياً.",
  "genEn": "Sound practical judgment delivering real public services.",
  "schAr": "الفضيلة الفكرية التي تربط المبادئ بالتنفيذ.",
  "schEn": "Intellectual virtue bridging principles with execution."
 },
 {
  "id": "mesoi",
  "cat": "econ",
  "greek": "Mesoi (Politics 1295b)",
  "niloticAr": "طبقة الحرفيين والزراع الأحرار",
  "niloticEn": "Free Artisans & Nile Farmers",
  "arabAr": "التوسط الاقتصادي ومنع الاحتكار",
  "arabEn": "Economic Equilibrium & Anti-Monopoly",
  "sudanAr": "الطبقة الوسطى المنتجة: مثلثات التآزر",
  "sudanEn": "Productive Middle Class: Synergy Triangles",
  "genAr": "توسيع أصحاب المزارع والمشاريع الصغيرة صمام أمان السلام.",
  "genEn": "Growing small producers who anchor peace.",
  "schAr": "قاعدة أرسطو (1295b): الطبقة الوسطى تكبح الحرب الأهلية.",
  "schEn": "Aristotle's rule (1295b): middle class brakes civil war."
 },
 {
  "id": "episteme",
  "cat": "civic",
  "greek": "Episteme vs. Doxa (Rep. 477a)",
  "niloticAr": "القياس الهندسي والفلكي النيلي",
  "niloticEn": "Nilotic Geometry & Astronomy",
  "arabAr": "البرهان العلمي مقابل الظن (البيروني)",
  "arabEn": "Demonstrative Proof vs. Opinion",
  "sudanAr": "الحوكمة بالبيانات والخزانة الموحدة STA",
  "sudanEn": "Data Governance & Single Treasury",
  "genAr": "اتخاذ القرار بالأرقام والحقائق لا الإشاعات.",
  "genEn": "Deciding by verified data rather than rumors.",
  "schAr": "الانتقال من الدعاية (Doxa) إلى الحوكمة القابلة للتدقيق.",
  "schEn": "Shifting from Doxa to auditable epistemic governance."
 },
 {
  "id": "isfet",
  "cat": "const",
  "greek": "Stasis (Politics Book V)",
  "niloticAr": "الإيسفت (Isfet) — الفوضى والتمزق",
  "niloticEn": "Isfet — Chaos & Fragmentation",
  "arabAr": "الفتنة وتغلب العصبية (ابن خلدون)",
  "arabEn": "Fitna & Factional Decay",
  "sudanAr": "تعدد الجيوش والانقسام إلى مدينتين",
  "sudanEn": "Dual Armies & Two Hostile Cities",
  "genAr": "الفوضى حين يغيب القانون وتتنازع المليشيات.",
  "genEn": "State breakdown when law yields to armed factions.",
  "schAr": "تشخيص تدهور الدساتير (الجمهورية 8 والسياسة 5).",
  "schEn": "Pathology of regime decay (Republic VIII & Politics V)."
 },
 {
  "id": "logos",
  "cat": "civic",
  "greek": "Logos (Politics 1253a)",
  "niloticAr": "الكلمة الصادقة ومجالس الجودية",
  "niloticEn": "Truthful Speech & Judiya",
  "arabAr": "العقل والحوار البرهاني",
  "arabEn": "Reasoned Discourse & Al-Amanah",
  "sudanAr": "مجلس حكماء السودان والميثاق الاجتماعي",
  "sudanEn": "Council of Sudanese Elders & Social Charter",
  "genAr": "حل الخلافات بالحوار والقانون بدلاً من السلاح.",
  "genEn": "Resolving disputes through dialogue and law.",
  "schAr": "اللوغوس أساس الاجتماع السياسي الإنساني (1253a).",
  "schEn": "Logos as the rational basis of the Polis (1253a)."
 },
 {
  "id": "eudaimonia",
  "cat": "econ",
  "greek": "Eudaimonia (Politics 1323b)",
  "niloticAr": "الرخاء النيلي والعيش الكريم",
  "niloticEn": "Nilotic Flourishing & Dignity",
  "arabAr": "السعادة المدنية وعمارة الأرض",
  "arabEn": "Civic Flourishing (Al-Farabi)",
  "sudanAr": "كرامة الإنسان السوداني في الأقاليم السبعة",
  "sudanEn": "Human Dignity Across 7 Regions",
  "genAr": "حياة كريمة وآمنة ومنتجة لكل أسرة.",
  "genEn": "A dignified, safe, productive life for every family.",
  "schAr": "الغاية الأخلاقية العليا للدولة الفاضلة.",
  "schEn": "Highest teleological end of the Virtuous State."
 },
 {
  "id": "pleonexia",
  "cat": "econ",
  "greek": "Pleonexia (Republic 559c)",
  "niloticAr": "البطر والجور على الفقراء",
  "niloticEn": "Greed & Dispossession",
  "arabAr": "الفساد واستغلال المنصب (ابن خلدون)",
  "arabEn": "Office Profiteering (Ibn Khaldun)",
  "sudanAr": "نهب الموارد والاقتصاد الريعي المليشياوي",
  "sudanEn": "Resource Looting & Militia Rentierism",
  "genAr": "تغوّل القادة على المال العام وخلطه بالخاص.",
  "genEn": "Rulers grabbing beyond their due from public wealth.",
  "schAr": "المحرك السيكولوجي لانهيار الدساتير (559c–562a).",
  "schEn": "Psychological engine of regime decay (559c–562a)."
 },
 {
  "id": "sophrosyne",
  "cat": "const",
  "greek": "Sophrosyne (Republic 389d)",
  "niloticAr": "الاعتدال والضبط في مجالس الجودية",
  "niloticEn": "Restraint in Judiya Mediation",
  "arabAr": "العفاف والتوازن (الفارابي)",
  "arabEn": "Temperance & Equilibrium",
  "sudanAr": "ميثاق الشرف السياسي وقيد الإثراء",
  "sudanEn": "Political Honor Charter",
  "genAr": "كبح الشهوات وخدمة الناس دون احتكار.",
  "genEn": "Restraining appetite to serve the public.",
  "schAr": "فضيلة الحراس المنضبطة (389d).",
  "schEn": "The guardians' restraining virtue (389d)."
 },
 {
  "id": "techne",
  "cat": "econ",
  "greek": "Techne (NE 1140a)",
  "niloticAr": "الحِرَف النيلية وحدادة مروي",
  "niloticEn": "Nilotic Crafts & Meroitic Ironwork",
  "arabAr": "الصناعة والمهارة (البيروني)",
  "arabEn": "Craft & Mastery (Al-Biruni)",
  "sudanAr": "الكفاءة المهنية والخدمة المدنية بالاختبار",
  "sudanEn": "Exam-Based Merit Civil Service",
  "genAr": "المهارة الدقيقة التي تُنجز العمل بجودة لا بالواسطة.",
  "genEn": "Technical know-how replacing patronage.",
  "schAr": "Techne مع Phronesis و Nomos.",
  "schEn": "Techne fused with Phronesis and Nomos."
 },
 {
  "id": "dynamis",
  "cat": "const",
  "greek": "Dynamis → Energeia (Meta. Θ)",
  "niloticAr": "من إمكان الفيضان إلى فعل الزراعة",
  "niloticEn": "Flood Potential to Cultivated Act",
  "arabAr": "القوة والفعل (الفارابي)",
  "arabEn": "Potency & Act (Al-Farabi)",
  "sudanAr": "التدرج المؤسسي وبوابات التحقق",
  "sudanEn": "Phased Institution-Building Gates",
  "genAr": "تحويل إمكاناتنا بالعمل المنظم إلى واقع ملموس.",
  "genEn": "Turning potential into reality via organised work.",
  "schAr": "إنزال المثال الأفلاطوني عبر التدرج الأرسطي.",
  "schEn": "Grounding Platonic form via Aristotelian gradualism."
 },
 {
  "id": "eikasia",
  "cat": "civic",
  "greek": "Eikasia → Episteme (514a)",
  "niloticAr": "من ظلال الكهف إلى نور المعرفة",
  "niloticEn": "From Cave Shadows to Light",
  "arabAr": "التدرج من الظن إلى اليقين",
  "arabEn": "Ascent from Opinion to Certainty",
  "sudanAr": "المناهج المحدّثة والتحقق من المعلومات",
  "sudanEn": "Reformed Curricula & Fact Literacy",
  "genAr": "الترقي من الوهم والظن إلى العقل والبرهان.",
  "genEn": "Ascending from illusion to reasoned proof.",
  "schAr": "السلم الأفلاطوني (514a–521b) للمواطن الدستوري.",
  "schEn": "Plato's epistemic ladder (514a–521b)."
 },
 {
  "id": "praxis",
  "cat": "econ",
  "greek": "Praxis (Politics 1253b)",
  "niloticAr": "العمل المشترك في موسم الزراعة",
  "niloticEn": "Joint Planting Labour",
  "arabAr": "العمل الصالح والعمارة (الفارابي)",
  "arabEn": "Right Action & Cultivation",
  "sudanAr": "حلقات الإنتاج ومثلثات التآزر",
  "sudanEn": "Production Circles & Synergy Triangles",
  "genAr": "المشاركة المنتجة التي تحوّل المواطن لشريك.",
  "genEn": "Productive participation turning citizens into builders.",
  "schAr": "المواطنة تُمارَس بالإنتاج لا بالشعارات.",
  "schEn": "Citizenship practised through daily production."
 }
];
export const ART_LEX = {
 "art1": [
  "nomos",
  "dikaiosyne",
  "isfet"
 ],
 "art2": [
  "politeia",
  "dynamis"
 ],
 "art3": [
  "logos",
  "paideia"
 ],
 "art4": [
  "nomos",
  "episteme"
 ],
 "art5": [
  "eikasia",
  "eudaimonia"
 ],
 "art6": [
  "paideia",
  "eikasia",
  "episteme"
 ]
};
export const LEX_ART = {
 "nomos": [
  "art1",
  "art4"
 ],
 "dikaiosyne": [
  "art1"
 ],
 "politeia": [
  "art2"
 ],
 "paideia": [
  "art6"
 ],
 "phronesis": [
  "art6"
 ],
 "mesoi": [
  "art2"
 ],
 "episteme": [
  "art4",
  "art6"
 ],
 "isfet": [
  "art1"
 ],
 "logos": [
  "art3"
 ],
 "eudaimonia": [
  "art5"
 ],
 "pleonexia": [
  "art1"
 ],
 "sophrosyne": [
  "art1",
  "art4"
 ],
 "techne": [
  "art3"
 ],
 "dynamis": [
  "art2"
 ],
 "eikasia": [
  "art5",
  "art6"
 ],
 "praxis": [
  "art2"
 ]
};
export const SCENARIOS = [
 {
  "id": "vote",
  "ar": "1. صندوق الاقتراع",
  "en": "1. Voting Booth",
  "provenAr": [
   "مواطن سوداني مسجل (≥ 18)",
   "مؤهل للدائرة الإقليمية",
   "مانع تكرار التصويت"
  ],
  "provenEn": [
   "Valid Citizen (>= 18)",
   "Regional Constituency Eligible",
   "No Duplicate Vote"
  ],
  "hiddenAr": [
   "القبيلة والإثنية (محجوب)",
   "الدين (محجوب)",
   "الانتماء الحزبي (محجوب)"
  ],
  "hiddenEn": [
   "Tribe & Ethnicity (REDACTED)",
   "Religion (REDACTED)",
   "Party Affiliation (REDACTED)"
  ]
 },
 {
  "id": "bank",
  "ar": "2. تمويل زراعي",
  "en": "2. Agro-Credit",
  "provenAr": [
   "هوية سيادية OID 61026",
   "عضو تعاونية إنتاجية",
   "سجل ائتماني نظيف"
  ],
  "provenEn": [
   "Active OID 61026",
   "Verified Agro Co-op Member",
   "Clean Credit Standing"
  ],
  "hiddenAr": [
   "القبيلة (محجوب)",
   "السجل الطبي (محجوب)",
   "تاريخ التصويت (محجوب)"
  ],
  "hiddenEn": [
   "Tribe (REDACTED)",
   "Medical History (REDACTED)",
   "Voting History (REDACTED)"
  ]
 },
 {
  "id": "hospital",
  "ar": "3. رعاية صحية",
  "en": "3. Hospital Care",
  "provenAr": [
   "تأمين صحي وطني سارٍ",
   "فصيلة الدم والحساسية",
   "هوية طبية عابرة للأقاليم"
  ],
  "provenEn": [
   "Valid National Health Cover",
   "Blood/Allergy Flag",
   "Portable Regional Medical ID"
  ],
  "hiddenAr": [
   "القبيلة (محجوب)",
   "الحساب البنكي (محجوب)",
   "الأراضي (محجوب)"
  ],
  "hiddenEn": [
   "Tribe (REDACTED)",
   "Bank Balances (REDACTED)",
   "Land Holdings (REDACTED)"
  ]
 },
 {
  "id": "land",
  "ar": "4. السجل العقاري",
  "en": "4. Land Registry",
  "provenAr": [
   "مالك مسجل بالإحداثيات GIS",
   "خلو النزاع (تزكية الحكماء)",
   "حماية ضد المصادرة"
  ],
  "provenEn": [
   "Registered GIS Plot Holder",
   "Dispute-Free (Elders)",
   "Anti-Grabbing Protection"
  ],
  "hiddenAr": [
   "القبيلة (محجوب)",
   "الدين (محجوب)",
   "الرصيد البنكي (محجوب)"
  ],
  "hiddenEn": [
   "Tribe (REDACTED)",
   "Religion (REDACTED)",
   "Bank Balance (REDACTED)"
  ]
 },
 {
  "id": "tender",
  "ar": "5. مناقصة عامة",
  "en": "5. Public Tender",
  "provenAr": [
   "تسجيل مهني سارٍ",
   "خلو من تضارب المصالح",
   "شرط علنية العقود"
  ],
  "provenEn": [
   "Active Registration",
   "Zero Conflict of Interest",
   "Open-Contract Clause"
  ],
  "hiddenAr": [
   "القبيلة (محجوب)",
   "الانتماء الحزبي (محجوب)",
   "الموقع الدقيق (محجوب)"
  ],
  "hiddenEn": [
   "Tribe (REDACTED)",
   "Party (REDACTED)",
   "Exact Geolocation (REDACTED)"
  ]
 },
 {
  "id": "diaspora",
  "ar": "6. استثمار المغتربين",
  "en": "6. Diaspora Capital",
  "provenAr": [
   "هوية مغترب موثقة",
   "مسار عبر الخزانة الموحدة",
   "غرض إنتاجي موثق"
  ],
  "provenEn": [
   "Consulate-Verified ID",
   "STA-Compliant Channel",
   "Productive Purpose"
  ],
  "hiddenAr": [
   "القبيلة (محجوب)",
   "الدين (محجوب)",
   "أصول العائلة (محجوب)"
  ],
  "hiddenEn": [
   "Tribe (REDACTED)",
   "Religion (REDACTED)",
   "Family Assets (REDACTED)"
  ]
 }
];
export const TIMELINE = [
 {
  "id": "kerma",
  "era": "2500 BCE",
  "arName": "مملكة كرمة",
  "enName": "Kerma Kingdom",
  "arText": "أول كيان حضاري منظم في السودان القديم؛ أسس نظم الري والعمارة والعدالة الاجتماعية على ضفاف النيل.",
  "enText": "Sudan's earliest organized Nilotic civilization pioneering irrigation and monumental architecture."
 },
 {
  "id": "napata",
  "era": "750 BCE",
  "arName": "نبتة (الأسرة 25)",
  "enName": "Napata (25th Dyn.)",
  "arText": "حكم ملوك كوش وادي النيل تحت قانون «الماعت» (العدل والتوازن الكوني).",
  "enText": "Kushite rulers unified the Nile Valley under Ma'at (cosmic justice and balance)."
 },
 {
  "id": "meroe",
  "era": "300 BCE",
  "arName": "مروي والخط المروي",
  "enName": "Meroe Script & Iron",
  "arText": "ابتكار الكتابة المروية وصناعة الحديد وقيادة الكنداكات بالتزامن مع تدفق الحكمة نحو المتوسط.",
  "enText": "Pioneered Meroitic script, iron smelting, and governance by Kandakes."
 },
 {
  "id": "nubia",
  "era": "550 CE",
  "arName": "النوبة المسيحية",
  "enName": "Christian Nubia",
  "arText": "ممالك نوباتيا والمقرة وعلوة ومعاهدة البقط كأطول معاهدة سلمية في التاريخ.",
  "enText": "Nobatia, Makuria, and Alodia with flourishing manuscripts and the Baqt peace treaty."
 },
 {
  "id": "sultanates",
  "era": "1504 CE",
  "arName": "الفونج والفور",
  "enName": "Funj & Fur",
  "arText": "تعايش التراث الأفريقي مع العقلانية العربية–الإسلامية وتنظيم الحواكير والعدالة المجتمعية.",
  "enText": "Synthesis of African pluralism, Arab-Islamic scholarship, and Hawakeer land governance."
 },
 {
  "id": "gordon",
  "era": "1902–1930",
  "arName": "كلية غردون",
  "enName": "Gordon College",
  "arText": "احتضنت الخرطوم تنقيح أقدم ترجمة عربية لجمهورية أفلاطون (توفيق وحنا خباز).",
  "enText": "Khartoum hosted the revision of the earliest Arabic translation of Plato's Republic."
 },
 {
  "id": "rebirth",
  "era": "2026+",
  "arName": "جمهورية المقرن",
  "enName": "Rebirth 2026+",
  "arText": "إعادة تأسيس السودان عبر التوليف الأفلاطوني–الأرسطي والأرشيف اللامركزي و OID 61026.",
  "enText": "Rebirth uniting Platonic–Aristotelian synthesis, decentralized archives, and OID 61026."
 }
];
export const HUBS = [
 {
  "arName": "مركز دنقلا وكريمة",
  "enName": "Dongola & Karima Hub",
  "arFocus": "الأرشيف الكوشي والنوبي والمخطوطات المروية",
  "enFocus": "Kushite, Meroitic & Nubian Manuscripts",
  "fund": "1.25%",
  "fellows": "42"
 },
 {
  "arName": "مركز الفاشر ونيالا",
  "enName": "El Fasher & Nyala Hub",
  "arFocus": "وثائق سلطنة الفور والحواكير والتراث الغربي",
  "enFocus": "Fur Sultanate Records & Hawakeer",
  "fund": "1.35%",
  "fellows": "38"
 },
 {
  "arName": "مركز كسلا وبورتسودان",
  "enName": "Kassala & Port Sudan Hub",
  "arFocus": "أرشيف البحر الأحمر واللغات البجاوية",
  "enFocus": "Red Sea Maritime & Beja Heritage",
  "fund": "1.20%",
  "fellows": "34"
 },
 {
  "arName": "مركز سنار والدمازين",
  "enName": "Sennar & Damazin Hub",
  "arFocus": "مخطوطات السلطنة الزرقاء (الفونج)",
  "enFocus": "Funj Sultanate Chronicles",
  "fund": "1.20%",
  "fellows": "36"
 }
];
export const NUS_CORRIDORS = [
 {
  "cls": "sdn",
  "nameAr": "سلة الغذاء النيلية",
  "nameEn": "Nile Breadbasket Corridor",
  "roleAr": "القلب الزراعي والغذائي",
  "roleEn": "Agro-Industrial Core",
  "descAr": "٢٠٠ مليون فدان صالح للزراعة في حوض النيل الأزرق والأبيض وعطبرة: مشروع الجزيرة (٢.٢M+ فدان)، كنانة، حلفا الجديدة، عسلاية، سنار — لاكتفاء السكر والقمح والزيوت وتوسيع ٥٠٠ تعاونية «مثلث التآزر».",
  "descEn": "200M arable feddans across the Blue Nile, White Nile & Atbara basins: Gezira (2.2M+ feddans), Kenana, New Halfa, Assalaya, and Sinnar — achieving Sugar, Wheat & Oils self-sufficiency via 500 Synergy-Triangle co-ops.",
  "chipsAr": [
   "٢٠٠M فدان زراعي",
   "الجزيرة ٢.٢M+",
   "كنانة · حلفا · عسلاية",
   "سنار والحواكير GIS"
  ],
  "chipsEn": [
   "200M Arable Feddans",
   "Gezira 2.2M+",
   "Kenana · New Halfa",
   "Assalaya · Sinnar"
  ],
  "footLAr": "الممر الإنتاجي",
  "footLEn": "Production Anchor",
  "footRAr": "السكر · القمح · الزيوت",
  "footREn": "Sugar · Wheat · Oils"
 },
 {
  "cls": "eth",
  "nameAr": "الطاقة النظيفة والسيادة المعدنية",
  "nameEn": "Clean Energy & Mineral Sovereignty",
  "roleAr": "كهرباء وذهب موثّق",
  "roleEn": "Clean Grid & LBMA Gold",
  "descAr": "توليد كهرومائي نيلي متجدد مع شبكات شمسية ريفية لامركزية تغذي المصانع وسلاسل التبريد، وتكاملها مع مصفاة وبورصة الذهب LBMA بدمغة RFID-QR وحساب الخزانة الموحد (STA).",
  "descEn": "Renewable Nile hydropower and decentralized rural solar microgrids powering agro-processing and cold chains, integrated with an RFID-QR LBMA Gold Exchange inside the Single Treasury Account (STA).",
  "chipsAr": [
   "كهرومائي نيلي",
   "شبكات شمسية ريفية",
   "ذهب LBMA + RFID-QR",
   "حساب الخزانة STA"
  ],
  "chipsEn": [
   "Nile Hydropower",
   "Rural Solar Microgrids",
   "LBMA Gold + RFID-QR",
   "Single Treasury STA"
  ],
  "footLAr": "الممر الطاقي والمعدني",
  "footLEn": "Energy & Gold Anchor",
  "footRAr": "تمويل إنتاجي بلا تهريب",
  "footREn": "Zero-Leakage Revenue"
 },
 {
  "cls": "eri",
  "nameAr": "البوابة البحرية والأقاليم السبعة",
  "nameEn": "Red Sea Maritime & Federal Gateway",
  "roleAr": "٧ أقاليم · ١٨ ولاية",
  "roleEn": "7 Regions · 18 States",
  "descAr": "ربط الأقاليم الفدرالية السبعة والـ ١٨ ولاية عبر سكة حديد ومناطق تصنيع حرة بميناء بورتسودان وثغر سواكن التاريخي، مع تحويلات مالية فدرالية آلية تحقق العدالة التوزيعية.",
  "descEn": "Connecting Sudan's 7 cooperative federal regions and 18 states via rail corridors and value-added export zones to Port Sudan and historic Suakin, backed by formula-driven fiscal equalization.",
  "chipsAr": [
   "ميناء بورتسودان",
   "ثغر سواكن",
   "٧ أقاليم فدرالية",
   "١٨ ولاية منتجة"
  ],
  "chipsEn": [
   "Port Sudan",
   "Historic Suakin",
   "7 Federal Regions",
   "18 States"
  ],
  "footLAr": "الممر البحري والفدرالي",
  "footLEn": "Maritime & Federal Anchor",
  "footRAr": "بوابة البحر الأحمر",
  "footREn": "Red Sea Export Hub"
 }
];
export const NUS_INITIATIVES = [
 {
  "id": "ri-1",
  "num": "1",
  "cat": "agro",
  "tag": "Agro-Biotech · Hydro-Twins",
  "ar": "التقنية الحيوية الزراعية والتوائم الرقمية المائية لحوض النيلين وعطبرة",
  "en": "Agro-Biotech & Blue/White Nile & Atbara Hydrological Digital Twins",
  "descAr": "توائم رقمية فورية لحوض النيل الأزرق والأبيض وعطبرة لإدارة الري التعاوني في الجزيرة ومشاريع السكر، وتطوير بذور قمح وقصب وسمسم مقاومة للجفاف والحرارة.",
  "descEn": "Real-time hydrological digital twins across the Blue Nile, White Nile, and Atbara optimizing Gezira & sugar-belt irrigation alongside heat-tolerant wheat, cane, and sesame cultivars.",
  "pillsAr": [
   "الجزيرة وكنانة وسنار",
   "مؤشر الغلة +٣٥٪"
  ],
  "pillsEn": [
   "Gezira, Kenana & Sinnar",
   "+35% Yield Target"
  ],
  "ms": [
   {
    "ar": "إطلاق التوأم المائي الرقمي للنيل الأزرق والأبيض وعطبرة",
    "en": "Deploy Blue/White Nile & Atbara hydrological twin",
    "done": true
   },
   {
    "ar": "توطين بنوك البذور المحسّنة في الجزيرة والأقاليم السبعة",
    "en": "Establish improved seed banks across Gezira & 7 regions",
    "done": false
   },
   {
    "ar": "ربط ٥٠٠ تعاونية «مثلث تآزر» بالري الذكي",
    "en": "Connect 500 Synergy-Triangle co-ops to smart irrigation",
    "done": false
   }
  ]
 },
 {
  "id": "ri-2",
  "num": "2",
  "cat": "digital",
  "tag": "Sovereign AI · OID 61026 · ZKP/USSD",
  "ar": "الذكاء السيادي وأنظمة الثقة القابلة للتحقق والهوية الرقمية OID 61026",
  "en": "Sovereign AI, Verifiable-Trust Civic/Clinical Systems & OID 61026 ZKP/USSD",
  "descAr": "تطبيق قاعدة «كل ادّعاء بالثقة يمتلك أداة للتحقق منه» في الذكاء الزراعي والصحي، مع شهادة مواطنة اتحادية ببراهين BBS+ ZKP وبوابة ⁦*61026#⁩ لهواتف 2G دون إنترنت.",
  "descEn": "Applies \"every trust claim has a verification instrument\" across civic/clinical AI, paired with W3C VC BBS+ ZKP credentials and offline 2G *61026# USSD access.",
  "pillsAr": [
   "عابر للأقاليم السبعة",
   "حجب القبيلة تشفيرياً"
  ],
  "pillsEn": [
   "7-Region Federated",
   "Zero Tribe Leakage"
  ],
  "ms": [
   {
    "ar": "نشر جذر الثقة الفدرالي OID 1.3.6.1.4.1.61026",
    "en": "Publish federated trust root OID 1.3.6.1.4.1.61026",
    "done": true
   },
   {
    "ar": "تفعيل بوابة الريف والنازحين ⁦*61026#⁩ على شبكات 2G",
    "en": "Activate offline 2G *61026# USSD gateway",
    "done": true
   },
   {
    "ar": "تعميم مدقّق الثقة (ZKP + Clinical/Agro AI) في الأقاليم",
    "en": "Roll out verifiable-trust civic & clinical AI audits",
    "done": false
   }
  ]
 },
 {
  "id": "ri-3",
  "num": "3",
  "cat": "energy",
  "tag": "Clean Energy · LBMA Gold · Smart Ports",
  "ar": "شبكة الطاقة النظيفة وبورصة الذهب LBMA وممر الموانئ بالبحر الأحمر",
  "en": "Nile Hydro & Solar Clean Grid, LBMA Gold & Port Sudan–Suakin Logistics",
  "descAr": "دمج التوليد المائي والشبكات الشمسية الريفية لتغذية مصانع السكر والمطاحن وميناءي بورتسودان وسواكن، مع دمغة RFID-QR للذهب الموثّق تغذّي حساب الخزانة الموحد (STA).",
  "descEn": "Integrating Nile hydropower and rural solar microgrids with agro-industrial mills and Port Sudan/Suakin digital customs, plus RFID-QR LBMA bullion tracking anchored in the Single Treasury Account.",
  "pillsAr": [
   "بورتسودان وسواكن",
   "إزالة اختناق الكهرباء"
  ],
  "pillsEn": [
   "Port Sudan & Suakin",
   "Clean Industrial Grid"
  ],
  "ms": [
   {
    "ar": "تدشين الشبكات الشمسية الريفية ومخطط الطاقة النظيفة للمصانع",
    "en": "Deploy rural solar microgrids & clean industrial power",
    "done": false
   },
   {
    "ar": "تشغيل دمغة RFID-QR في مصفاة الذهب الوطنية LBMA",
    "en": "Deploy RFID-QR assay tags at national LBMA gold exchange",
    "done": true
   },
   {
    "ar": "ربط سكة حديد ومناطق حرة بين الخرطوم وبورتسودان وسواكن",
    "en": "Link rail & free-zone digital customs to Port Sudan & Suakin",
    "done": false
   }
  ]
 },
 {
  "id": "ri-4",
  "num": "4",
  "cat": "agro",
  "tag": "Regional Univ. Cities · IP & Ventures",
  "ar": "المدن الجامعية الإقليمية اللامركزية وحاضنات الملكية الفكرية والشباب",
  "en": "Decentralized Regional University Cities & IP/Youth Venture Studios",
  "descAr": "تحويل الأقاليم السبعة خارج الخرطوم إلى أقطاب بحث وتصنيع (دنقلا، الفاشر، كسلا، سنار، الأبيض، مدني، بورتسودان) تربط الباحثين برأس مال المغتربين وحقوق الملكية الفكرية.",
  "descEn": "Regional university hubs across Sudan's 7 federal regions (Dongola, El Fasher, Kassala, Sennar, El Obeid, Wad Madani, Port Sudan) linking youth researchers, diaspora capital, and IP commercialization directly to local factories and co-ops.",
  "pillsAr": [
   "كسر التركز المفرط",
   "تمويل المغتربين"
  ],
  "pillsEn": [
   "Decentralized R&D",
   "Diaspora Venture Co-ops"
  ],
  "ms": [
   {
    "ar": "تأسيس ٤ مكاتب نقل تقنية وملكية فكرية إقليمية",
    "en": "Launch 4 regional IP & tech-transfer offices",
    "done": false
   },
   {
    "ar": "إطلاق صندوق استثمار المغتربين للشركات الزراعية الناشئة",
    "en": "Open diaspora co-investment window for youth spinouts",
    "done": false
   },
   {
    "ar": "ربط مناهج الجامعات بمثلثات السكر والقمح والزيوت",
    "en": "Bind university capstones to Sugar, Wheat & Oils triangles",
    "done": false
   }
  ]
 },
 {
  "id": "ri-5",
  "num": "5",
  "cat": "digital",
  "tag": "5% Living Archives · 3-Circle Paideia",
  "ar": "الأرشيف الحي (٥٪) ومنهج الدوائر الثلاث للتربية المدنية (Paideia)",
  "en": "Living 5% Regional Archives & Three-Circle Civic Paideia",
  "descAr": "تخصيص ٥٪ من صندوق الإعمار لأربعة أقطاب أرشيفية (دنقلا/كريمة، الفاشر/نيالا، كسلا/بورتسودان، سنار/الدمازين) مع نسخ احتياطي ثلاثي، ومختبر مناعة مدنية ضد الكراهية والاغتراب.",
  "descEn": "Allocating 5% of reconstruction funds to 4 encrypted living archive hubs (Dongola/Karima, El Fasher/Nyala, Kassala/Port Sudan, Sennar/Damazin) paired with Three-Circle Paideia curricula immunizing citizens against hate speech and alienation.",
  "pillsAr": [
   "٥٪ من صندوق الإعمار",
   "تعددية لغوية وثقافية"
  ],
  "pillsEn": [
   "5% Endowment",
   "Pluralistic Heritage"
  ],
  "ms": [
   {
    "ar": "تأمين النسخ الاحتياطي ثلاثي العقد للأقطاب الأربعة",
    "en": "Activate 3-node encrypted backup across 4 archive hubs",
    "done": true
   },
   {
    "ar": "نشر المعجم المدني النيلي في ٤ لغات وطنية",
    "en": "Publish Nile Civic Lexicon across 4 national languages",
    "done": false
   },
   {
    "ar": "إدماج منهج الدوائر الثلاث في ١٠٠٠ مدرسة منتجة",
    "en": "Integrate 3-Circle Paideia in 1,000 Schools That Produce",
    "done": false
   }
  ]
 }
];
