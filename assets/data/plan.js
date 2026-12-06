// The 90-day plan, shared by the identity studio and the agents.
export const REGIONS = ['Gezira / الجزيرة', 'Darfur / دارفور', 'Kordofan / كردفان', 'Khartoum / الخرطوم', 'Red Sea / البحر الأحمر', 'Northern / الشمالية', 'Blue Nile / النيل الأزرق'];

export const ROLES = { producer: ['منتج / فلاح', 'Producer / Farmer'], youth: ['شاب / خريج', 'Youth / Graduate'], diaspora: ['مغترب / مستثمر', 'Diaspora / Investor'], teacher: ['معلم / قيادة مجتمع', 'Teacher / Community Lead'] };

export const CHAINS = {
  sugar: { ar: 'السكر', en: 'Sugar', a: ['وثّق فدان قصب تحت OID 61026.2.', 'نسّق الري والشتلات وحوّل المخلفات لأعلاف.', 'ورّد المحصول مباشرة لنقطة التجميع ضمن حلقة ٧ جيران.'], e: ['Register 1 feddan of cane under OID 61026.2.', 'Coordinate seedlings & irrigation; convert residue to feed.', 'Deliver directly to the collection point in a 7-neighbour circle.'] },
  wheat: { ar: 'القمح', en: 'Wheat', a: ['سجّل مبكراً في موسم القمح الشتوي للبذرة المحسّنة.', 'وثّق الإحداثيات (GIS) في السجل العقاري الرقمي.', 'خطط للتجفيف والتخزين والطحن المحلي.'], e: ['Pre-register in Winter Wheat Season for improved seed.', 'Log GIS plot coordinates in the digital cadastre.', 'Plan drying, storage, and local milling.'] },
  oils: { ar: 'الزيوت', en: 'Oils', a: ['اختر السمسم أو الفول أو عباد الشمس وسجّل الأرض.', 'اشتروا المعصرة والعبوات جماعياً.', 'عبّئوا بعلامة منطقتكم واستفيدوا من الكُسب أعلافاً.'], e: ['Choose sesame, groundnut, or sunflower and register land.', 'Co-purchase press and packaging collectively.', 'Bottle under your regional brand and sell oil-cake as feed.'] },
};

// A plan can be shared as a link. Regions travel by their English name; anything unknown is ignored.
const regionName = (value) => value.split(' / ')[0];
export const planQuery = (regionValue, product, role) => ({ view: 'studio', mod: 'mod6', region: regionName(regionValue), product, ...(role ? { role } : {}) });
export const fromQuery = (q) => ({
  region: REGIONS.find((r) => regionName(r) === q.region),
  product: Object.hasOwn(CHAINS, q.product ?? '') ? q.product : undefined,
  role: Object.hasOwn(ROLES, q.role ?? '') ? q.role : undefined,
});

export function planFor(regionValue, product, lang) {
  const ar = lang === 'ar';
  const [regionEn, regionAr] = regionValue.split(' / ');
  const chain = CHAINS[product] || CHAINS.wheat;
  const region = ar ? regionAr || regionEn : regionEn;
  const steps = ar
    ? [`الأيام ١–١٠ (فكّر): تسجيل الهوية وإثبات الأهلية عبر ZKP في ${region}.`, 'الأيام ١١–٣٠ (خطّط): تكوين حلقة الإنتاج وحساب التكلفة الجماعية.', 'الأيام ٣١–٦٠ (نفّذ): ' + chain.a[0], 'الأيام ٦١–٨٠ (نفّذ): ' + chain.a[1], 'الأيام ٨١–٩٠ (قِس وكرّر): ' + chain.a[2]]
    : [`Days 1–10 (Think): Register OID 61026 & ZKP proof in ${region}.`, 'Days 11–30 (Plan): Form production circle and co-purchase inputs.', 'Days 31–60 (Execute): ' + chain.e[0], 'Days 61–80 (Execute): ' + chain.e[1], 'Days 81–90 (Measure & repeat): ' + chain.e[2]];
  const title = `${ar ? 'خطة الـ٩٠ يومًا' : 'Your 90-day plan'}: ${ar ? chain.ar : chain.en}${ar ? '، ' : ', '}${region}`;
  return { title, steps };
}
