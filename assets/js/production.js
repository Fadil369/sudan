// "Sudan Produces": method tabs, impact calculator, device-local pledge wall and field toolkit.
import { FOCUS } from '../data/platform.js';
import { $, $$, copyText, esc, lang, params, store, t, toast } from './core.js';
import { loadUnit } from './library.js';

const KEYS = ['sugar', 'wheat', 'oils'];
const PRODUCT = { sugar: ['سكر', 'Sugar'], wheat: ['قمح', 'Wheat'], oils: ['زيوت', 'Oils'] };
const NOTES = [
  ['المصنع يبدأ من الحقل: كل فدان قصب يضيف دخلاً لأسرة ويُشغّل عاملين اثنين على الأقل.', 'The factory starts in the field: every cane feddan adds family income and sustains jobs.'],
  ['كل ١٠٠ أسرة تدخل الإنتاج = مدرسة كاملة تُعلَّم، وسوق محلي ينبض، وفاتورة استيراد تنكسر.', 'Every 100 producing families mean a thriving local market and a smaller import bill.'],
  ['الزيت السوداني ليس مادة خام — إنه علامة وطنية تصل إلى موائد العالم.', 'Sudanese oil is not raw material — it is a national brand reaching global tables.'],
];

const full = (n) => Math.round(n).toLocaleString('en-US');
const short = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(Math.round(n)));
const unit = (value, label) => `${value} <small>${label}</small>`;

function calculate() {
  const families = Number($('#famRange').value);
  const area = Number($('#areaRange').value) / 10;
  const women = Number($('#womenRange').value);
  const index = Number($('#focusRange').value);
  const key = KEYS[index];
  const focus = FOCUS[key];
  const totalArea = families * area;
  const tons = totalArea * focus.tonsPerFeddan;
  $('#famVal').textContent = full(families);
  $('#areaVal').textContent = area.toFixed(1);
  $('#womenVal').textContent = women + '%';
  $('#focusVal').textContent = t(focus.labelAr, focus.labelEn);
  $('#outArea').innerHTML = unit(full(totalArea), t('فدان', 'feddans'));
  $('#outProdLabel').textContent = t(focus.prodAr, focus.prodEn);
  $('#outProd').innerHTML = unit(full(tons), t('طن', 'tons'));
  $('#outBenefitLabel').textContent = t(focus.benefitAr, focus.benefitEn);
  $('#outBenefit').innerHTML = key === 'wheat' ? unit(short((tons * 1000) / 0.6 / 365), t('ربطة/يوم', 'loaves/day'))
    : key === 'sugar' ? unit(full(tons * focus.factor), t('طن سكر', 'tons sugar'))
      : unit(short(tons * 1000 * 0.42), t('لتر زيت', 'litres oil'));
  $('#outJobs').textContent = full(families * 2.5);
  $('#outWomen').textContent = full((families * women) / 100);
  $('#impactNote').textContent = t(...NOTES[index]);
}

export const myPledges = () => store.get('vs-pledges', []);

function renderPledges() {
  $('#myWall').innerHTML = myPledges().map((p, i) => `<div class="pcard s-${p.product} mine"><div class="who">${esc(p.name)}</div>
    <div class="what">${t('محفوظ على هذا الجهاز', 'Saved on this device')} · ${esc(p.date)}</div><div class="line">«${esc(p.line)}»</div>
    <span class="badge b-${p.product}">${t(...PRODUCT[p.product])}</span>
    <button type="button" class="link-btn" data-unpledge="${i}">${t('حذف', 'Remove')}</button></div>`).join('');
}

/** Only Google Forms links are accepted from the address bar. */
export function safeFormUrl(value) {
  try {
    const url = new URL(value);
    const ok = url.protocol === 'https:' && (url.hostname === 'forms.gle' || (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')));
    return ok ? url.href : '';
  } catch { return ''; }
}

export function showFormBanner(value) {
  const url = safeFormUrl(value);
  $('#gformBanner').classList.toggle('active', Boolean(url));
  if (url) $('#gformLink').href = url;
  return Boolean(url);
}

async function printWorksheet() {
  try {
    const holder = document.createElement('div');
    holder.innerHTML = await loadUnit(lang, 'appendix-d');
    const heading = $$('h2', holder).find((h) => /worksheet/i.test(h.id));
    const sheet = $('#printSheet');
    sheet.replaceChildren();
    sheet.dir = lang === 'ar' ? 'rtl' : 'ltr';
    for (let node = heading; node && !(node !== heading && node.tagName === 'H2'); node = node.nextElementSibling) sheet.appendChild(node.cloneNode(true));
    document.body.classList.add('printing-sheet');
    addEventListener('afterprint', () => document.body.classList.remove('printing-sheet'), { once: true });
    print();
    setTimeout(() => document.body.classList.remove('printing-sheet'), 1500);
  } catch {
    toast(t('تعذّر تحميل ورقة العمل. تحقق من الاتصال ثم حاول ثانية.', 'The worksheet did not load. Check your connection and try again.'));
  }
}

export function renderProduction() {
  calculate();
  renderPledges();
}

export function initProduction() {
  for (const id of ['famRange', 'areaRange', 'womenRange', 'focusRange']) $('#' + id).addEventListener('input', calculate);

  const root = $('#pg-home');
  root.addEventListener('click', (event) => {
    const tab = event.target.closest('.tpe-tab');
    if (tab) {
      for (const x of $$('.tpe-tab', root)) { x.classList.toggle('on', x === tab); x.setAttribute('aria-pressed', x === tab); }
      for (const panel of $$('.tpe-panel', root)) panel.classList.toggle('on', panel.id === 'tab-' + tab.dataset.tab);
    }
    const copy = event.target.closest('[data-copy]');
    if (copy) copyText(copy.closest('li').querySelector('span').textContent.trim());
    const remove = event.target.closest('[data-unpledge]');
    if (remove) {
      const list = myPledges();
      list.splice(Number(remove.dataset.unpledge), 1);
      store.set('vs-pledges', list);
      renderPledges();
    }
  });

  $('#pledgeForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('#pledgeName').value.trim();
    const line = $('#pledgeLine').value.trim();
    if (!name || !line) return;
    store.set('vs-pledges', [{ name, line, product: $('#pledgeProduct').value, date: new Date().toISOString().slice(0, 10) }, ...myPledges()].slice(0, 50));
    $('#pledgeName').value = '';
    $('#pledgeLine').value = '';
    renderPledges();
    toast(t('حُفظ العهد على هذا الجهاز', 'Pledge saved on this device'));
  });

  $('#printWorksheet').addEventListener('click', printWorksheet);
  if (params.get('gform')) showFormBanner(params.get('gform'));
}
