// The library: both complete books, read in the app or as the print PDF, plus Sudan ID (Stripe Identity) role access to BrainSAIT Bookstore & business project docs.
import { BOOKS } from '../data/media.js';
import { $, $$, applyLang, copyText, esc, lang, params, store, t, toast } from './core.js';
import { href, onView, route, setTitle, setUrl } from './router.js';

const tocs = new Map();
const pages = new Map();
export const OFFLINE_CACHE = 'vs-offline-v1';
const BOOKS_STORE_URL = 'https://fadil369.github.io/books/';
const ACCESS_KEY = 'vs-sudan-id-access';

const ACCESS_ROLES = [
  {
    id: 'citizen',
    ar: 'مواطن سوداني',
    en: 'Sudanese Citizen',
    scopeAr: 'وصول مجاني غير محدود لجميع كتب متجر برين سايت + وثائق المشاريع التعاونية والمحلية.',
    scopeEn: 'Free unlimited access to the entire BrainSAIT Bookstore + community & cooperative project docs.',
    docs: [
      { ar: 'نماذج المشاريع التعاونية والإنتاجية', en: 'Cooperative & Venture Models', view: 'ideas' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'حقيبة الإنتاج وحاسبة الأثر — سودان تُنتِج', en: 'Production Toolkit & Impact Calculator', view: 'home' },
    ],
  },
  {
    id: 'entrepreneur',
    ar: 'رائد أعمال ومؤسس مشروع',
    en: 'Business & Venture Founder',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + كامل وثائق مشاريع الأعمال، حاسبات الجدوى، وخرائط التنفيذ.',
    scopeEn: 'Free unlimited Bookstore access + full business project docs, feasibility calculators, and execution playbooks.',
    docs: [
      { ar: 'دليل أفكار المشاريع وحاسبات الجدوى المالية', en: 'Venture Blueprints & Financial Calculators', view: 'ideas' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'ممرات النيل السيادية ومبادرات البحث والابتكار', en: 'NUS Sovereign Corridors & 5 R&I Initiatives', view: 'nus' },
      { ar: 'مصفوفة تنفيذ الأيام الـ٥٠٠', en: '500-Day Execution Matrix', view: 'os' },
    ],
  },
  {
    id: 'researcher',
    ar: 'باحث وأكاديمي',
    en: 'Researcher & Educator',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + أوراق السياسات، الأرشيف، ومختبر الهوية والمواطنة.',
    scopeEn: 'Free unlimited Bookstore access + policy whitepapers, archives, and the Identity & Citizenship Studio.',
    docs: [
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'المواد الدستورية والأرشيف والمعجم النيلي', en: 'Constitutional Articles, Archives & Lexicon', view: 'studio' },
      { ar: 'الوزارات المقترحة ومواثيق الحوكمة', en: 'Proposed Ministries & Governance Charters', view: 'ministries' },
    ],
  },
  {
    id: 'diaspora',
    ar: 'سوداني بالخارج',
    en: 'Diaspora Builder',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + وثائق مشاريع الاستثمار العابر للحدود وممرات الأعمال.',
    scopeEn: 'Free unlimited Bookstore access + cross-border venture docs, diaspora syndication, and NUS corridors.',
    docs: [
      { ar: 'مشاريع الأعمال والتعاونيات العابرة للحدود', en: 'Diaspora & Cooperative Venture Blueprints', view: 'ideas' },
      { ar: 'ممرات النيل السيادية (سلة الغذاء، الطاقة، الموانئ)', en: 'NUS Economic Corridors (Food, Energy, Ports)', view: 'nus' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
    ],
  },
];

function stripeVerifyEndpoint() {
  const fromParam = params.get('verify_api')?.trim();
  const fromMeta = $('meta[name="vs-stripe-verify-url"]')?.content?.trim();
  const raw = fromParam || fromMeta || '';
  if (!raw) return '';
  try {
    const u = new URL(raw, location.href);
    return u.protocol === 'https:' || u.hostname === 'localhost' ? u.href : '';
  } catch { return ''; }
}

function getAccessState() {
  const saved = store.get(ACCESS_KEY, null);
  const role = ACCESS_ROLES.some((r) => r.id === saved?.role) ? saved.role : 'entrepreneur';
  return {
    verified: Boolean(saved?.verified),
    mode: saved?.mode || 'preview',
    role,
    ref: saved?.ref || '',
    sessionId: saved?.sessionId || '',
    verifiedAt: saved?.verifiedAt || '',
  };
}

function saveAccessState(next) {
  store.set(ACCESS_KEY, next);
}

function hydrateStripeCallback() {
  const status = params.get('vs_verify_status');
  const role = params.get('vs_role');
  const sessionId = params.get('vs_session');
  if (status === 'verified' && ACCESS_ROLES.some((r) => r.id === role)) {
    saveAccessState({
      verified: true,
      mode: 'stripe',
      role,
      ref: params.get('vs_ref') || 'SD-ID',
      sessionId: sessionId || 'vs_live',
      verifiedAt: new Date().toISOString().slice(0, 10),
    });
  }
}

function bookstoreGrantUrl(state) {
  const url = new URL(BOOKS_STORE_URL);
  if (state.verified) {
    url.searchParams.set('access', 'sudan-id');
    url.searchParams.set('role', state.role);
    url.searchParams.set('oid', '61026');
    url.searchParams.set('verifier', 'stripe-identity');
  }
  return url.href;
}

function renderAccess() {
  const host = $('#libAccess');
  if (!host) return;
  const state = getAccessState();
  const roleObj = ACCESS_ROLES.find((r) => r.id === state.role) || ACCESS_ROLES[0];
  const endpoint = stripeVerifyEndpoint();
  const storeUrl = bookstoreGrantUrl(state);

  const rolePills = ACCESS_ROLES.map((r) => `
    <button type="button" class="pill${r.id === state.role ? ' active' : ''}" data-access-role="${r.id}" aria-pressed="${r.id === state.role}">
      ${esc(t(r.ar, r.en))}
    </button>`).join('');

  const docsList = roleObj.docs.map((d) => {
    const label = esc(t(d.ar, d.en));
    if (!state.verified) return `<li class="locked-doc"><span>${label}</span><span class="badge">${t('يُفتح بعد التوثيق', 'Unlocks after verification')}</span></li>`;
    if (d.external) return `<li><a href="${esc(d.href)}" target="_blank" rel="noopener">${label}</a><span class="badge badge-emerald">${t('مجاني · مفتوح', 'Free · Unlocked')}</span></li>`;
    return `<li><a href="${href(d.view)}" data-go="${d.view}">${label}</a><span class="badge badge-emerald">${t('مجاني · مفتوح', 'Free · Unlocked')}</span></li>`;
  }).join('');

  host.innerHTML = `
    <div class="access-head">
      <div>
        <span class="badge ${state.verified ? 'badge-emerald' : 'badge-gold'}">${state.verified ? t('تم توثيق الهوية السودانية · Stripe Identity', 'Sudan ID Verified · Stripe Identity') : t('بوابة الوصول المجاني · Stripe Identity + OID 61026', 'Free Unlimited Access · Stripe Identity + OID 61026')}</span>
        <h2 id="libAccessHeading">${t('مكتبة برين سايت ووثائق مشاريع الأعمال', 'BrainSAIT Bookstore & Business Projects Docs')}</h2>
        <p class="fine">${t('توثيق الهوية السودانية عبر Stripe Identity يمنحك وصولاً مجانيًا غير محدود لكل كتب متجر برين سايت ووثائق مشاريع الأعمال وفق دورك.', 'Verifying a Sudan ID via Stripe Identity grants free, unlimited access to the entire BrainSAIT Bookstore and all business project documentation based on your role.')}</p>
      </div>
    </div>

    ${!endpoint ? `<p class="sim-note">${t('وضع معاينة التوثيق: هذه النسخة المنشورة على GitHub Pages تعمل دون خادم Stripe خلفي بعد. اربط عنوان خادم Stripe Identity في <meta name="vs-stripe-verify-url"> لتفعيل جلسات التوثيق الحية، أو جرّب بوابة الأدوار مباشرة أدناه.', 'Verification preview mode: this static GitHub Pages build is not yet connected to a live Stripe Identity backend. Set <meta name="vs-stripe-verify-url"> to your Stripe Identity session endpoint for live KYC, or preview the role-access flow below.')}</p>` : ''}

    <div class="access-panel">
      <div class="access-controls">
        <div class="field">
          <label>${t('١. اختر دورك للوصول إلى الوثائق', '1. Select your access role')}</label>
          <div class="access-roles" role="group" aria-label="${esc(t('دور الوصول', 'Access role'))}">${rolePills}</div>
          <p class="fine access-scope">${esc(t(roleObj.scopeAr, roleObj.scopeEn))}</p>
        </div>

        <div class="access-verify-row">
          <div class="field">
            <label for="sudanIdRef">${t('٢. مرجع الهوية السودانية / OID 61026 (اختياري — آخر ٤ أرقام فقط)', '2. Sudan ID / OID 61026 reference (optional — last 4 digits only)')}</label>
            <input type="text" id="sudanIdRef" dir="ltr" maxlength="24" autocomplete="off" value="${esc(state.ref)}" placeholder="SD-61026-XXXX">
          </div>
          <div class="actions">
            ${state.verified
              ? `<button type="button" class="btn btn-outline" data-access-copy>${t('انسخ بطاقة الوصول', 'Copy access pass')}</button>
                 <button type="button" class="link-btn" data-access-reset>${t('إعادة ضبط التوثيق', 'Reset verification')}</button>`
              : `<button type="button" class="btn btn-primary" data-access-verify>${endpoint ? t('وثّق الهوية السودانية عبر Stripe', 'Verify Sudan ID with Stripe') : t('جرّب توثيق الهوية السودانية (Stripe Identity)', 'Verify Sudan ID (Stripe Identity preview)')}</button>`
            }
          </div>
        </div>
      </div>

      <div class="access-grid">
        <article class="access-vault-card${state.verified ? ' access-unlocked' : ''}">
          <div class="access-card-top">
            <h3>${t('متجر كتب برين سايت', 'BrainSAIT Bookstore')}</h3>
            <span class="badge ${state.verified ? 'badge-emerald' : 'badge-sim'}">${state.verified ? t('مجاني · غير محدود', 'Free · Unlimited') : t('متجر مدفوع بدون توثيق', 'Paid without Sudan ID')}</span>
          </div>
          <p>${t('جميع إصدارات وكتب BrainSAIT الرقمية والمراجع المتخصصة — مجانية بالكامل وبلا حدود لحاملي الهوية السودانية الموثّقة.', 'All BrainSAIT digital books and specialist editions — completely free and unlimited for verified Sudan ID holders.')}</p>
          <p class="fine" dir="ltr">${esc(BOOKS_STORE_URL)}</p>
          <div class="actions">
            <a class="btn ${state.verified ? 'btn-primary' : 'btn-outline'}" href="${esc(storeUrl)}" target="_blank" rel="noopener">
              ${state.verified ? t('افتح متجر الكتب (وصول مجاني مفعّل)', 'Open Bookstore (Free Unlimited Active)') : t('تصفّح متجر برين سايت', 'Browse BrainSAIT Bookstore')}
            </a>
          </div>
        </article>

        <article class="access-vault-card${state.verified ? ' access-unlocked' : ''}">
          <div class="access-card-top">
            <h3>${t('وثائق مشاريع الأعمال', 'Business Projects Docs')}</h3>
            <span class="badge ${state.verified ? 'badge-emerald' : 'badge-gold'}">${esc(t(roleObj.ar, roleObj.en))}</span>
          </div>
          <p>${t('مخططات المشاريع، دراسات الجدوى، ووثائق البنية الاقتصادية والتقنية المخصصة لدورك.', 'Project blueprints, feasibility models, and technical/economic documentation tailored to your verified role.')}</p>
          <ul class="access-docs">${docsList}</ul>
        </article>
      </div>
    </div>
  `;
}

async function startStripeVerification(button) {
  const state = getAccessState();
  const ref = ($('#sudanIdRef')?.value || '').trim().slice(0, 24);
  const endpoint = stripeVerifyEndpoint();
  if (endpoint) {
    button.disabled = true;
    button.textContent = t('جارٍ إنشاء جلسة Stripe Identity…', 'Starting Stripe Identity session…');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          role: state.role,
          country: 'SD',
          oid: '1.3.6.1.4.1.61026',
          ref,
          returnUrl: new URL(href('library'), location.href).href,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.url) { location.assign(data.url); return; }
      throw new Error('Missing verification session URL');
    } catch {
      button.disabled = false;
      toast(t('تعذّر الاتصال بخادم Stripe Identity. تحقق من عنوان الخدمة وحاول مجددًا.', 'Could not reach the Stripe Identity backend. Check the endpoint and try again.'));
      renderAccess();
      return;
    }
  }
  const sessionId = `vs_sd_${Math.random().toString(36).slice(2, 10)}`;
  saveAccessState({
    verified: true,
    mode: 'preview',
    role: state.role,
    ref: ref || 'SD-61026',
    sessionId,
    verifiedAt: new Date().toISOString().slice(0, 10),
  });
  renderAccess();
  toast(t('تم تفعيل الوصول المجاني غير المحدود لمتجر الكتب ووثائق المشاريع.', 'Free unlimited access unlocked for BrainSAIT Bookstore & business project docs.'));
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

export function loadToc(book) {
  if (!tocs.has(book)) tocs.set(book, fetchText(`assets/book/${book}/toc.json`).then(JSON.parse).catch((e) => { tocs.delete(book); throw e; }));
  return tocs.get(book);
}

export function loadUnit(book, id) {
  const key = `${book}/${id}`;
  if (!pages.has(key)) pages.set(key, fetchText(`assets/book/${key}.html`).catch((e) => { pages.delete(key); throw e; }));
  return pages.get(key);
}

export const lastRead = (book) => store.get('vs-read-' + book, null);

const bi = (ar, en) => `data-ar="${esc(ar)}" data-en="${esc(en)}">${esc(t(ar, en))}`;

function shelf() {
  $('#libShelf').innerHTML = ['ar', 'en'].map((code) => {
    const b = BOOKS[code];
    const saved = lastRead(code);
    return `<article class="book" dir="${code === 'ar' ? 'rtl' : 'ltr'}" lang="${code}">
      <a class="book-cover" href="${href('library', { book: code, ch: saved?.ch || 'front' })}" data-read="${code}" data-ch="${saved?.ch || 'front'}"><img src="${b.cover}" alt="${esc(b.title)}" width="720" height="1016" loading="lazy"></a>
      <div class="book-info"><h2>${esc(b.title)}</h2><p class="book-sub">${esc(b.subtitle)}</p><p>${esc(b.author)}</p>
        <p class="book-facts">${code === 'ar' ? `النسخة العربية، ${b.pages} صفحة، ١٤ فصلاً و٤ ملاحق` : `English edition, ${b.pages} pages, 14 chapters and 4 appendices`}</p>
        ${saved ? `<p class="book-resume">${code === 'ar' ? 'توقفت عند: ' : 'You stopped at: '}${esc(saved.title)}</p>` : ''}
        <div class="actions">
          <button type="button" class="btn btn-primary" data-read="${code}" data-ch="${saved?.ch || 'front'}">${saved ? (code === 'ar' ? 'تابع القراءة' : 'Continue reading') : (code === 'ar' ? 'اقرأ في التطبيق' : 'Read in the app')}</button>
          <a class="btn btn-outline" href="${b.pdf}" target="_blank" rel="noopener">${code === 'ar' ? 'افتح PDF' : 'Open PDF'}</a>
          <a class="btn btn-outline" href="${b.pdf}" download>${code === 'ar' ? `نزّل PDF (${b.mb} م.ب)` : `Download PDF (${b.mb} MB)`}</a>
          <button type="button" class="link-btn" data-offline="${code}">${code === 'ar' ? 'احفظ للقراءة دون إنترنت' : 'Save for offline reading'}</button>
        </div>
      </div></article>`;
  }).join('');
  renderAccess();
}

async function saveOffline(code, button) {
  if (!('caches' in window)) return toast(t('هذا المتصفح لا يتيح الحفظ دون إنترنت هنا. نزّل PDF بدلاً منه.', 'This browser cannot save pages for offline use here. Download the PDF instead.'));
  button.disabled = true;
  try {
    const toc = await loadToc(code);
    const urls = [`assets/book/${code}/toc.json`, `assets/book/${code}/search.json`, BOOKS[code].cover, ...toc.units.map((u) => `assets/book/${code}/${u.id}.html`)];
    const cache = await caches.open(OFFLINE_CACHE);
    const images = new Set();
    let count = 0;
    for (const url of urls) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(url);
      if (url.endsWith('.html')) for (const m of (await response.clone().text()).matchAll(/src="(assets\/[^"]+)"/g)) images.add(m[1]);
      await cache.put(url, response);
      count += 1;
      button.textContent = `${Math.round((count / urls.length) * 100)}%`;
    }
    await cache.addAll([...images]);
    button.textContent = t('الكتاب محفوظ على هذا الجهاز', 'Book saved on this device');
  } catch {
    button.disabled = false;
    button.textContent = t('تعذّر الحفظ. حاول ثانية.', 'Saving failed. Try again.');
  }
}

/* Reader */
let current = null;
let pendingFind = '';
export const findOnOpen = (term) => { pendingFind = term; };

const unitHref = (book, ch, h) => href('library', { book, ch, h });

function tocList(toc, book, id) {
  let html = '';
  for (const u of toc.units) {
    if (u.part) html += `<li class="toc-part">${esc(u.part.label)}: ${esc(u.part.title)}</li>`;
    const here = u.id === id;
    html += `<li><a href="${unitHref(book, u.id)}" data-read="${book}" data-ch="${u.id}"${here ? ' aria-current="page"' : ''}>${esc(u.title)}</a>`;
    if (here && u.headings.length) html += `<ol>${u.headings.map((h) => `<li class="l${h.l}"><a href="${unitHref(book, u.id, h.id)}" data-heading="${esc(h.id)}">${esc(h.t)}</a></li>`).join('')}</ol>`;
    html += '</li>';
  }
  return html;
}

function scrollToHeading(id, smooth) {
  const target = id && $('#readerBody').querySelector(`[id="${CSS.escape(id)}"]`);
  if (target) target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  return Boolean(target);
}

function highlight(term) {
  const walker = document.createTreeWalker($('#readerBody'), NodeFilter.SHOW_TEXT);
  const needle = term.toLowerCase();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.data.toLowerCase().indexOf(needle);
    if (at === -1) continue;
    const range = document.createRange();
    range.setStart(node, at);
    range.setEnd(node, at + term.length);
    const mark = document.createElement('mark');
    range.surroundContents(mark);
    mark.scrollIntoView({ block: 'center' });
    return;
  }
}

/** The book loaded but has no such chapter: say so and offer the contents, not a retry. */
function notFound(toc, book) {
  $('#readerBody').innerHTML = `<div class="load-error"><p dir="auto"><b ${bi('لا يوجد في الكتاب فصل بهذا الرابط. اختر من المحتويات.', 'This book has no chapter at that link. Choose one from the contents.')}</b></p><ol>${tocList(toc, book)}</ol></div>`;
  $('#readerNav').replaceChildren();
  $('#readerMeta').replaceChildren();
  if (!CSS.supports('animation-timeline', 'scroll()')) $('#readerProgress').style.transform = 'scaleX(0)';
  setTitle(t('الفصل غير موجود', 'Chapter not found'));
  current.missing = true;
  pendingFind = '';
  scrollTo(0, 0);
}

async function openUnit(book, id, heading) {
  const body = $('#readerBody');
  const same = current && current.book === book && current.id === id;
  current = { book, id };
  $('#libShelfWrap').hidden = true;
  const reader = $('#reader');
  reader.hidden = false;
  reader.classList.remove('toc-open');
  if (same && body.childElementCount) { if (!scrollToHeading(heading, true)) scrollTo(0, 0); return; }
  body.dir = book === 'ar' ? 'rtl' : 'ltr';
  body.lang = book;
  body.innerHTML = `<p class="loading">${t('جارٍ تحميل الفصل…', 'Loading the chapter…')}</p>`;
  try {
    const loading = loadUnit(book, id);
    loading.catch(() => {}); // reported below, once the contents show whether this chapter exists at all
    const toc = await loadToc(book);
    const index = toc.units.findIndex((u) => u.id === id);
    const unit = toc.units[index];
    const html = unit ? await loading : '';
    if (current?.book !== book || current.id !== id) return;
    $('#tocList').innerHTML = tocList(toc, book, id);
    $('#tocList').dir = body.dir;
    $('#bookSwitch').dataset.read = book === 'ar' ? 'en' : 'ar';
    $('#bookSwitch').dataset.ch = unit ? id : 'front';
    $('#bookSwitch').textContent = book === 'ar' ? 'Read in English' : 'اقرأ بالعربية';
    $('#readerPdf').href = BOOKS[book].pdf;
    if (!unit) return notFound(toc, book);
    body.innerHTML = html;
    const prev = toc.units[index - 1];
    const next = toc.units[index + 1];
    const step = (u, ar, en) => (u ? `<button type="button" class="step" data-read="${book}" data-ch="${u.id}"><span ${bi(ar, en)}</span><b dir="${body.dir}">${esc(u.title)}</b></button>` : '<span></span>');
    $('#readerNav').innerHTML = step(prev, 'السابق', 'Previous') + step(next, 'التالي', 'Next');
    const minutes = Math.max(1, Math.round(unit.words / (book === 'ar' ? 180 : 220)));
    $('#readerMeta').innerHTML = `<span ${bi(`${index + 1} من ${toc.units.length}، نحو ${minutes} دقيقة قراءة`, `${index + 1} of ${toc.units.length}, about ${minutes} min read`)}</span>`;
    store.set('vs-read-' + book, { ch: id, title: unit.title });
    setTitle(unit.title);
    requestAnimationFrame(() => {
      if (!scrollToHeading(heading)) scrollTo(0, 0);
      if (pendingFind) { highlight(pendingFind); pendingFind = ''; }
      progress();
    });
  } catch {
    if (current?.book !== book || current.id !== id) return; // the reader has already moved on
    body.innerHTML = `<div class="load-error"><p>${t('لم يُحمَّل هذا الفصل. تحقق من الاتصال ثم أعد المحاولة، أو افتح نسخة PDF.', 'This chapter did not load. Check your connection and retry, or open the PDF.')}</p><button type="button" class="btn btn-primary" data-read="${book}" data-ch="${id}">${t('أعد المحاولة', 'Retry')}</button></div>`;
    current = null;
  }
}

const supportsScrollTimeline = () => Boolean(window.CSS?.supports?.('animation-timeline', 'scroll()'));

function progress() {
  if (supportsScrollTimeline()) return;
  if (route.view !== 'library' || $('#reader').hidden || !current || current.missing) return;
  const box = $('#readerBody').getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
  $('#readerProgress').style.transform = `scaleX(${ratio})`;
}

function setSize(delta) {
  const size = Math.min(1.5, Math.max(0.85, store.get('vs-size', 1) + delta));
  store.set('vs-size', size);
  $('#reader').style.setProperty('--read-scale', size);
}

export function read(book, ch, h) {
  setUrl(unitHref(book, ch, h));
  Object.assign(route, { view: 'library', book, ch, h });
  openUnit(book, ch, h);
}

export function renderLibrary(next) {
  if (next.ch || next.book) {
    const book = next.book === 'en' || next.book === 'ar' ? next.book : lang;
    const ch = /^[\w-]+$/.test(next.ch || '') ? next.ch : 'front';
    openUnit(book, ch, next.h);
  } else {
    current = null;
    $('#reader').hidden = true;
    $('#libShelfWrap').hidden = false;
    shelf();
  }
}

export function initLibrary() {
  hydrateStripeCallback();
  onView('library', renderLibrary);
  setSize(0);
  const root = $('#pg-library');
  root.addEventListener('click', (event) => {
    const el = event.target.closest('a,button');
    if (!el) return;
    if (el.dataset.read) { if (event.metaKey || event.ctrlKey) return; event.preventDefault(); read(el.dataset.read, el.dataset.ch); }
    else if (el.dataset.heading) { event.preventDefault(); read(current.book, current.id, el.dataset.heading); }
    else if (el.dataset.anchor) { event.preventDefault(); scrollToHeading(el.dataset.anchor, true); }
    else if (el.dataset.offline) saveOffline(el.dataset.offline, el);
    else if (el.dataset.accessRole) {
      const state = getAccessState();
      const ref = ($('#sudanIdRef')?.value || state.ref || '').trim().slice(0, 24);
      saveAccessState({ ...state, role: el.dataset.accessRole, ref });
      renderAccess();
    }
    else if (el.hasAttribute('data-access-verify')) startStripeVerification(el);
    else if (el.hasAttribute('data-access-copy')) {
      const s = getAccessState();
      const pass = `BrainSAIT Sudan ID Access Pass\nVerifier: Stripe Identity (${s.mode})\nOID: 1.3.6.1.4.1.61026\nRole: ${s.role}\nRef: ${s.ref || 'SD-61026'}\nSession: ${s.sessionId}\nBookstore: ${bookstoreGrantUrl(s)}`;
      copyText(pass);
    }
    else if (el.hasAttribute('data-access-reset')) {
      const state = getAccessState();
      saveAccessState({ ...state, verified: false, sessionId: '', verifiedAt: '' });
      renderAccess();
      toast(t('تمت إعادة ضبط حالة التوثيق على هذا الجهاز.', 'Verification status reset on this device.'));
    }
    else if (el.id === 'tocToggle') { const open = $('#reader').classList.toggle('toc-open'); el.setAttribute('aria-expanded', open); }
    else if (el.id === 'sizeDown') setSize(-0.1);
    else if (el.id === 'sizeUp') setSize(0.1);
    else if (el.id === 'readerShelf') { setUrl(href('library')); Object.assign(route, { view: 'library', book: undefined, ch: undefined, h: undefined }); renderLibrary(route); setTitle(); scrollTo(0, 0); }
    else if (el.id === 'readerLink') copyText(new URL(unitHref(current?.book ?? route.book, current?.id ?? route.ch, route.h), location.href).href);
    else if (el.id === 'readerPrint') print();
  });
  if (!supportsScrollTimeline()) addEventListener('scroll', progress, { passive: true });
  applyLang(root);
}
