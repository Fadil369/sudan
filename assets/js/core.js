// Shared state, language, storage and small UI helpers.

export const params = new URLSearchParams(location.search);

const memory = new Map();
export const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? (memory.has(key) ? memory.get(key) : fallback) : JSON.parse(raw);
    } catch {
      return memory.has(key) ? memory.get(key) : fallback;
    }
  },
  set(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or sandboxed frame */ }
  },
};

const fromUrl = params.get('lang');
export let lang = fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : store.get('vs-lang', 'ar');
export const t = (ar, en) => (lang === 'ar' ? ar : en);
/** Read `obj.nameAr` / `obj.nameEn` for the current language. */
export const pick = (obj, base) => obj[base + (lang === 'ar' ? 'Ar' : 'En')];

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const langListeners = [];
export const onLang = (fn) => langListeners.push(fn);

export function applyLang(root = document) {
  if (root === document) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
  for (const el of $$('[data-ar][data-en]', root)) el.textContent = el.getAttribute('data-' + lang);
  for (const el of $$('[data-ar-ph]', root)) el.setAttribute('placeholder', el.getAttribute(`data-${lang}-ph`));
  for (const el of $$('[data-ar-label]', root)) {
    const label = el.getAttribute(`data-${lang}-label`);
    el.setAttribute('aria-label', label);
    if (el.tagName === 'BUTTON' || el.tagName === 'A') el.title = label;
  }
}

export function setLang(next) {
  lang = next;
  store.set('vs-lang', next);
  applyLang();
  for (const fn of langListeners) fn(next);
}

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export async function copyText(text) {
  const done = () => toast(t('تم النسخ', 'Copied'));
  try {
    await navigator.clipboard.writeText(text);
    return done();
  } catch { /* clipboard API is often blocked inside embeds */ }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'offscreen';
  (document.querySelector('dialog[open]') || document.body).appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  if (ok) return done();
  openExport(t('انسخ النص يدويًا', 'Copy the text manually'), text, 'text.txt');
}

let exportName = 'export.txt';
export function openExport(title, content, filename) {
  exportName = filename;
  $('#exportTitle').textContent = title;
  $('#exportText').value = content;
  const dialog = $('#exportDialog');
  if (!dialog.open) dialog.showModal();
}

export function downloadExport() {
  const url = URL.createObjectURL(new Blob([$('#exportText').value], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = exportName;
  $('#exportDialog').appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(t('بدأ التنزيل. إن لم يظهر الملف فانسخ النص.', 'Download started. If no file appears, copy the text instead.'));
}

export function clock(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const embedded = (() => { try { return window.self !== window.top; } catch { return true; } })();
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
