// Venture ideas for cooperatives and diaspora groups. These are PROPOSALS built on the book, not statements from it.
// Anything attributed to the book carries a source triple [unit, English heading anchor, Arabic heading anchor];
// the only numbers allowed are in `figures` and must appear in the cited book unit. Check: node tools/check-ideas.mjs
const S = {
  chains: ['ch14', 'the-three-strategic-value-chains-sugar-wheat-and-oils', 'قاعدة-الإنتاج-الثلاثية-والركائز-السلعية-الثلاث'],
  init1: ['ch14', 'initiative-1-agro-biotech-climate-resilient-germplasm-nilotic-hydro-digital-twins', 'المبادرة-الأولى-التقنية-الحيوية-الزراعية-والتوائم-الرقمية-المائية-agro-biotech-hydro-twins'],
  init3: ['ch14', 'initiative-3-clean-energy-microgrids-lbma-gold-exchange-red-sea-smart-logistics', 'المبادرة-الثالثة-الطاقة-النظيفة-بورصة-الذهب-lbma-ولوجستيات-البحر-الأحمر-الذكية'],
  coops: ['ch8', 'advancing-agricultural-and-industrial-cooperatives-and-local-value-chains', 'تطوير-الجمعيات-التعاونية-الزراعية-والصناعية-وسلاسل-القيمة-المحلية'],
  labC: ['ch8', 'c.-agro-industrial-value-chain-cooperatives-across-four-strategic-sudanese-sectors', 'ج.-هندسة-التعاونيات-الزراعيةالصناعية-وسلاسل-القيمة-المضافة-في-أربعة-قطاعات-سودانية'],
  rural: ['ch8', 'renewing-the-social-contract-and-rural-productive-infrastructure', 'تجديد-العقد-الاجتماعي-وتطوير-البنية-الخدمية-الإنتاجية-في-الأقاليم'],
  fund: ['ch8', 'establishing-the-national-productive-finance-fund-for-small-and-medium-enterprises-smes', 'إنشاء-الصندوق-القومي-للتمويل-الإنتاجي-للمشاريع-الصغيرة-والمتوسطة-smes'],
  school: ['ch11', 'a.-modular-emergency-schooling-for-idps-and-refugees', 'أ.-التعليم-الطارئ-المعياري-للنازحين-واللاجئين-modular-emergency-schooling'],
};

export const IDEA_CHAINS = [
  { id: 'oils', ar: 'الزيوت', en: 'Oils', noteAr: 'السمسم والفول السوداني وعباد الشمس: من البذور الخام إلى زيت بعلامة محلية.', noteEn: 'Sesame, groundnut and sunflower: from raw seed to locally branded oil.' },
  { id: 'wheat', ar: 'القمح', en: 'Wheat', noteAr: 'من الحصاد والتخزين إلى الطحن والخبز قرب الحقل.', noteEn: 'From harvest and storage to milling and baking close to the field.' },
  { id: 'exports', ar: 'الصادرات', en: 'Export goods', noteAr: 'الصمغ العربي والسمسم بدرجات موحدة وتعبئة نظيفة.', noteEn: 'Gum arabic and sesame in uniform grades and clean packing.' },
  { id: 'livestock', ar: 'الثروة الحيوانية', en: 'Livestock and dairy', noteAr: 'التبريد والعلف لزيادة ما يبقى من القيمة في القرى.', noteEn: 'Cooling and feed, so more of the value stays in the village.' },
  { id: 'agri-tech', ar: 'تقنيات الزراعة', en: 'Farm technology', noteAr: 'خدمات حقلية بالمستشعرات والطائرات المسيّرة.', noteEn: 'Field services using sensors and drones.' },
  { id: 'energy', ar: 'الطاقة', en: 'Energy', noteAr: 'تجميع معدات الطاقة الشمسية وتركيبها محليًا.', noteEn: 'Assembling and installing solar equipment locally.' },
  { id: 'build', ar: 'البناء وإعادة الإعمار', en: 'Building and reconstruction', noteAr: 'مواد بناء من تربة محلية لإعادة إعمار المدارس والعيادات والمساكن.', noteEn: 'Building materials from local soil for rebuilding schools, clinics and homes.' },
];

export const RUNGS = {
  manual: ['يدوي', 'Manual'],
  assisted: ['بمساعدة الآلات', 'Machine-assisted'],
  automated: ['آلي', 'Automated'],
  robotic: ['روبوتي', 'Robotic'],
};

export const IDEAS = [
  {
    id: 'oil-press-pods', chain: 'oils', rung: 'automated',
    ar: 'وحدات عصر وتكرير الزيوت بالطاقة الشمسية', en: 'Solar oil-press and refining pods',
    sumAr: 'خط عصر داخل حاوية ينظّف السمسم أو الفول السوداني ويعصره ويرشّحه ويعبّئ زيته قرب المزارع التي تنتجه، وتديره جمعية تعاونية.',
    sumEn: 'A containerised press line that cleans, presses, filters and bottles sesame or groundnut oil next to the farms that grow it, run by a cooperative.',
    fitAr: 'يريد الكتاب أن تمتلك التعاونيات معاصر قروية وتعبّئ الزيت بعلامات إقليمية وتبيع الكسب علفًا للماشية، بدل تصدير البذور الخام واستيراد الزيت المعبّأ، ويذكر الطاقة الشمسية الريفية مصدرًا لتشغيل هذه المعاصر. درجة الأتمتة: آلية؛ فالتغذية والتحكم في المكبس والتعبئة تعمل آليًا حتى لا تتوقف الجودة على عامل ماهر واحد، ولا حاجة إلى روبوت. هذه التفاصيل اقتراحنا وليست من الكتاب.',
    fitEn: 'The book wants cooperatives to co-own village oil presses, bottle oil under regional brands and sell the oil-cake as livestock feed, instead of exporting raw seed and importing bottled oil, and it names rural solar as the power for these presses. Automation level: automated. Feeding, press control and filling run automatically so quality does not depend on one skilled operator; no robot is needed. These details are our proposal, not the book\'s.',
    risks: [
      ['الكهرباء: قد لا تكفي الطاقة الشمسية وحدها لتشغيل المكبس باستمرار، فيلزم مولّد احتياطي أو بطاريات.', 'Power: solar alone may not run a press continuously, so a backup generator or batteries are needed.'],
      ['قطع الغيار والفنيون: المكابس والمرشّحات تحتاج قطع غيار وصيانة محلية.', 'Spares and technicians: presses and filters need spare parts and local maintenance.'],
      ['المادة الخام والأمن: تتفاوت كميات البذور من موسم إلى آخر، وقد يتعذّر نقلها في مناطق النزاع.', 'Supply and security: seed volumes vary by season, and moving seed can be impossible in conflict areas.'],
    ],
    anchors: [
      { src: S.chains, ar: 'يذكر المعاصر القروية التعاونية والتعبئة بعلامات إقليمية وبيع الكسب علفًا، وهدف تكرير محلي بنسبة ٧٥٪.', en: 'Names cooperative village oil presses, regional-brand bottling, oil-cake sold as livestock feed, and a 75% local refining target.' },
      { src: S.init3, ar: 'يذكر الشبكات الشمسية الريفية الصغيرة لتشغيل المعاصر القروية ومخازن التبريد ومطاحن الحبوب.', en: 'Names rural solar microgrids to power village oil presses, cold chains and grain mills.' },
      { src: S.labC, ar: 'يصف التقشير الميكانيكي والفرز ومكابس الزيت داخل مناطق الإنتاج لسلسلة السمسم والفول السوداني.', en: 'Describes mechanised hulling, sorting and oil-expeller presses inside production zones for the sesame and groundnut chain.' },
    ],
    figures: [{ n: '75%', ar: 'هدف التكرير المحلي ٧٥٪', en: '75% local refining target', src: S.chains }],
  },
  {
    id: 'flour-mill-bakery', chain: 'wheat', rung: 'automated',
    ar: 'مطحنة دقيق نمطية مع خط مخابز آلي', en: 'Modular flour mill with an automated bakery line',
    sumAr: 'مطحنة صغيرة وخط مخبز يحوّلان القمح المحصود والمخزّن محليًا إلى دقيق وخبز للبلدات المجاورة.',
    sumEn: 'A small mill and bakery line that turns locally harvested and stored wheat into flour and bread for the surrounding towns.',
    fitAr: 'يصف الكتاب سلسلة محلية مغلقة: حصاد ثم تجفيف ثم تخزين في صوامع ثم طحن مجتمعي، بهدف سدّ ٨٥٪ من فجوة القمح، ويذكر الطاقة الشمسية الريفية لتشغيل مطاحن الحبوب. درجة الأتمتة: آلية؛ فالمطحنة آلة أصلًا، أما خط المخبز الآلي (العجن والتخمير والخَبز والتعبئة) فيزيد الثبات والنظافة ويوفّر العمل، ولا يبرّر الحجم الصغير مناولة روبوتية كاملة. هذه التفاصيل اقتراحنا.',
    fitEn: 'The book describes a closed local chain, harvest, drying, silo storage and community milling, aiming to close 85% of the wheat gap, and names rural solar as power for grain mills. Automation level: automated. A mill is already a machine; the automated bakery line (mixing, proofing, baking, packing) improves consistency and hygiene and saves labour. Fully robotic handling does not pay at this size. These details are our proposal.',
    risks: [
      ['جودة القمح والتخزين: سوء التجفيف أو التخزين يفسد القمح قبل أن يصل إلى المطحنة.', 'Grain quality and storage: poor drying or storage spoils wheat before it reaches the mill.'],
      ['الكهرباء والوقود: خط المخبز يحتاج طاقة مستقرة، وانقطاعها يوقف الإنتاج.', 'Power and fuel: a bakery line needs steady power, and outages stop production.'],
      ['المنافسة: قد يقلّ سعر الدقيق المستورد عن المحلي في بعض المواسم.', 'Competition: imported flour can undercut local flour in some seasons.'],
    ],
    anchors: [
      { src: S.chains, ar: 'يصف سلسلة القمح المحلية المغلقة (حصاد، تجفيف، صوامع، طحن مجتمعي) وهدف سدّ ٨٥٪ من الفجوة.', en: 'Describes the closed local wheat chain (harvest, drying, silos, community milling) and an 85% gap-closure target.' },
      { src: S.init3, ar: 'يذكر الشبكات الشمسية الريفية الصغيرة لتشغيل مطاحن الحبوب.', en: 'Names rural solar microgrids to power grain mills.' },
    ],
    figures: [{ n: '85%', ar: 'هدف سدّ ٨٥٪ من فجوة القمح', en: '85% wheat gap-closure target', src: S.chains }],
  },
  {
    id: 'gum-sesame-packing', chain: 'exports', rung: 'robotic',
    ar: 'خلية روبوتية لفرز وتعبئة الصمغ العربي والسمسم للتصدير', en: 'Robotic grading and packing cell for gum arabic and sesame exports',
    sumAr: 'خلية صغيرة تفرز فيها الفرّازات الضوئية الصمغ العربي والسمسم حسب الدرجة، وتملأ ذراع روبوتية الأكياس وتغلقها وترصّها على المنصات للتصدير، وتملكها جمعية منتجين.',
    sumEn: 'A compact cell where optical sorters grade gum arabic and sesame and a robot arm fills, seals and palletises export bags, owned by a producers\' cooperative.',
    fitAr: 'يريد الكتاب أن تمتلك تعاونيات حزام الصمغ ومناطق السمسم مرافق التنظيف والفرز والمعالجة الأولية كي تبقى القيمة في المجتمعات، ويتوقع أن يرتفع سعر وحدة تصدير الصمغ العربي بين ٦٠٪ و١٢٠٪ بذلك. درجة الأتمتة: روبوتية، وهي الموضع الوحيد الذي نقترح فيه روبوتات حقيقية، لأن مشتري التصدير يدفع مقابل درجة موحدة وتعبئة نظيفة، والعمل متكرر، والخلية صغيرة وقليلة الاستهلاك للطاقة. لا تنجح إلا بفني مدرَّب وخطة لقطع الغيار. هذه التفاصيل اقتراحنا.',
    fitEn: 'The book wants cooperatives in the gum belt and sesame zones to own cleaning, grading, sorting and primary processing so value stays in the community, and it expects export unit prices for gum arabic to rise by 60% to 120% from doing so. Automation level: robotic. This is the one place we propose real robots: export buyers pay for uniform grade and clean packing, the work is repetitive, and the cell is small and light on power. It only works with a trained technician and a spares plan. These details are our proposal.',
    risks: [
      ['الفنيون وقطع الغيار: الذراع الروبوتية والفرّازات تحتاج فنيًا مدرَّبًا وقطع غيار مستوردة.', 'Technicians and spares: the robot arm and sorters need a trained technician and imported spare parts.'],
      ['الغبار والحرارة: غبار الصمغ والسمسم والحرارة قد يتلفان المستشعرات والكاميرات.', 'Dust and heat: gum and sesame dust and high temperatures can damage sensors and cameras.'],
      ['ثقة المشتري: التصدير يتطلب مواصفات وفحصًا يقبلهما المشتري، ولا تكفي الآلة وحدها.', 'Buyer trust: export needs grading standards and checks the buyer accepts; the machine alone is not enough.'],
    ],
    anchors: [
      { src: S.labC, ar: 'يصف تعاونيات الصمغ العربي بمرافق تنظيف وفرز وتكسير وتجفيف بالرذاذ، ورفعًا متوقعًا لسعر وحدة التصدير بين ٦٠٪ و١٢٠٪، وتقشيرًا وفرزًا ميكانيكيًا للسمسم.', en: 'Describes gum arabic cooperatives with cleaning, grading, kibbling and spray-drying plants, an expected 60% to 120% rise in export unit price, and mechanised hulling and sorting for sesame.' },
      { src: S.coops, ar: 'يدعو التعاونيات إلى امتلاك مرافق الفرز والتخزين البارد والمعالجة الأولية والوصول المباشر إلى أسواق التصدير.', en: 'Calls for cooperatives to own grading, cold storage and primary processing and to reach export markets directly.' },
    ],
    figures: [{ n: '60% to 120%', ar: 'ارتفاع متوقع في سعر وحدة تصدير الصمغ بين ٦٠٪ و١٢٠٪', en: 'expected 60% to 120% rise in gum arabic export unit price', src: S.labC }],
  },
  {
    id: 'solar-cold-chain', chain: 'livestock', rung: 'assisted',
    ar: 'مراكز تبريد بالطاقة الشمسية للألبان ومنتجات الماشية', en: 'Solar cold-chain hubs for dairy and livestock products',
    sumAr: 'غرفة تبريد معزولة ومبرّد مشترك تعملان بشبكة شمسية صغيرة مع تسجيل للحرارة، لخدمة المزارعين والرعاة حول بلدة سوق.',
    sumEn: 'A shared insulated cold room and chiller on a small solar grid, with temperature logging, serving farmers and herders around a market town.',
    fitAr: 'يذكر الكتاب سلاسل التبريد بين استخدامات الشبكات الشمسية الريفية التعاونية، ويقول إن التعاونيات ينبغي أن تمتلك التخزين البارد والمعالجة الأولية في الألبان والماشية، ويقترح مسالخ مبرّدة في سلسلة الثروة الحيوانية. درجة الأتمتة: بمساعدة الآلات؛ يكفي التحكم الآلي في الحرارة وتسجيلها، وأي أتمتة أكثر تزيد التكلفة دون أن تحمي المنتج أكثر. هذه التفاصيل اقتراحنا.',
    fitEn: 'The book names cold chains among the uses of cooperative rural solar microgrids, says cooperatives should own cold storage and primary processing in dairy and livestock, and proposes chilled abattoirs in the livestock chain. Automation level: machine-assisted. Automatic temperature control and logging are enough; more automation would add cost without protecting the product more. These details are our proposal.',
    risks: [
      ['انقطاع التبريد: تعطّل البطاريات أو التخزين الثلجي يفسد المنتج خلال ساعات.', 'Cooling failure: a battery or ice-storage fault can spoil product within hours.'],
      ['من يتحمل الخسارة: يجب الاتفاق مسبقًا على من يدفع عند تلف المنتج المخزّن.', 'Who bears the loss: it must be agreed in advance who pays when stored product spoils.'],
      ['الطرق والمسافات: المنتج الذي يصل متأخرًا إلى المركز يفقد جودته قبل أن يُبرَّد.', 'Roads and distance: product that reaches the hub late loses quality before it is cooled.'],
    ],
    anchors: [
      { src: S.init3, ar: 'يذكر الشبكات الشمسية الريفية الصغيرة لتشغيل المعاصر القروية ومخازن التبريد ومطاحن الحبوب.', en: 'Names rural solar microgrids to power village oil presses, cold chains and grain mills.' },
      { src: S.coops, ar: 'يدعو التعاونيات (ومنها الماشية والألبان) إلى امتلاك التخزين البارد والمعالجة الأولية.', en: 'Calls for cooperatives, including livestock and dairy, to own cold storage and primary processing.' },
      { src: S.labC, ar: 'يقترح في سلسلة الثروة الحيوانية مزارع تسمين تعاونية ومسالخ مبرّدة معتمدة دوليًا.', en: 'Proposes cooperative feedlots and internationally certified chilled abattoirs in the livestock chain.' },
    ],
    figures: [],
  },
  {
    id: 'feed-pellets', chain: 'livestock', rung: 'automated',
    ar: 'مصنع علف مُحبَّب من مخلفات القصب والزيوت', en: 'Feed-pellet plant from cane and oil by-products',
    sumAr: 'خط تحبيب يمزج مصاصة القصب وكسب الزيوت ومخلفات الحبوب في علف للماشية يُباع لمزارع التسمين وقطعان الألبان.',
    sumEn: 'A pelleting line that blends cane bagasse, oil-cake and grain by-products into livestock feed for feedlots and dairy herds.',
    fitAr: 'يقول الكتاب إن مصاصة القصب يمكن أن تتحول إلى علف للماشية وطاقة حيوية، وإن كسب الزيوت من المعاصر القروية يُباع علفًا، ويقترح مزارع تسمين تعاونية. درجة الأتمتة: آلية؛ فالوزن والخلط والتحبيب آلية لتبقى الوصفة ثابتة، والجرعات هي ما يحدد جودة العلف. هذه التفاصيل اقتراحنا.',
    fitEn: 'The book says cane bagasse can become livestock feed and bio-energy, that oil-cake from village presses is sold as livestock feed, and it proposes cooperative feedlots. Automation level: automated. Weighing, mixing and pelleting are automated to keep the recipe constant, because dosing decides feed quality. These details are our proposal.',
    risks: [
      ['جودة العلف وصحة الحيوان: يلزم اختبار الوصفات قبل البيع على نطاق واسع.', 'Feed quality and animal health: recipes need testing before large-scale sales.'],
      ['الاعتماد على مصانع أخرى: يتوقف توفر المخلفات على عمل مصانع السكر والمعاصر.', 'Dependence on other plants: by-product supply depends on sugar mills and presses running.'],
      ['التخزين والرطوبة: العفن يفسد العلف في المواسم الرطبة.', 'Storage and moisture: mould can spoil feed in wet seasons.'],
    ],
    anchors: [
      { src: S.chains, ar: 'يذكر تحويل مصاصة القصب إلى علف للماشية وطاقة حيوية، وبيع كسب الزيوت علفًا.', en: 'Names turning bagasse into livestock feed and bio-energy, and selling oil-cake as livestock feed.' },
      { src: S.labC, ar: 'يقترح مزارع تسمين تعاونية في سلسلة الثروة الحيوانية.', en: 'Proposes cooperative feedlots in the livestock chain.' },
    ],
    figures: [],
  },
  {
    id: 'drone-crop-services', chain: 'agri-tech', rung: 'robotic',
    ar: 'تعاونية خدمات زراعية بالطائرات المسيّرة وأجهزة الاستشعار', en: 'Drone and sensor crop-services cooperative',
    sumAr: 'تعاونية لديها عدد قليل من الطائرات المسيّرة للمسح والرش، وأجهزة لقياس رطوبة التربة، وطاقم مدرَّب، تبيع للمزارع القريبة خدمات رسم الحقول والرش والإرشاد في الري بالفدان.',
    sumEn: 'A cooperative with a few survey and spraying drones, soil-moisture sensors and a trained crew, selling field mapping, spraying and irrigation advice to nearby farms by the feddan.',
    fitAr: 'تجمع المبادرة الأولى في الكتاب بين الاستشعار بالأقمار الصناعية وعقد قياس رطوبة التربة والقياس عن بعد للخزانات، لتصل إلى المزارعين إرشادات للزراعة والري لأربعة عشر يومًا عبر الرمز *61026#. لا يذكر الكتاب الطائرات المسيّرة؛ هي اقتراحنا لسدّ المستوى الحقلي المحلي الذي لا تغطيه الأقمار. درجة الأتمتة: روبوتية، لأن الطائرات تطير آليًا على مسارات مخططة. هذا عمل خدمي لا مصنع: الآلات تذهب إلى المزرعة.',
    fitEn: 'The book\'s first research initiative combines satellite sensing, soil-moisture sensor nodes and reservoir telemetry into 14-day planting and irrigation advisories delivered by *61026#. It does not mention drones; drones are our proposal to supply the local, field-level layer that satellites do not cover. Automation level: robotic, since drones fly planned routes on their own. This is a service business, not a factory: the machines go to the farm.',
    risks: [
      ['التراخيص والأمن: قد يتطلب الطيران موافقات، ويُقيَّد في مناطق النزاع.', 'Permission and security: flying drones may need approval and is restricted in conflict areas.'],
      ['الشحن والصيانة: البطاريات وقطع الغيار والمواقع النائية تُصعّب التشغيل المنتظم.', 'Charging and maintenance: batteries, spares and remote sites make regular operation hard.'],
      ['قدرة المزارعين على الدفع: يجب أن يكون الدفع بالفدان ميسورًا وبعد الحصاد إن لزم.', 'Farmers\' ability to pay: per-feddan pricing must be affordable, with payment after harvest where needed.'],
    ],
    anchors: [
      { src: S.init1, ar: 'يصف استشعارًا بالأقمار الصناعية وعقد رطوبة تربة وقياسًا عن بعد للخزانات تنتج إرشادات لأربعة عشر يومًا عبر *61026#، ولا يذكر الطائرات المسيّرة.', en: 'Describes satellite remote sensing, soil-moisture sensor nodes and reservoir telemetry giving 14-day advisories over *61026#; it does not mention drones.' },
    ],
    figures: [],
  },
  {
    id: 'solar-kit-assembly', chain: 'energy', rung: 'assisted',
    ar: 'خط تجميع مجموعات المضخات والشبكات الشمسية الصغيرة', en: 'Assembly line for solar pump and mini-grid kits',
    sumAr: 'ورشة تجمّع مجموعات قياسية (ألواح ووحدة تحكم ومضخة أو عاكس وتمديدات) من قطع مستوردة، وتختبر كل مجموعة وتركّبها بطواقم محلية.',
    sumEn: 'A workshop that assembles standard kits (panels, controller, pump or inverter, wiring) from imported parts, tests each one and installs them with local crews.',
    fitAr: 'يقترح الكتاب شبكات شمسية صغيرة لامركزية تغذّي المزارع والورش بوصفها استثمارًا عامًا مباشرًا، ويذكر الطاقة الشمسية بين المشاريع الصغيرة التي يخدمها صندوق التمويل الإنتاجي. التجميع والاختبار والتركيب تُبقي العمل الماهر وخدمة ما بعد البيع في السودان. درجة الأتمتة: بمساعدة الآلات؛ قوالب التجميع ومقاعد الاختبار الآلية ترفع الجودة، وقطع الغيار نفسها مستوردة فلا نقترح تصنيع الألواح. هذه التفاصيل اقتراحنا.',
    fitEn: 'The book proposes decentralised solar mini-grids for farms and workshops as direct public investment and lists solar energy among the small businesses its Productive Finance Fund should serve. Assembly, testing and installation keep skilled work and after-sales service in Sudan. Automation level: machine-assisted. Assembly jigs and automatic test benches raise quality; the parts themselves are imported, so we do not propose making panels. These details are our proposal.',
    risks: [
      ['الاستيراد والجمارك: الاعتماد على قطع مستوردة يعرّض الورشة للتأخير وتقلب العملة.', 'Imports and customs: reliance on imported parts exposes the workshop to delays and currency swings.'],
      ['قطع مقلّدة: المكوّنات الرديئة تُتلف المجموعات وتضرّ بسمعة الورشة.', 'Counterfeit parts: poor components damage kits and the workshop\'s reputation.'],
      ['الضمان: عبء خدمة ما بعد البيع كبير في المناطق البعيدة.', 'Warranty: after-sales service is a heavy burden in remote areas.'],
    ],
    anchors: [
      { src: S.rural, ar: 'يدعو إلى توجيه الإنفاق العام نحو شبكات شمسية صغيرة لامركزية تغذّي المزارع والورش ومياه الشرب والطرق الفرعية.', en: 'Calls for public spending on decentralised solar mini-grids powering farms and workshops, clean water and feeder roads.' },
      { src: S.fund, ar: 'يذكر الطاقة الشمسية بين المشاريع الصغيرة والمتوسطة التي يخدمها الصندوق القومي للتمويل الإنتاجي.', en: 'Lists solar energy among the small and medium enterprises served by the National Productive Finance Fund.' },
      { src: S.init3, ar: 'يذكر الشبكات الشمسية الريفية التعاونية لتشغيل المعاصر ومخازن التبريد والمطاحن وتحلية المياه الساحلية.', en: 'Names cooperative rural solar microgrids to power presses, cold chains, mills and coastal desalination.' },
    ],
    figures: [],
  },
  {
    id: 'earth-block-reconstruction', chain: 'build', rung: 'assisted',
    ar: 'إنتاج الطوب الترابي المثبَّت لإعادة الإعمار', en: 'Stabilised-earth block production for reconstruction',
    sumAr: 'مكابس متنقلة تصنع طوبًا ترابيًا مثبَّتًا من تربة محلية قرب مواقع إعادة البناء، لتزويد المدارس والعيادات والمساكن.',
    sumEn: 'Mobile block presses that make stabilised-earth blocks from local soil near rebuild sites, supplying schools, clinics and homes.',
    fitAr: 'يقول الكتاب إن الفصول الدراسية لا تستطيع انتظار إعادة الإعمار الكاملة بالطوب والخرسانة، ويصف فصولًا نمطية سريعة التركيب معزولة حراريًا تعمل بالطاقة الشمسية، ويدعو إلى بنية تحتية إنتاجية ريفية. لا يتناول الكتاب مواد البناء؛ هذه الفكرة إضافتنا لسدّ الحاجة نفسها. درجة الأتمتة: بمساعدة الآلات؛ يكفي مكبس هيدروليكي بقادوس خلط وقوالب، ولا حاجة إلى روبوت.',
    fitEn: 'The book says classrooms cannot wait for full brick-and-mortar reconstruction, describes rapid-assembly, heat-insulated, solar-powered modular classrooms, and calls for rural productive infrastructure. It does not discuss building materials; this idea is our addition for the same need. Automation level: machine-assisted. A hydraulic press with a mixing hopper and moulds is enough; no robot is needed.',
    risks: [
      ['فحص التربة والجودة: الطوب الرديء ينهار مع المطر، ويلزم اختبار التربة والمثبّت.', 'Soil testing and quality: poor blocks fail in rain, so soil and stabiliser must be tested.'],
      ['الطلب: يعتمد على تمويل فعلي لإعادة البناء.', 'Demand: it depends on rebuilding that is actually funded.'],
      ['المثبّت والمعايير: نقل الأسمنت أو الجير وإقرار معايير البناء قد يؤخران العمل.', 'Stabiliser and standards: transporting cement or lime and getting building standards approved can delay work.'],
    ],
    anchors: [
      { src: S.school, ar: 'يصف فصولًا نمطية سريعة التركيب معزولة حراريًا بالطاقة الشمسية ويقول إن الفصول لا تنتظر إعادة الإعمار الكاملة بالطوب، ولا يذكر مواد البناء.', en: 'Describes rapid-assembly, heat-insulated, solar-powered modular classrooms and says classrooms cannot wait for full brick-and-mortar reconstruction; it does not discuss building materials.' },
      { src: S.rural, ar: 'يدعو إلى استثمار مباشر في البنية التحتية الإنتاجية الريفية.', en: 'Calls for direct investment in rural productive infrastructure.' },
    ],
    figures: [],
  },
];
