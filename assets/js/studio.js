// Identity studio: articles, lexicon, credential simulation, timeline, Paideia lab and 90-day planner.
import { ARTICLES, ART_LEX, HUBS, LEXICON, LEX_ART, PREAMBLE, SCENARIOS, TIMELINE } from '../data/platform.js';
import { $, $$, copyText, esc, lang, openExport, pick, store, t } from './core.js';
import { route, setUrl, href } from './router.js';
import { fromQuery, planFor, planQuery } from '../data/plan.js';

export const MODULES = ['mod1', 'mod2', 'mod3', 'mod4', 'mod5', 'mod6'];
const state = { mod: 'mod1', article: 'art1', lex: 'nomos', cat: 'all', scenario: 'vote', ussd: 'home', era: 'kerma' };

export function switchModule(id, { updateUrl = false } = {}) {
  if (!MODULES.includes(id)) id = 'mod1';
  state.mod = id;
  for (const panel of $$('#pg-studio .panel-section')) panel.classList.toggle('active', panel.id === id);
  for (const tab of $$('#pg-studio .mod-tab')) {
    const on = tab.dataset.mod === id;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on);
    if (on) {
      const nav = tab.parentElement;
      const a = tab.getBoundingClientRect();
      const b = nav.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) nav.scrollLeft += a.left - b.left - 16;
    }
  }
  if (updateUrl) { route.mod = id; setUrl(href('studio', { mod: id }), true); }
}

/* Articles */
const articleText = (a) => `${pick(a, 'num')}: ${pick(a, 'title')}\n${pick(a, 'body')}`;

function chips(ids = [], kind) {
  if (!ids.length) return '';
  const label = kind === 'article' ? t('المواد المحصّنة', 'Entrenched articles') : t('في المعجم النيلي', 'In the Nile lexicon');
  const items = ids.map((id) => {
    const found = (kind === 'article' ? ARTICLES : LEXICON).find((x) => x.id === id);
    if (!found) return '';
    const text = kind === 'article' ? pick(found, 'num') : found.greek.split(' (')[0];
    return `<button type="button" class="chip" data-jump="${kind}:${id}">${esc(text)}</button>`;
  }).join('');
  return `<div class="chip-row"><span>${label}:</span>${items}</div>`;
}

function renderArticles() {
  $('#preambleText').textContent = PREAMBLE[lang];
  $('#articlesGrid').innerHTML = ARTICLES.map((a) => `<article class="article${a.id === state.article ? ' selected' : ''}">
    <button type="button" class="article-open" data-article="${a.id}" aria-pressed="${a.id === state.article}"><span class="article-num">${esc(pick(a, 'num'))}</span><span class="article-title">${esc(pick(a, 'title'))}</span></button>
    <p>${esc(pick(a, 'body'))}</p>
    <div class="article-foot"><span class="badge">${esc(pick(a, 'badge'))}</span><button type="button" class="btn btn-outline small" data-copy-article="${a.id}">${t('نسخ', 'Copy')}</button></div></article>`).join('');
  const a = ARTICLES.find((x) => x.id === state.article) || ARTICLES[0];
  $('#lineageDrawer').innerHTML = `<h3>${t('النسب الفلسفي: ', 'Philosophical lineage: ')}${esc(pick(a, 'num'))}</h3><p>${esc(pick(a, 'lineage'))}</p>${chips(ART_LEX[a.id], 'lex')}`;
}

/* Lexicon */
function renderLexicon() {
  const counts = { all: LEXICON.length };
  for (const item of LEXICON) counts[item.cat] = (counts[item.cat] || 0) + 1;
  const cats = [['all', 'الكل', 'All'], ['const', 'الدستور', 'Constitutional'], ['civic', 'المواطنة', 'Civic and Paideia'], ['econ', 'الاقتصاد', 'Economy']];
  $('#lexFilters').innerHTML = cats.map(([id, ar, en]) => `<button type="button" class="pill${state.cat === id ? ' active' : ''}" data-cat="${id}" aria-pressed="${state.cat === id}">${t(ar, en)} (${counts[id] || 0})</button>`).join('');
  renderLexRows();
}

function renderLexRows() {
  const query = $('#lexSearch').value.trim().toLowerCase();
  const rows = LEXICON.filter((x) => (state.cat === 'all' || x.cat === state.cat)
    && (!query || [x.greek, x.niloticAr, x.niloticEn, x.arabAr, x.arabEn, x.sudanAr, x.sudanEn].join(' ').toLowerCase().includes(query)));
  const heads = [t('المصطلح اليوناني', 'Greek term'), t('الجذر النيلي-الكوشي', 'Nilotic-Kushite root'), t('الجسر العربي-الإسلامي', 'Arab-Islamic bridge'), t('المؤسسة السودانية', 'Sudanese institution')];
  $('#lexTableBody').innerHTML = rows.length ? rows.map((x) => `<tr class="${x.id === state.lex ? 'active' : ''}">
    <td data-label="${heads[0]}"><button type="button" class="term" data-lex="${x.id}" aria-pressed="${x.id === state.lex}">${esc(x.greek)}</button></td>
    <td data-label="${heads[1]}">${esc(pick(x, 'nilotic'))}</td><td data-label="${heads[2]}">${esc(pick(x, 'arab'))}</td><td data-label="${heads[3]}">${esc(pick(x, 'sudan'))}</td></tr>`).join('')
    : `<tr><td colspan="4">${t('لا نتائج. جرّب كلمة أخرى أو اختر «الكل».', 'No matches. Try another word or choose All.')}</td></tr>`;
  const item = LEXICON.find((x) => x.id === state.lex) || LEXICON[0];
  $('#lexDualDrawer').innerHTML = `<div class="dual"><h4 aria-level="3">${t('للقارئ العام: ', 'For the general reader: ')}<bdi>${esc(item.greek)}</bdi></h4><p>${esc(pick(item, 'gen'))}</p></div>
    <div class="dual scholar"><h4 aria-level="3">${t('للباحث والقانوني', 'For the scholar and jurist')}</h4><p>${esc(pick(item, 'sch'))}</p>${chips(LEX_ART[item.id], 'article')}</div>`;
}

/* Credential and USSD simulations */
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function renderCredential() {
  const name = $('#idName').value.trim() || 'Sudanese Citizen';
  const region = $('#idRegion').value;
  const land = $('#idLand').value;
  const scen = SCENARIOS.find((x) => x.id === state.scenario) || SCENARIOS[0];
  $('#scenarioPills').innerHTML = SCENARIOS.map((x) => `<button type="button" class="pill${x.id === scen.id ? ' active' : ''}" data-scenario="${x.id}" aria-pressed="${x.id === scen.id}">${esc(t(x.ar, x.en))}</button>`).join('');
  const list = (items) => items.map((x) => `<li>${esc(x)}</li>`).join('');
  $('#zkpFilterOutput').innerHTML = `<div class="zkp proven"><strong>${t('ما يثبته الإيصال', 'What the proof shows')}</strong><ul>${list(pick(scen, 'proven'))}</ul></div>
    <div class="zkp redacted"><strong>${t('ما يبقى محجوبًا', 'What stays hidden')}</strong><ul>${list(pick(scen, 'hidden'))}</ul></div>`;
  $('#vcJsonOutput').textContent = JSON.stringify({
    '@context': ['https://www.w3.org/2018/credentials/v1'],
    note: 'SIMULATION - not a real credential',
    issuer: 'did:sdn:oid:1.3.6.1.4.1.61026',
    credentialSubject: { id: 'did:sdn:oid:1.3.6.1.4.1.61026:' + hash(name + region).toUpperCase(), scenario: scen.id.toUpperCase(), region: region.split(' / ')[0], landStatus: land, tribe_ethnicity: '[ZKP_REDACTED]', religion: '[ZKP_REDACTED]' },
    consentReceiptHash: '0x' + hash(name + scen.id + '61026'),
  }, null, 2);
}

const USSD = {
  verify: ['الرمز #8492 — يثبت المواطنة مع حجب القبيلة والدين.', 'OTP #8492 — Proves citizenship with tribe & religion hidden.'],
  land: ['الصك موثق تحت OID 61026.2 ومصدّق ضد التغول العقاري.', 'Deed anchored under OID 61026.2 against land grabbing.'],
  credit: ['اعتماد منحة البذور المحسّنة (1,200$) مباشرة دون ربا الشيل.', '$1,200 improved seed credit cleared directly.'],
  consent: ['آخر تحقق: التعاونية الزراعية — صفر بيانات حساسة مكشوفة.', 'Last verifier: Agro Co-op — zero sensitive attributes shared.'],
};

function setUssd(next) {
  state.ussd = next;
  const item = (id, ar, en) => `<button type="button" class="ussd-item" data-ussd="${id}">${t(ar, en)}</button>`;
  $('#ussdDisplay').innerHTML = next === 'home'
    ? `<strong>${t('بوابة المقرن ⁦*61026#⁩', 'Sudan USSD *61026#')}</strong>${item('verify', '1. إثبات الهوية (حجب القبيلة)', '1. Verify ID (ZKP)')}${item('land', '2. صك الأرض / الحاكورة', '2. Hawakeer title')}${item('credit', '3. تمويل التعاونية', '3. Agro co-op credit')}${item('consent', '4. إيصالات الموافقة', '4. Consent audit log')}`
    : `<strong>OID 61026</strong><p>${t(...USSD[next])}</p>${item('home', '0. القائمة الرئيسية', '0. Main menu')}`;
}

/* Timeline and archive hubs */
function renderTimeline() {
  const active = TIMELINE.find((x) => x.id === state.era) || TIMELINE[0];
  $('#timelineBar').innerHTML = TIMELINE.map((x) => `<li><button type="button" class="era${x.id === active.id ? ' active' : ''}" data-era="${x.id}" aria-pressed="${x.id === active.id}"><span>${esc(x.era)}</span><b>${esc(pick(x, 'name'))}</b></button></li>`).join('');
  $('#timelineDetail').innerHTML = `<h3>${esc(pick(active, 'name'))} <small>${esc(active.era)}</small></h3><p>${esc(pick(active, 'text'))}</p>`;
  $('#hubsGrid').innerHTML = HUBS.map((h) => `<div class="hub"><h4 aria-level="3">${esc(pick(h, 'name'))}</h4><p>${esc(pick(h, 'focus'))}</p>
    <dl><div><dt>${t('حصة التمويل المقترحة', 'Proposed funding share')}</dt><dd>${esc(h.fund)}</dd></div><div><dt>${t('الزملاء', 'Fellows')}</dt><dd>${esc(h.fellows)}</dd></div></dl>
    <p class="hub-plan">${t('خطة نسخ ثلاثية: محلي، إقليمي، يونسكو', 'Planned three-copy backup: local, regional, UNESCO')}</p></div>`).join('');
}

/* Paideia lab */
function paideia() {
  const raw = ['c1Range', 'c2Range', 'c3Range'].map((id) => Number($('#' + id).value));
  const sum = raw[0] + raw[1] + raw[2] || 1;
  const p1 = Math.round((raw[0] / sum) * 100);
  const p2 = Math.round((raw[1] / sum) * 100);
  const p3 = 100 - p1 - p2;
  [p1, p2, p3].forEach((v, i) => { $(`#c${i + 1}Val`).textContent = v + '%'; });
  const clamp = (v) => Math.min(100, Math.max(0, Math.round(v)));
  const meters = { mNativism: clamp(30 + p1 * 0.7 + p3), mAlienation: clamp(25 + p1 * 1.1 + p3 * 0.5), mDoxa: clamp(20 + p2 * 1.6 + p3 * 0.35) };
  for (const [id, v] of Object.entries(meters)) { $(`#${id}Val`).textContent = v + '%'; $(`#${id}Bar`).style.width = v + '%'; }
  $('#overallImmunity').textContent = Math.round(Object.values(meters).reduce((a, b) => a + b, 0) / 3) + '%';
  const warnings = [];
  if (p1 < 22) warnings.push(t('انخفاض الدائرة 1 يرفع خطر الاغتراب الثقافي.', 'Low Circle 1 increases cultural alienation.'));
  if (p2 < 25) warnings.push(t('انخفاض الدائرة 2 يضعف المناعة ضد خطاب الكراهية (Doxa).', 'Low Circle 2 weakens immunity against Doxa.'));
  if (p3 < 20) warnings.push(t('انخفاض الدائرة 3 يرفع خطر الانغلاق الإثني.', 'Low Circle 3 raises reactionary nativism risk.'));
  const diag = $('#paideiaDiag');
  diag.className = 'diag ' + (warnings.length ? 'warn' : 'ok');
  diag.innerHTML = warnings.length
    ? `<strong>${t('تنبيه تشخيصي', 'Diagnostic alert')}</strong><br>${warnings.join('<br>')}`
    : `<strong>${t('توازن تربوي (Paideia)', 'Balanced Paideia')}</strong><br>${t('المجتمع محصّن ضد الشوفينية والاغتراب وخطاب الكراهية.', 'Society is fortified against chauvinism, alienation, and hate speech.')}`;
}

const PRESETS = { postwar: [50, 28, 12], stability: [35, 35, 30], renaissance: [28, 37, 35], balance: [33, 33, 34] };
function applyPreset(name, button) {
  (PRESETS[name] || PRESETS.balance).forEach((v, i) => { $(`#c${i + 1}Range`).value = v; });
  for (const b of $$('.preset-btn')) b.classList.toggle('active', b === button);
  paideia();
}

/* 90-day planner */
function plan() {
  const role = $('#planRole').selectedOptions[0].textContent;
  const { title, steps } = planFor($('#planRegion').value, $('#planProduct').value, lang);
  $('#planOut').innerHTML = `<h4 aria-level="3">${esc(title)}</h4><p class="plan-role">${t('الدور: ', 'Role: ')}${esc(role)}</p><ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="fine">${t('الدور يظهر على نسختك فقط، والخطوات واحدة لكل الأدوار.', 'The role only labels your copy; the steps are the same for every role.')}</p>
    <div class="plan-foot"><button type="button" class="btn btn-gold small" data-plan="copy">${t('نسخ الخطة', 'Copy plan')}</button><button type="button" class="btn btn-outline small" data-plan="link">${t('انسخ رابط الخطة', 'Copy plan link')}</button><button type="button" class="btn btn-outline small" data-plan="export">${t('تصدير الخطة', 'Export plan')}</button></div>`;
}

const chosen = () => ({ region: $('#planRegion').value, product: $('#planProduct').value, role: $('#planRole').value });
const sharedQuery = () => { const c = chosen(); return planQuery(c.region, c.product, c.role); };

/** The reader changed the planner: remember it and keep the address bar shareable. */
function choosePlan() {
  plan();
  store.set('vs-plan', chosen());
  if (route.view !== 'studio') return;
  const { view, ...query } = sharedQuery();
  Object.assign(route, query);
  setUrl(href(view, query), true);
}

function planLink() {
  const { view, ...query } = sharedQuery();
  return `${location.origin}${location.pathname}?${new URLSearchParams({ view, ...query, lang })}#planOut`;
}

const planText = () => $$('#planOut h4, #planOut .plan-role, #planOut li').map((x) => x.textContent).join('\n');

export const studioActions = {
  copyPreamble: () => copyText(PREAMBLE[lang]),
  exportConstitutionTxt() {
    const lines = [t('ملحق (ج): الديباجة والمواد المحصّنة', 'Appendix C: preamble and entrenched articles'), 'OID 1.3.6.1.4.1.61026', '', PREAMBLE[lang], ''];
    for (const a of ARTICLES) lines.push(`${pick(a, 'num')} — ${pick(a, 'title')}`, pick(a, 'body'), `[${pick(a, 'badge')}]`, '');
    openExport(t('المسودة الدستورية', 'Constitutional draft'), lines.join('\n'), 'appendix-c-articles.txt');
  },
  exportStudioTxt() {
    const lines = [t('الدولة الفاضلة: التصدير الكامل للمختبر', 'The Virtuous State: full studio export'), 'OID 1.3.6.1.4.1.61026', '', PREAMBLE[lang], ''];
    for (const a of ARTICLES) lines.push(`${pick(a, 'num')} — ${pick(a, 'title')}`, pick(a, 'body'), '');
    for (const x of LEXICON) lines.push(`• ${x.greek}: ${pick(x, 'sudan')}`);
    lines.push('', planText());
    openExport(t('تصدير المختبر', 'Studio export'), lines.join('\n'), 'virtuous-state-studio.txt');
  },
  renderPlan: choosePlan,
  renderZkp: renderCredential,
  renderLexicon: renderLexRows,
  updatePaideia: paideia,
};

export function renderStudio(next) {
  renderArticles();
  renderLexicon();
  renderCredential();
  setUssd(state.ussd);
  renderTimeline();
  paideia();
  const shared = fromQuery(next || {});
  for (const [key, id] of [['region', '#planRegion'], ['product', '#planProduct'], ['role', '#planRole']]) if (shared[key]) $(id).value = shared[key];
  plan();
  switchModule(next?.mod || state.mod);
}

export function initStudio() {
  const saved = store.get('vs-plan', null);
  if (saved) { $('#planRegion').value = saved.region; $('#planProduct').value = saved.product; $('#planRole').value = saved.role; }
  $('#pg-studio').addEventListener('click', (event) => {
    const el = event.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.modTab) switchModule(d.modTab, { updateUrl: true });
    else if (d.article) { state.article = d.article; renderArticles(); $(`[data-article="${d.article}"]`).focus({ preventScroll: true }); }
    else if (d.copyArticle) copyText(articleText(ARTICLES.find((x) => x.id === d.copyArticle)));
    else if (d.cat) { state.cat = d.cat; renderLexicon(); }
    else if (d.lex) { state.lex = d.lex; renderLexRows(); $(`[data-lex="${d.lex}"]`)?.focus({ preventScroll: true }); }
    else if (d.jump) {
      const [kind, id] = d.jump.split(':');
      if (kind === 'article') { state.article = id; renderArticles(); switchModule('mod1', { updateUrl: true }); $('#lineageDrawer').scrollIntoView({ block: 'center' }); }
      else { state.lex = id; state.cat = 'all'; $('#lexSearch').value = ''; renderLexicon(); switchModule('mod2', { updateUrl: true }); $('#lexDualDrawer').scrollIntoView({ block: 'center' }); }
    } else if (d.scenario) { state.scenario = d.scenario; renderCredential(); }
    else if (d.ussd) setUssd(d.ussd);
    else if (d.era) { state.era = d.era; renderTimeline(); }
    else if (d.preset) applyPreset(d.preset, el);
    else if (d.bridge) { $('#planProduct').value = d.bridge; switchModule('mod6', { updateUrl: true }); choosePlan(); $('#planOut').scrollIntoView({ block: 'center' }); }
    else if (d.plan === 'copy') copyText(planText());
    else if (d.plan === 'link') copyText(planLink());
    else if (d.plan === 'export') openExport(t('خطة الـ٩٠ يومًا', '90-day plan'), planText(), '90-day-plan.txt');
  });
}

export function selectInStudio(kind, id) {
  if (kind === 'article') { state.article = id; state.mod = 'mod1'; }
  if (kind === 'lex') { state.lex = id; state.cat = 'all'; state.mod = 'mod2'; $('#lexSearch').value = ''; }
  if (kind === 'era') { state.era = id; state.mod = 'mod4'; }
  if (kind === 'scenario') { state.scenario = id; state.mod = 'mod3'; }
}
