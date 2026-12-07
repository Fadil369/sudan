// The unified platform layer: service catalogue, start pages, step-by-step journeys, personal workspace and about pages.
import { calcSection, mountCalc } from './calc.js';
import { gateSection, mountGate } from './gate.js';
import { CABINET, GROUPS, MINISTRIES } from '../data/ministries.js';
import { IDEAS, IDEA_CHAINS, RUNGS } from '../data/ideas.js';
import { OS_TASKS } from '../data/platform.js';
import { JOURNEYS, POPULAR, SERVICES, TOPICS, UPDATED } from '../data/services.js';
import { $, $$, clock, esc, lang, onLang, openExport, pick, store, t, toast } from './core.js';
import { taskDone, taskProgress } from './command.js';
import { lastRead } from './library.js';
import { audioResume } from './media.js';
import { milestoneProgress } from './nus.js';
import { myPledges } from './production.js';
import { go, href, navigations, onView, route, setTitle } from './router.js';

const byId = (list, id) => list.find((x) => x.id === id);
const name = (x) => t(x.ar, x.en);

function link(to, label, cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  if (to.act) return `<button type="button"${cls ? c : ' class="link-btn"'} data-act="${to.act}">${esc(label)}</button>`;
  const { view, anchor, mod, item, book, ch } = to;
  const data = Object.entries({ go: view, anchor, 'mod-go': mod, item, book, ch }).filter(([, v]) => v).map(([k, v]) => ` data-${k}="${v}"`).join('');
  return `<a${c} href="${href(view, { mod, item, book, ch, anchor })}"${data}>${esc(label)}</a>`;
}
const startPage = (s) => ({ view: 'services', item: s.id });
const crumbs = (...trail) => `<nav class="crumbs" aria-label="${t('مسار التصفح', 'Breadcrumb')}"><ol>${[[{ view: 'overview' }, t('الرئيسية', 'Home')], ...trail].map(([to, label]) => `<li>${to ? link(to, label) : `<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}</ol></nav>`;
const tile = (to, title, note) => `<li>${link(to, title, 'tile-link')}<p>${esc(note)}</p></li>`;

function pageFoot(id) {
  const said = store.get('vs-feedback', {})[id];
  const issue = `https://github.com/Fadil369/sudan/issues/new?title=${encodeURIComponent('Problem with page: ' + id)}`;
  return `<div class="page-foot"><div class="useful"><b>${t('هل أفادتك هذه الصفحة؟', 'Is this page useful?')}</b>
    <button type="button" class="chip-btn" data-useful="yes" data-page="${id}" aria-pressed="${said === 'yes'}">${t('نعم', 'Yes')}</button>
    <button type="button" class="chip-btn" data-useful="no" data-page="${id}" aria-pressed="${said === 'no'}">${t('لا', 'No')}</button>
    <span class="fine">${t('تُحفظ إجابتك على هذا الجهاز ولا تُرسل.', 'Your answer is saved on this device and not sent.')}</span></div>
    <p><a href="${issue}" target="_blank" rel="noopener">${t('أبلغ عن مشكلة (يفتح GitHub)', 'Report a problem (opens GitHub)')}</a></p>
    <p class="fine">${t('آخر تحديث: ', 'Last updated: ')}${t(...UPDATED)}</p></div>`;
}

/* Services: catalogue and start pages */
function catalogue() {
  const az = SERVICES.toSorted((a, b) => name(a).localeCompare(name(b), lang));
  return `${crumbs([null, t('الخدمات', 'Services')])}
  <header class="page-head"><h1>${t('الخدمات', 'Services')}</h1><p>${t('كل ما تستطيع فعله على المنصة، مرتبًا حسب ما تريد إنجازه.', 'Everything you can do on the platform, arranged by what you want to get done.')}</p>
  <button type="button" class="search-box" data-act="openSearch">${t('ابحث في الخدمات والكتابين والوسائط', 'Search services, both books and the media')}</button></header>
  <section><h2>${t('الأكثر طلبًا', 'Most requested')}</h2><ul class="quick">${POPULAR.map((id) => `<li>${link(startPage(byId(SERVICES, id)), name(byId(SERVICES, id)))}</li>`).join('')}</ul></section>
  ${TOPICS.map((tp) => `<section id="topic-${tp.id}"><h2>${esc(name(tp))}</h2><p class="fine">${esc(pick(tp, 'note'))}</p><ul class="tiles">${SERVICES.filter((s) => s.topic === tp.id).map((s) => tile(startPage(s), name(s), pick(s, 'sum'))).join('')}</ul></section>`).join('')}
  <section id="ministries"><h2>${t('الوزارات المقترحة', 'Proposed ministries')}</h2><p class="fine">${notReal()}</p>${bodyTiles(MINISTRIES.filter((m) => m.group === 'ministry'))}<p>${link({ view: 'ministries' }, t('كل الوزارات والمفوضيات', 'All ministries and commissions'))}</p></section>
  <section id="ideas"><h2>${t('أفكار مشاريع', 'Venture ideas')}</h2><p class="fine">${proposalNote()}</p><ul class="tiles">${IDEAS.slice(0, 3).map(ideaTile).join('')}</ul><p>${link({ view: 'ideas' }, t('كل الأفكار', 'All ideas'))}</p></section>
  <section><h2>${t('خطوة بخطوة', 'Step by step')}</h2><ul class="tiles">${JOURNEYS.map((j) => tile({ view: 'journeys', item: j.id }, name(j), pick(j, 'note'))).join('')}</ul></section>
  <details class="az"><summary>${t('كل الخدمات أبجديًا', 'All services, A to Z')}</summary><ul>${az.map((s) => `<li>${link(startPage(s), name(s))}</li>`).join('')}</ul></details>
  ${pageFoot('services')}`;
}

function service(s) {
  const topic = byId(TOPICS, s.topic);
  const inJourneys = JOURNEYS.filter((j) => j.steps.some((step) => step[2].includes(s.id)));
  return `${crumbs([{ view: 'services' }, t('الخدمات', 'Services')], [{ view: 'services', anchor: 'topic-' + topic.id }, name(topic)], [null, name(s)])}
  <article class="start"><h1>${esc(name(s))}</h1><p class="lead">${esc(pick(s, 'sum'))}</p>
  <h2>${t('قبل أن تبدأ', 'Before you start')}</h2><ul><li>${esc(pick(s, 'need'))}</li><li>${t(`يستغرق نحو ${s.minutes} دقيقة.`, `Takes about ${s.minutes} minutes.`)}</li></ul>
  <p>${link(s.to, t('ابدأ الآن', 'Start now'), 'btn btn-primary')}</p>
  ${inJourneys.length ? `<h2>${t('جزء من', 'Part of')}</h2><ul>${inJourneys.map((j) => `<li>${link({ view: 'journeys', item: j.id }, name(j))}</li>`).join('')}</ul>` : ''}
  <h2>${t('خدمات ذات صلة', 'Related services')}</h2><ul>${SERVICES.filter((x) => x.topic === s.topic && x.id !== s.id).slice(0, 4).map((x) => `<li>${link(startPage(x), name(x))}</li>`).join('')}</ul></article>
  ${pageFoot(s.id)}`;
}

/* Ministries and public bodies, as the book proposes them */
const num = (n) => Number(n).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB');
function bookLink([ch, en, ar]) {
  const h = lang === 'ar' ? ar : en;
  const chapter = ch.match(/^ch(\d+)$/);
  const article = en.match(/^article-(\d+)-/);
  const place = chapter ? t(`الفصل ${num(chapter[1])}`, `Chapter ${chapter[1]}`) : t('الملحق ج', 'Appendix C') + (article ? t(`، المادة ${num(article[1])}`, `, Article ${article[1]}`) : '');
  return `<a class="source" href="${href('library', { book: lang, ch, h })}" data-go="library" data-book="${lang}" data-ch="${ch}" data-h="${h}">${t('في الكتاب: ', 'In the book: ')}${place}</a>`;
}
const bodyPage = (m) => ({ view: 'ministries', item: m.id });
const bodyTiles = (list) => `<ul class="tiles">${list.map((m) => tile(bodyPage(m), name(m), pick(m, 'sum'))).join('')}</ul>`;
const notReal = () => t('تعرض هذه الصفحات ما يقترحه الكتاب. ليست مواقع جهات حكومية ولا تقدم معاملات.', 'These pages show what the book proposes. They are not the websites of any government body and offer no transactions.');

function ministryList(missing) {
  return `${crumbs([{ view: 'services' }, t('الخدمات', 'Services')], [null, t('الوزارات المقترحة', 'Proposed ministries')])}
  <header class="page-head"><h1>${t('الوزارات المقترحة', 'Proposed ministries')}</h1>${missing ? `<p class="notice" role="status" data-page-title="${t('الجهة غير موجودة', 'Body not found')}">${t('لا توجد جهة بهذا العنوان. هذه قائمة الجهات التي يقترحها الكتاب.', 'There is no body at that address. Here are the bodies the book proposes.')}</p>` : ''}<p>${t('من يفعل ماذا في الدولة التي يقترحها الكتاب.', 'Who does what in the state the book proposes.')}</p><p class="fine">${notReal()}</p></header>
  <section><h2>${t('مجلس وزراء الكفاءات', 'The Cabinet of Competence')}</h2><p>${esc(t(CABINET.ar, CABINET.en))}</p><p>${bookLink(CABINET.source)}</p></section>
  ${GROUPS.map((g) => `<section><h2>${esc(name(g))}</h2><p class="fine">${esc(pick(g, 'note'))}</p>${bodyTiles(MINISTRIES.filter((m) => m.group === g.id))}</section>`).join('')}
  <p class="fine">${t('لا يسمّي الكتاب وزارة للصحة أو الزراعة أو الخارجية، لذلك لا تظهر هنا.', 'The book names no ministry of health, agriculture or foreign affairs, so none appears here.')}</p>
  ${pageFoot('ministries')}`;
}

function ministry(m, item) {
  if (!m) return ministryList(Boolean(item));
  const tasks = m.tasks.map((id) => byId(OS_TASKS, id));
  const doneCount = tasks.filter((task) => taskDone(task.id)).length;
  const partners = m.with.map((id) => byId(MINISTRIES, id));
  const namedBy = MINISTRIES.filter((x) => x.with.includes(m.id) && !m.with.includes(x.id));
  const rest = MINISTRIES.filter((x) => x.group === m.group && x.id !== m.id && !m.with.includes(x.id) && !namedBy.includes(x));
  const bodyLinks = (list) => `<ul>${list.map((x) => `<li>${link(bodyPage(x), name(x))}</li>`).join('')}</ul>`;
  return `${crumbs([{ view: 'services' }, t('الخدمات', 'Services')], [{ view: 'ministries' }, t('الوزارات المقترحة', 'Proposed ministries')], [null, name(m)])}
  <article class="start"><h1>${esc(name(m))} <span class="qualifier">${t('(في تصور الكتاب)', '(as the book proposes it)')}</span></h1><p class="lead">${esc(pick(m, 'sum'))}</p><p class="fine">${notReal()}</p>
  <h2>${t('ما يقوله الكتاب', 'What the book says')}</h2><ul class="sourced">${m.points.map(([ar, en, source]) => `<li>${esc(t(ar, en))} ${bookLink(source)}</li>`).join('')}</ul>
  ${m.target ? `<h2>${t('المستهدف الكمي', 'Measurable target')}</h2><p>${esc(t(m.target.ar, m.target.en))} ${bookLink(m.target.source)}</p>` : ''}
  ${tasks.length ? `<h2>${t('مهام ذات صلة في خارطة الأيام الـ٥٠٠', 'Related tasks in the 500-day roadmap')}</h2><p class="fine">${t(`${num(doneCount)} من ${num(tasks.length)} معلَّمة منجزة في خارطتك. تُحفظ على هذا الجهاز فقط.`, `${doneCount} of ${tasks.length} marked done in your roadmap. Kept on this device only.`)}</p><ul class="tasks">${tasks.map((task) => `<li>${link({ view: 'os', anchor: 'task-' + task.id }, t(task.ar, task.en))} <span class="status">${taskDone(task.id) ? t('منجزة', 'Done') : t('غير منجزة', 'Not done')}</span></li>`).join('')}</ul>` : ''}
  <h2>${t('على المنصة', 'On this platform')}</h2><ul>${m.services.map((id) => `<li>${link(startPage(byId(SERVICES, id)), name(byId(SERVICES, id)))}</li>`).join('')}</ul>
  ${partners.length ? `<h2>${t('يعمل مع', 'Works with')}</h2><p class="fine">${t('جهات يسمّيها النص أعلاه شريكةً لها.', 'Bodies the text above names as partners.')}</p>${bodyLinks(partners)}` : ''}
  ${namedBy.length ? `<h2>${t('تذكرها جهات أخرى', 'Named by other bodies')}</h2><p class="fine">${t('جهات يذكر نصها هذه الجهة شريكةً لها.', 'Bodies whose own entry names this one as a partner.')}</p>${bodyLinks(namedBy)}` : ''}
  ${rest.length ? `<h2>${t('جهات أخرى', 'Other bodies')}</h2>${bodyLinks(rest)}` : ''}</article>
  ${pageFoot('ministry-' + m.id)}`;
}

/* Step by step */
const ticks = () => store.get('vs-journeys', {});
function journeyState(j) {
  const done = j.steps.filter((_, i) => ticks()[`${j.id}:${i}`]).length;
  return { done, total: j.steps.length, label: done === 0 ? t('لم تبدأ', 'Not started') : done === j.steps.length ? t('مكتملة', 'Completed') : t(`قيد العمل: ${done} من ${j.steps.length}`, `In progress: ${done} of ${j.steps.length}`) };
}
const journeyList = () => `<ul class="task-list">${JOURNEYS.map((j) => `<li>${link({ view: 'journeys', item: j.id }, name(j))}<span class="status">${journeyState(j).label}</span></li>`).join('')}</ul>`;

function journey(j) {
  if (!j) return `${crumbs([null, t('خطوة بخطوة', 'Step by step')])}<header class="page-head"><h1>${t('خطوة بخطوة', 'Step by step')}</h1><p>${t('اختر هدفك واتبع الخطوات بالترتيب.', 'Choose a goal and follow the steps in order.')}</p></header>${journeyList()}${pageFoot('journeys')}`;
  return `${crumbs([{ view: 'journeys' }, t('خطوة بخطوة', 'Step by step')], [null, name(j)])}
  <article class="start"><h1>${esc(name(j))}: ${t('خطوة بخطوة', 'step by step')}</h1><p class="lead">${esc(pick(j, 'note'))}</p><p class="status">${journeyState(j).label}</p>
  <ol class="steps">${j.steps.map((step, i) => `<li><h2>${esc(t(step[0], step[1]))}</h2><ul>${step[2].map((id, n) => `<li>${n && step[3] === 'or' ? `<span class="or">${t('أو', 'or')}</span> ` : ''}${link(byId(SERVICES, id).to, name(byId(SERVICES, id)))}</li>`).join('')}</ul>
    <label class="tick"><input type="checkbox" data-tick="${j.id}:${i}"${ticks()[`${j.id}:${i}`] ? ' checked' : ''}> ${t('أنجزت هذه الخطوة', 'I have done this step')}</label></li>`).join('')}</ol></article>
  ${pageFoot('journey-' + j.id)}`;
}

/* Workspace: one view of everything saved in this browser, with backup, restore and delete */
const text = (v, max) => typeof v === 'string' && v.length <= max;
const flags = (v) => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');
const reading = (v) => v && /^[a-z0-9-]{1,40}$/.test(v.ch) && text(v.title, 300);
const seconds = (v) => Number.isFinite(v) && v >= 0 && v < 86400;
const oneOf = (...list) => (v) => list.includes(v);
const products = () => $$('#pledgeProduct option').map((o) => o.value);
// Only these keys, in these shapes, are ever restored from a file.
const SCHEMA = {
  'vs-tasks': flags, 'vs-nus': flags, 'vs-journeys': flags,
  'vs-pledges': (v) => Array.isArray(v) && v.length <= 50 && v.every((p) => p && text(p.name, 60) && text(p.line, 300) && products().includes(p.product) && /^\d{4}-\d\d-\d\d$/.test(p.date)),
  'vs-plan': (v) => v && ['region', 'product', 'role'].every((k) => /^[\w-]{1,40}$/.test(v[k])),
  'vs-read-ar': reading, 'vs-read-en': reading,
  'vs-audio-plato': seconds, 'vs-audio-nile': seconds, 'vs-audio-last': oneOf('plato', 'nile'),
  'vs-lang': oneOf('ar', 'en'), 'vs-theme': oneOf('light', 'dark'), 'vs-quality': oneOf('hd', 'lite'),
  'vs-size': (v) => Number.isFinite(v) && v >= 0.85 && v <= 1.5,
};
export function readBackup(raw) {
  const file = JSON.parse(raw);
  if (file?.app !== 'virtuous-state' || typeof file.data !== 'object') throw new Error('not a backup');
  return Object.entries(file.data).filter(([k, v]) => Object.hasOwn(SCHEMA, k) && SCHEMA[k](v));
}
const backupText = () => JSON.stringify({ app: 'virtuous-state', saved: new Date().toISOString(), data: Object.fromEntries(Object.keys(SCHEMA).map((k) => [k, store.get(k, undefined)]).filter(([, v]) => v !== undefined)) }, null, 2);

let pending = null;
let confirming = false;

function account() {
  const tasks = taskProgress();
  const ms = milestoneProgress();
  const pledges = myPledges().length;
  const heard = audioResume();
  const rows = [
    ...['ar', 'en'].map((code) => { const r = lastRead(code); return [r ? { view: 'library', book: code, ch: r.ch } : { view: 'library' }, code === 'ar' ? t('الكتاب العربي', 'Arabic book') : t('الكتاب الإنجليزي', 'English book'), r ? r.title : t('لم تبدأ', 'Not started')]; }),
    [{ view: 'media', item: 'audio' }, t('الصوت', 'Audio'), heard ? `${name(heard.track)} · ${clock(heard.at)}` : t('لم تبدأ', 'Not started')],
    [{ view: 'os' }, t('سيناريو الأيام الـ٥٠٠', '500-day scenario'), t(`${tasks.done} من ${tasks.total}`, `${tasks.done} of ${tasks.total}`)],
    [{ view: 'nus' }, t('معالم المبادرات', 'Initiative milestones'), t(`${ms.done} من ${ms.total}`, `${ms.done} of ${ms.total}`)],
    [{ view: 'home', anchor: 'pledge' }, t('عهود الإنتاج', 'Production pledges'), String(pledges)],
  ];
  return `${crumbs([null, t('مساحتي', 'My workspace')])}
  <header class="page-head"><h1>${t('مساحتي', 'My workspace')}</h1><p>${t('محفوظة في هذا المتصفح فقط. لا حساب ولا خادم. بعض أرقام السيناريو أمثلة وضعها المؤلف.', 'Saved in this browser only. There is no account and no server. Some scenario figures are the author’s examples.')}</p></header>
  <section><h2>${t('تقدمك', 'Your progress')}</h2><ul class="task-list">${rows.map(([to, label, status]) => `<li>${link(to, label)}<span class="status">${esc(status)}</span></li>`).join('')}</ul></section>
  <section><h2>${t('مساراتك', 'Your journeys')}</h2>${journeyList()}</section>
  <section id="backup"><h2>${t('انسخ بياناتك أو انقلها', 'Back up or move your data')}</h2>
    <p><button type="button" class="btn btn-primary" data-backup>${t('أنشئ نسخة احتياطية', 'Create a backup')}</button></p>
    <p><label>${t('استعد من ملف نسخة', 'Restore from a backup file')} <input type="file" id="restoreFile" accept=".json,.txt,application/json,text/plain"></label></p>
    ${pending ? `<div class="check"><h3>${t('راجع قبل الاستعادة', 'Check before restoring')}</h3><ul>${pending.map(([k]) => `<li><code dir="ltr">${k}</code></li>`).join('')}</ul><p>${t('ستحل هذه محل المحفوظ حاليًا.', 'These replace what is saved now.')}</p><button type="button" class="btn btn-primary" data-restore="yes">${t('استعد', 'Restore')}</button> <button type="button" class="link-btn" data-restore="no">${t('ألغِ', 'Cancel')}</button></div>` : ''}
    <h3>${t('احذف بياناتك', 'Delete your data')}</h3>
    ${confirming ? `<div class="check"><p>${t('سيُحذف تقدمك وعهودك والكتب المحفوظة من هذا المتصفح، ولا يمكن التراجع.', 'Your progress, pledges and saved books will be removed from this browser. This cannot be undone.')}</p><button type="button" class="btn btn-primary" data-wipe="yes">${t('احذف نهائيًا', 'Delete permanently')}</button> <button type="button" class="link-btn" data-wipe="no">${t('ألغِ', 'Cancel')}</button></div>` : `<button type="button" class="btn btn-outline" data-wipe="ask">${t('احذف بيانات هذا المتصفح', 'Delete this browser’s data')}</button>`}
  </section>${pageFoot('account')}`;
}

/* About: standards followed, accessibility, privacy */
const SOURCES = [
  ['https://www.gov.uk/guidance/government-design-principles', 'GOV.UK', 'ابدأ بحاجة المستخدم؛ صفحات بدء؛ خطوة بخطوة؛ مراجعة قبل التنفيذ؛ هل أفادتك الصفحة.', 'Start with user needs; start pages; step by step; check before you act; “is this page useful”.'],
  ['https://www.canada.ca/en.html', 'Canada.ca', 'البحث أولاً، ثم الأكثر طلبًا، ثم الخدمات حسب الموضوع.', 'Search first, then most requested, then services by topic.'],
  ['https://www.govt.nz/', 'Govt.nz', 'بطاقات مواضيع ومواقف حياتية بسطر يوضح محتواها.', 'Topic and life-event tiles, each with a line saying what is inside.'],
  ['https://digital.gov.au/sites/default/files/documents/2024-10/Digital%20Service%20Standard.pdf', 'Australia: Digital Service Standard', 'لا تترك أحدًا خلفك؛ اربط الخدمات؛ ابنِ الثقة؛ لا تُلحق ضررًا (من عناوين المعايير).', 'Leave no one behind; connect services; build trust; do no harm (from the criteria headings).'],
];
const README = 'https://github.com/Fadil369/sudan/blob/main/agent/README.md';
const file = (path, label) => `<a href="${path}" dir="ltr">${label}</a>`;
const notes = () => `<a href="${README}" target="_blank" rel="noopener">${t('تعليمات التشغيل (GitHub)', 'How to run it (GitHub)')}</a>`;
const surface = (kind, title, text, state, label, extra) => `<div class="svc-card"><span class="svc-kind">${kind}</span><h4>${title}</h4><p>${text}</p><div class="svc-meta"><span class="kind-chip status-${state}">${label}</span>${extra}</div></div>`;
const surfaces = (title, chip, chipLabel, cards) => `<div class="kind-group"><div class="kind-group-head"><h3>${title}</h3><span class="kind-chip ${chip}">${chipLabel}</span></div><div class="gov-grid">${cards.join('')}</div></div>`;
const agents = () => `<h2 id="agents" class="gov-head">${t('للوكلاء الأذكياء', 'For AI agents')}</h2>
  <p class="gov-lead">${t('ما يستطيع البرنامج استخدامه من هذه المنصة، وحالة كل منه الآن.', 'What software can use from this platform, and the state of each one now.')}</p>
  ${surfaces(t('منشور مع الموقع', 'Published with the site'), 'agent', t('للقراءة', 'To read'), [
    surface(t('ملف بيانات', 'Data file'), t('فهرس الخدمات', 'Service catalogue'), t(`${SERVICES.length} خدمة و${JOURNEYS.length} مسارات خطوة بخطوة، بالعربية والإنجليزية.`, `${SERVICES.length} services and ${JOURNEYS.length} step-by-step journeys, in Arabic and English.`), 'ok', t('منشور', 'Published'), file('agents/services.json', 'services.json')),
    surface(t('ملف نصي', 'Text file'), t('دليل للنماذج اللغوية', 'Guide for language models'), t('ملخص المنصة وروابط خدماتها، ومعه خريطة للصفحات.', 'A summary of the platform with links to its services, alongside a map of its pages.'), 'ok', t('منشور', 'Published'), `${file('llms.txt', 'llms.txt')} ${file('sitemap.xml', 'sitemap.xml')}`),
  ])}
  ${surfaces(t('شيفرة تشغّلها بنفسك', 'Code you run yourself'), 'worker', t('غير مستضافة', 'Not hosted'), [
    surface(t('خادم MCP', 'MCP server'), t('أدوات للوكلاء', 'Tools for agents'), t('يعرض الخدمات والمسارات، ويبحث في الكتاب، ويعدّ خطة تسعين يومًا. لا يحفظ ولا يرسل.', 'Lists services and journeys, searches the book and builds a 90-day plan. It saves and sends nothing.'), 'warn', t('للقراءة فقط', 'Read only'), `<code dir="ltr">node agent/mcp.mjs</code> ${notes()}`),
    surface(t('بوت Lark', 'Lark bot'), t('مساعد في المحادثة', 'Chat assistant'), t('يجيب أعضاء المؤسسة المالكة للتطبيق. جمع العهود مغلق ما لم يفعّله المشغّل، ولا يُحفظ شيء قبل «نعم».', 'Answers members of the organisation that owns the app. Pledge collection is off unless the operator turns it on, and nothing is saved before “yes”.'), 'off', t('لا يعمل الآن', 'Not running'), notes()),
  ])}`;
const about = () => `${crumbs([null, t('عن المنصة', 'About')])}
  <article class="start"><h1>${t('عن المنصة', 'About this platform')}</h1>
  <p class="lead">${t('منصة مستقلة. ليست موقعًا حكوميًا، ولا تتبع أيًّا من الحكومات المذكورة أدناه ولا تحظى بتأييدها.', 'An independent platform. It is not a government website, and none of the governments below is connected with it or endorses it.')}</p>
  <h2>${t('ما تعلمناه من مواقع حكومية', 'What we learned from government websites')}</h2><ul class="tiles">${SOURCES.map(([url, who, ar, en]) => `<li><a class="tile-link" href="${url}" target="_blank" rel="noopener" dir="auto">${who}</a><p>${t(ar, en)}</p></li>`).join('')}</ul>
  <h2>${t('ما الذي يعمل فعلاً', 'What really works')}</h2><ul><li>${t('القراءة والمشاهدة والبحث والحفظ والطباعة والنسخ الاحتياطي تعمل.', 'Reading, watching, searching, saving, printing and backups work.')}</li><li>${t('الهوية و USSD محاكاة. المؤشرات وبعض أرقام التقدم أمثلة.', 'Identity and USSD are simulations. Indicators and some progress figures are examples.')}</li><li>${t('لا توجد حسابات ولا إرسال إلى خادم، فلا تصل عهودك إلى أحد.', 'There are no accounts and nothing is submitted to a server, so nobody receives your pledges.')}</li></ul>
  ${agents()}
  <h2 id="accessibility">${t('إمكانية الوصول', 'Accessibility')}</h2><p>${t('نستهدف الاستخدام بلوحة المفاتيح، والعربية والإنجليزية، والشاشات الصغيرة، وتقليل الحركة. لم تخضع المنصة لتدقيق WCAG، وترجمات الفيلم آلية.', 'We aim to support keyboard use, Arabic and English, small screens and reduced motion. The platform has not had a WCAG audit, and the film captions are machine made.')}</p>
  <h2 id="privacy">${t('الخصوصية', 'Privacy')}</h2><p>${t('لا حسابات ولا تتبّع. ما تحفظه يبقى في متصفحك. الرمز يفتح الوثائق على هذا الجهاز؛ والرمز نفسه لا يُحفظ، ولا نسجّل من يستخدمه. تستضيف GitHub الملفات وقد تسجّل الطلبات، ومن ذلك أن وثيقة مشفّرة نُزِّلت. روابط GitHub ونماذج Google خارج المنصة.', 'No accounts and no tracking. What you save stays in your browser. A code opens the documents on this device; the code itself is not stored, and we do not record who uses it. GitHub hosts the files and may log requests, including that an encrypted document was downloaded. GitHub links and Google Forms are outside this platform.')}</p></article>${pageFoot('about')}`;

/* Venture ideas: proposals built on the book. Public summaries here; the full documents are sealed and open with an invitation code (gate.js). */
const ideaPage = (i) => ({ view: 'ideas', item: i.id });
const rungLabel = (rung) => t(...RUNGS[rung]);
const proposalNote = () => t('هذه مقترحات مبنية على الكتاب وليست من نصه، وليست نصيحة قانونية أو مالية أو استثمارية.', 'These are proposals built on the book, not its text, and they are not legal, financial or investment advice.');
const ideaTile = (i) => `<li>${link(ideaPage(i), name(i), 'tile-link')}<p>${esc(pick(i, 'sum'))}</p><p class="fine">${t('درجة الأتمتة: ', 'Automation: ')}${esc(rungLabel(i.rung))}</p></li>`;
const booksLine = () => `<p class="fine">${t('للتعمق: ', 'To go deeper: ')}<a href="https://fadil369.github.io/books/" target="_blank" rel="noopener">${t('مكتبة برين سايت (متجر كتب عربية مدفوع للسوق السعودي)', 'BrainSAIT Library (a paid Arabic bookstore for the Saudi market)')}</a></p>`;

function ideaList(missing) {
  return `${crumbs([{ view: 'services' }, t('الخدمات', 'Services')], [null, t('أفكار مشاريع', 'Venture ideas')])}
  <header class="page-head"><h1>${t('أفكار مشاريع', 'Venture ideas')}</h1>${missing ? `<p class="notice" role="status" data-page-title="${t('الفكرة غير موجودة', 'Idea not found')}">${t('لا توجد فكرة بهذا العنوان. هذه قائمة الأفكار المتاحة.', 'There is no idea at this address. Here are the ideas available.')}</p>` : ''}
  <p>${t('أفكار لتعاونيات ومجموعات من الداخل والمهجر تجمع مالها، مبنية على ما يقترحه الكتاب ومرتبطة بمواضعه.', 'Ideas for cooperatives and groups, at home and abroad, that pool their money. Each builds on what the book proposes and points to where.')}</p><p class="fine">${proposalNote()}</p></header>
  ${IDEA_CHAINS.filter((c) => IDEAS.some((i) => i.chain === c.id)).map((c) => `<section><h2>${esc(name(c))}</h2><p class="fine">${esc(pick(c, 'note'))}</p><ul class="tiles">${IDEAS.filter((i) => i.chain === c.id).map(ideaTile).join('')}</ul></section>`).join('')}
  ${booksLine()}
  ${pageFoot('ideas')}`;
}

function idea(i, item) {
  if (!i) return ideaList(Boolean(item));
  const chain = IDEA_CHAINS.find((c) => c.id === i.chain);
  return `${crumbs([{ view: 'services' }, t('الخدمات', 'Services')], [{ view: 'ideas' }, t('أفكار مشاريع', 'Venture ideas')], [null, name(i)])}
  <article class="start"><h1>${esc(name(i))} <span class="qualifier">${t('(اقتراح مبني على الكتاب)', '(a proposal built on the book)')}</span></h1><p class="lead">${esc(pick(i, 'sum'))}</p>
  <ul class="facts"><li>${t('السلسلة: ', 'Chain: ')}${esc(name(chain))}</li><li>${t('درجة الأتمتة: ', 'Automation: ')}${esc(rungLabel(i.rung))}</li></ul><p class="fine">${proposalNote()}</p>
  <h2>${t('لماذا يناسب السودان', 'Why it fits Sudan')}</h2><p>${esc(pick(i, 'fit'))}</p>
  <h2>${t('ما يقوله الكتاب', 'What the book says')}</h2><ul class="sourced">${i.anchors.map((a) => `<li>${esc(t(a.ar, a.en))} ${bookLink(a.src)}</li>`).join('')}</ul>
  ${i.figures.length ? `<h2>${t('أرقام من الكتاب', 'Figures from the book')}</h2><ul class="sourced">${i.figures.map((f) => `<li>${esc(t(f.ar, f.en))} ${bookLink(f.src)}</li>`).join('')}</ul>` : ''}
  <h2>${t('أبرز المخاطر', 'Main risks')}</h2><ul>${i.risks.map(([ar, en]) => `<li>${esc(t(ar, en))}</li>`).join('')}</ul>
  ${calcSection(i.id)}
  ${gateSection(i.id)}
  ${booksLine()}<p>${link({ view: 'ideas' }, t('كل الأفكار', 'All ideas'))}</p></article>
  ${pageFoot('idea-' + i.id)}`;
}

/* Front page block */
function front() {
  $('#ovPlatform').innerHTML = `<button type="button" class="search-box" data-act="openSearch">${t('ماذا تريد أن تفعل؟ ابحث هنا', 'What do you want to do? Search here')}</button>
  <h2>${t('الأكثر طلبًا', 'Most requested')}</h2><ul class="quick">${POPULAR.map((id) => `<li>${link(startPage(byId(SERVICES, id)), name(byId(SERVICES, id)))}</li>`).join('')}</ul>
  <h2>${t('الخدمات حسب الموضوع', 'Services by topic')}</h2><ul class="tiles">${TOPICS.map((tp) => tile({ view: 'services', anchor: 'topic-' + tp.id }, name(tp), pick(tp, 'note'))).join('')}${tile({ view: 'ministries' }, t('الوزارات المقترحة', 'Proposed ministries'), t('من يفعل ماذا في الدولة التي يقترحها الكتاب', 'Who does what in the state the book proposes'))}</ul>
  <p>${link({ view: 'services' }, t('كل الخدمات', 'All services'), 'btn btn-outline')} ${link({ view: 'journeys' }, t('خطوة بخطوة', 'Step by step'), 'btn btn-outline')}</p>`;
}

const PAGES = {
  services: (r) => (byId(SERVICES, r.item) ? service(byId(SERVICES, r.item)) : catalogue()),
  journeys: (r) => journey(byId(JOURNEYS, r.item)),
  ministries: (r) => ministry(byId(MINISTRIES, r.item), r.item),
  ideas: (r) => idea(byId(IDEAS, r.item), r.item),
  account: () => account(),
  about: () => about(),
};
let shown = '';
export const ownsTitle = (view) => view in PAGES;
function draw(r = route, navigated = false) {
  if (r.view === 'overview') return front();
  if (!PAGES[r.view]) return;
  const box = $(`#pg-${r.view} .wrap`);
  box.innerHTML = PAGES[r.view](r);
  mountCalc($('[data-calc]', box));
  mountGate($('[data-gate]', box));
  const key = `${r.view}/${r.item || ''}`;
  if (key !== shown) { shown = key; pending = null; confirming = false; if (!r.anchor) scrollTo(0, 0); }
  const heading = $('h1', box);
  if (heading) setTitle($('[data-page-title]', box)?.dataset.pageTitle || heading.textContent);
  // After the reader follows a link the old link is gone, so put focus on the new page's heading (not on first load, redraws, or anchor jumps).
  if (navigated && heading && !r.anchor) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
}

export const serviceIndex = () => [
  ...SERVICES.map((s) => ({ title: name(s), text: `${s.ar} ${s.en} ${s.sumAr} ${s.sumEn}`, run: () => go('services', { item: s.id }) })),
  ...JOURNEYS.map((j) => ({ title: name(j), text: `${j.ar} ${j.en} ${j.noteAr} ${j.noteEn}`, run: () => go('journeys', { item: j.id }) })),
  ...IDEAS.map((i) => ({ kind: t('فكرة مشروع', 'Venture idea'), title: name(i), text: `${i.ar} ${i.en} ${i.sumAr} ${i.sumEn}`, run: () => go('ideas', { item: i.id }) })),
  ...MINISTRIES.map((m) => ({ kind: t('وزارة مقترحة', 'Proposed body'), title: name(m), text: `${m.ar} ${m.en} ${m.sumAr} ${m.sumEn}`, run: () => go('ministries', { item: m.id }) })),
];

export function initPlatform(addOverviewHook) {
  for (const view of Object.keys(PAGES)) onView(view, (r) => draw(r, navigations > 1));
  addOverviewHook(front);
  onLang(() => draw(route));
  document.addEventListener('change', async (event) => {
    const el = event.target;
    if (el.dataset?.tick) {
      store.set('vs-journeys', { ...ticks(), [el.dataset.tick]: el.checked });
      draw();
      $(`[data-tick="${el.dataset.tick}"]`)?.focus();
    }
    if (el.id === 'restoreFile' && el.files[0]) {
      try {
        if (el.files[0].size > 200000) throw new Error('too large');
        pending = readBackup(await el.files[0].text());
        if (!pending.length) throw new Error('empty');
      } catch { pending = null; toast(t('هذا الملف ليس نسخة صالحة من المنصة.', 'That file is not a valid backup from this platform.')); }
      draw();
    }
  });
  document.addEventListener('click', async (event) => {
    const el = event.target.closest('[data-useful],[data-backup],[data-restore],[data-wipe]');
    if (!el) return;
    const d = el.dataset;
    if (d.useful) { store.set('vs-feedback', { ...store.get('vs-feedback', {}), [d.page]: d.useful }); draw(); $(`.view-active [data-useful="${d.useful}"]`)?.focus(); return toast(t('شكرًا. حُفظت إجابتك.', 'Thank you. Your answer is saved.')); }
    if (d.backup !== undefined) return openExport(t('نسخة احتياطية', 'Backup'), backupText(), 'virtuous-state-backup.json');
    if (d.restore) {
      if (d.restore === 'yes' && pending) { for (const [k, v] of pending) store.set(k, v); return location.reload(); }
      pending = null; return draw();
    }
    if (d.wipe === 'yes') {
      try { Object.keys(localStorage).filter((k) => k.startsWith('vs-')).forEach((k) => localStorage.removeItem(k)); } catch { /* storage blocked */ }
      try { await caches.delete('vs-offline-v1'); } catch { /* no cache storage */ }
      return location.reload();
    }
    confirming = d.wipe === 'ask';
    draw();
  });
}
