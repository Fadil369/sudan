// The library: both complete books, read in the app or as the print PDF.
import { BOOKS } from '../data/media.js';
import { $, $$, applyLang, copyText, esc, lang, store, t, toast } from './core.js';
import { href, onView, route, setTitle, setUrl } from './router.js';

const tocs = new Map();
const pages = new Map();
export const OFFLINE_CACHE = 'vs-offline-v1';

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
