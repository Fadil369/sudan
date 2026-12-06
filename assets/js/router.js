// Query-string routing. Keeps the deep links printed in the books: ?view=…&mod=…&gs=1&lang=…&gform=… and #pledge.
import { $, $$, lang, reducedMotion, t } from './core.js';

export const VIEWS = ['overview', 'os', 'home', 'studio', 'nus', 'library', 'media', 'services', 'journeys', 'ministries', 'ideas', 'account', 'about'];
const KEEP = ['lang', 'gs', 'embed', 'gform'];
const ROUTE_KEYS = ['mod', 'book', 'ch', 'h', 'item', 't', 'slide', 'region', 'product', 'role'];
const TITLES = {
  overview: ['الدولة الفاضلة', 'The Virtuous State'],
  os: ['خارطة الأيام الـ٥٠٠', '500-day roadmap'],
  home: ['سودان تُنتِج', 'Sudan Produces'],
  studio: ['مختبر الهوية والمواطنة', 'Identity studio'],
  nus: ['جمهورية النيل المتحدة', 'Nile United States'],
  library: ['المكتبة', 'Library'],
  media: ['الفيلم والصوت والعرض', 'Film, audio and slides'],
  services: ['الخدمات', 'Services'],
  journeys: ['خطوة بخطوة', 'Step by step'],
  ministries: ['الوزارات المقترحة', 'Proposed ministries'],
  ideas: ['أفكار مشاريع', 'Venture ideas'],
  account: ['مساحتي', 'My workspace'],
  about: ['عن المنصة', 'About'],
};

const hooks = new Map();
export const onView = (name, fn) => hooks.set(name, fn);
export let route = { view: 'overview' };
export let navigations = 0; // render() calls so far; 1 means the page has only just loaded

export function parse() {
  const q = new URLSearchParams(location.search);
  const hash = decodeURIComponent(location.hash.slice(1));
  const next = {};
  for (const key of ROUTE_KEYS) if (q.get(key) !== null) next[key] = q.get(key);
  let view = q.get('view');
  if (!view && VIEWS.includes(hash)) view = hash;
  if (!view && hash === 'pledge') view = 'home';
  if (!view && next.mod) view = 'studio';
  next.view = VIEWS.includes(view) ? view : 'overview';
  if (hash && !VIEWS.includes(hash)) next.anchor = hash;
  return next;
}

export function href(view, extra = {}) {
  const now = new URLSearchParams(location.search);
  const q = new URLSearchParams();
  q.set('view', view);
  for (const [key, value] of Object.entries(extra)) if (key !== 'anchor' && value !== undefined && value !== '') q.set(key, value);
  for (const key of KEEP) if (now.get(key) !== null) q.set(key, now.get(key));
  return '?' + q.toString() + (extra.anchor ? '#' + extra.anchor : '');
}

export function setUrl(url, replace) {
  try { history[replace ? 'replaceState' : 'pushState'](null, '', url); } catch { /* sandboxed frame without history access */ }
}

function transitionTo(next, { focus = false } = {}) {
  const changingView = navigations > 0 && route.view !== next.view;
  if (!changingView || !document.startViewTransition || reducedMotion()) {
    render(next);
    if (focus) keepFocus();
    return;
  }
  const transition = document.startViewTransition(() => render(next));
  if (focus) transition.finished.finally(keepFocus);
}

export function go(view, extra = {}, { replace = false } = {}) {
  setUrl(href(view, extra), replace);
  transitionTo({ view, ...extra }, { focus: true });
}

/** When following a link hides or removes the focused element, move focus to the new page's heading. */
function keepFocus() {
  const active = document.activeElement;
  if (active && active !== document.body && active.getClientRects().length) return;
  const target = $$('.page.view-active h1').find((h) => h.getClientRects().length) || $('#main');
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export function setTitle(part) {
  const base = t(...TITLES.overview);
  const page = part || (route.view === 'overview' ? '' : t(...TITLES[route.view]));
  document.title = page ? `${page} | ${base}` : `${base} | ${t('جمهورية النيل المتحدة', 'Nile United States')}`;
}

export function render(next) {
  const changed = route.view !== next.view;
  route = next;
  navigations++;
  for (const name of VIEWS) $('#pg-' + name).classList.toggle('view-active', name === next.view);
  for (const link of $$('[data-nav]')) {
    if (link.dataset.nav === next.view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const current = $('.nav [aria-current="page"]');
  if (current) {
    const nav = current.parentElement;
    const a = current.getBoundingClientRect();
    const b = nav.getBoundingClientRect();
    if (a.width && (a.left < b.left || a.right > b.right)) nav.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    if (!a.width) nav.scrollLeft = 0;
  }
  setTitle();
  if (changed) scrollTo(0, 0);
  hooks.get(next.view)?.(next);
  if (next.anchor) requestAnimationFrame(() => {
    const el = document.getElementById(next.anchor);
    el?.scrollIntoView();
    if (el && next.anchor.startsWith('task-')) { el.classList.add('landed'); setTimeout(() => el.classList.remove('landed'), 2500); }
  });
}

addEventListener('popstate', () => transitionTo(parse(), { focus: true }));
