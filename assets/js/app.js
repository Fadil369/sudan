// Entry point: wires the views, the global controls and the Google Sites embed mode.
import { $, $$, applyLang, copyText, downloadExport, embedded, esc, lang, onLang, params, reducedMotion, setLang, store, t, toast } from './core.js';
import { go, href, onView, parse, render, route, setTitle, setUrl } from './router.js';
import { initCommand, renderCommand } from './command.js';
import { initProduction, renderProduction, showFormBanner } from './production.js';
import { initStudio, renderStudio, studioActions } from './studio.js';
import { initNus, nusActions, renderNus } from './nus.js';
import { initLibrary, renderLibrary } from './library.js';
import { initMedia } from './media.js';
import { initOverview, renderOverview } from './overview.js';
import { initSearch, openSearch } from './search.js';
import { initPlatform, ownsTitle } from './platform.js';

/* Theme */
const root = document.documentElement;
function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  store.set('vs-theme', root.dataset.theme);
  paintTheme();
}
function toggleTheme(trigger) {
  const dark = root.dataset.theme !== 'dark';
  if (!document.startViewTransition || reducedMotion()) return applyTheme(dark);
  const rect = trigger?.getBoundingClientRect?.();
  const x = rect && rect.width ? rect.left + rect.width / 2 : innerWidth / 2;
  const y = rect && rect.height ? rect.top + rect.height / 2 : innerHeight / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-r', `${radius}px`);
  root.dataset.themeTransition = '1';
  const transition = document.startViewTransition(() => applyTheme(dark));
  transition.finished.finally(() => { delete root.dataset.themeTransition; });
}
function paintTheme() {
  const dark = root.dataset.theme === 'dark';
  for (const b of $$('[data-act="toggleTheme"]')) b.setAttribute('aria-pressed', dark);
  $('meta[name="theme-color"]').content = dark ? '#0b1f38' : '#f3f1ea';
}

/* Google Sites publisher */
const PAGES = [
  ['الصفحة الرئيسية', 'Front page', ''], ['قيادة الأيام الـ٥٠٠', '500-day roadmap', 'view=os&'], ['سودان تُنتِج', 'Sudan Produces', 'view=home&'],
  ['مختبر الهوية', 'Identity studio', 'view=studio&'], ['مختبر ZKP و ⁦*61026#⁩', 'ZKP and *61026# lab', 'view=studio&mod=mod3&'], ['مولّد خطة الـ٩٠ يومًا', '90-day planner', 'view=studio&mod=mod6&'],
  ['جمهورية النيل المتحدة', 'Nile United States', 'view=nus&'], ['المكتبة', 'Library', 'view=library&'], ['الفيلم والصوت', 'Film and audio', 'view=media&'],
];
const siteBase = () => location.origin + location.pathname.replace(/index\.html$/, '');
function publishLinks() {
  let base = $('#publishBase').value.trim() || siteBase();
  if (!base.endsWith('/')) base += '/';
  $('#publishList').innerHTML = PAGES.map(([ar, en, q]) => { const url = `${base}?${q}gs=1`; return `<li><div><b>${esc(t(ar, en))}</b><code dir="ltr">${esc(url)}</code></div><button type="button" class="btn btn-outline small" data-copy-url="${esc(url)}">${t('انسخ الرابط', 'Copy link')}</button></li>`; }).join('');
}

const actions = {
  ...studioActions,
  ...nusActions,
  toggleTheme,
  toggleLang() {
    setLang(lang === 'ar' ? 'en' : 'ar');
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.set('lang', lang); setUrl(url.search + url.hash, true); }
  },
  openSearch,
  openPublish() { publishLinks(); $('#publishDialog').showModal(); },
  copyExport: () => copyText($('#exportText').value),
  downloadExport,
  showBar() { document.body.classList.remove('gs-bare'); },
  applyForm() {
    const ok = showFormBanner($('#publishForm').value.trim());
    toast(ok ? t('ظهر زر النموذج في جدار العهد', 'The form button now shows on the pledge wall') : t('أدخل رابط Google Forms يبدأ بـ https://docs.google.com/forms/ أو https://forms.gle/', 'Enter a Google Forms link starting https://docs.google.com/forms/ or https://forms.gle/'));
  },
  print: () => print(),
};

function paintLinks() {
  for (const link of $$('[data-nav]')) link.href = href(link.dataset.nav);
}

function onClick(event) {
  if (event.defaultPrevented) return;
  const close = event.target.closest('[data-close]');
  if (close) return close.closest('dialog').close();
  const copy = event.target.closest('[data-copy-url]');
  if (copy) return copyText(copy.dataset.copyUrl);
  const act = event.target.closest('[data-act]');
  if (act && actions[act.dataset.act]) { event.preventDefault(); return actions[act.dataset.act](act); }
  const link = event.target.closest('[data-nav],[data-go]');
  if (link) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const d = link.dataset;
    if (d.ch) { go('library', { book: d.book, ch: d.ch, h: d.h }); return; }
    const extra = {};
    if (d.modGo) extra.mod = d.modGo;
    if (d.item) extra.item = d.item;
    if (d.anchor) extra.anchor = d.anchor;
    return go(d.nav || d.go, extra);
  }
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor) {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ block: 'start' });
    if (id === 'main') target.focus();
    else setUrl(href(route.view, { mod: route.mod, anchor: id }), true);
  }
}

function initDialogLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of $$('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

function init() {
  // Embedded in Google Sites: the front page keeps a compact menu, a deep link shows only its own view.
  if (params.get('gs') === '1' || params.get('embed') === '1') {
    document.body.classList.add('gs');
    if (params.get('view') && params.get('view') !== 'overview') document.body.classList.add('gs-bare');
  }
  if (embedded) document.body.classList.add('framed');
  paintTheme();
  initDialogLightDismissFallback();

  initOverview();
  initCommand();
  initProduction();
  initStudio();
  initNus();
  initLibrary();
  initMedia();
  initSearch();
  initPlatform((fn) => onView('overview', (r) => { renderOverview(r); fn(); }));
  onView('os', renderCommand);
  onView('home', renderProduction);
  onView('studio', renderStudio);
  onView('nus', renderNus);

  document.addEventListener('click', onClick);
  for (const type of ['input', 'change']) {
    document.addEventListener(type, (event) => {
      const name = event.target.getAttribute?.(`data-on-${type}`);
      if (name) actions[name]();
    });
  }
  $('#publishBase').value = siteBase();
  $('#publishBase').addEventListener('input', publishLinks);
  $('#publishForm').value = params.get('gform') || '';

  onLang(() => {
    paintLinks();
    renderCommand();
    renderProduction();
    renderStudio(route);
    renderNus();
    renderOverview();
    publishLinks();
    if (route.view === 'library') renderLibrary(route);
    if (!(route.view === 'library' && route.ch) && !ownsTitle(route.view)) setTitle();
  });

  applyLang();
  paintLinks();
  renderCommand();
  renderProduction();
  renderStudio(parse());
  renderNus();
  render(parse());

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* the site works without it */ });
  }
}

init();
