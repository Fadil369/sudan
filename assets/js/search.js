// One search across the platform, the media and the full text of the books. Arabic spelling variants match.
import { ARTICLES, HUBS, LEXICON, NUS_CORRIDORS, NUS_INITIATIVES, OS_TASKS, SCENARIOS, TIMELINE } from '../data/platform.js';
import { AUDIO, DECK, FILM } from '../data/media.js';
import { $, $$, clock, esc, lang, pick, t } from './core.js';
import { findOnOpen } from './library.js';
import { playAudio, playFilm } from './media.js';
import { go } from './router.js';
import { selectInStudio } from './studio.js';
import { showInitiative } from './nus.js';
import { serviceIndex } from './platform.js';

export const normalize = (text) => String(text).normalize('NFKD')
  .replace(/[̀-ًͯ-ٰٟـ]/g, '')
  .replace(/[ٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .toLowerCase();

function platformIndex() {
  const out = [];
  const add = (kind, title, text, run) => out.push({ kind, title, text, run, hay: normalize(title + ' ' + text) });
  for (const [view, ar, en] of [['os', 'خارطة الأيام الـ٥٠٠', '500-day roadmap'], ['home', 'سودان تُنتِج', 'Sudan Produces'], ['studio', 'مختبر الهوية والمواطنة', 'Identity studio'], ['nus', 'جمهورية النيل المتحدة', 'Nile United States'], ['library', 'المكتبة والكتاب', 'Library and book'], ['media', 'الفيلم والصوت والشرائح', 'Film, audio and slides']]) {
    add(t('صفحة', 'Page'), t(ar, en), `${ar} ${en}`, () => go(view));
  }
  for (const x of serviceIndex()) add(x.kind || t('خدمة', 'Service'), x.title, x.text, x.run);
  for (const x of OS_TASKS) add(t('مهمة', 'Task'), t(x.ar, x.en), `${x.ar} ${x.en}`, () => go('os', { anchor: 'osPhases' }));
  for (const a of ARTICLES) add(t('مادة دستورية', 'Article'), `${pick(a, 'num')}: ${pick(a, 'title')}`, `${a.titleAr} ${a.titleEn} ${a.bodyAr} ${a.bodyEn}`, () => { selectInStudio('article', a.id); go('studio', { mod: 'mod1' }); });
  for (const x of LEXICON) add(t('المعجم', 'Lexicon'), `${x.greek}: ${pick(x, 'sudan')}`, [x.greek, x.niloticAr, x.niloticEn, x.arabAr, x.arabEn, x.sudanAr, x.sudanEn, x.genAr, x.genEn].join(' '), () => { selectInStudio('lex', x.id); go('studio', { mod: 'mod2' }); });
  for (const x of SCENARIOS) add(t('سيناريو تحقق', 'Verification scenario'), t(x.ar, x.en), `${x.ar} ${x.en} ${x.provenAr.join(' ')} ${x.provenEn.join(' ')}`, () => { selectInStudio('scenario', x.id); go('studio', { mod: 'mod3' }); });
  for (const x of TIMELINE) add(t('الأطلس', 'Atlas'), `${pick(x, 'name')} (${x.era})`, `${x.arName} ${x.enName} ${x.arText} ${x.enText}`, () => { selectInStudio('era', x.id); go('studio', { mod: 'mod4' }); });
  for (const x of HUBS) add(t('مركز أرشيفي', 'Archive hub'), pick(x, 'name'), `${x.arName} ${x.enName} ${x.arFocus} ${x.enFocus}`, () => go('studio', { mod: 'mod4' }));
  for (const x of NUS_CORRIDORS) add(t('ممر', 'Corridor'), pick(x, 'name'), `${x.nameAr} ${x.nameEn} ${x.descAr} ${x.descEn}`, () => go('nus', { anchor: 'nusCorridorGrid' }));
  for (const r of NUS_INITIATIVES) add(t('مبادرة', 'Initiative'), t(r.ar, r.en), `${r.ar} ${r.en} ${r.descAr} ${r.descEn} ${r.ms.map((m) => m.ar + ' ' + m.en).join(' ')}`, () => { showInitiative(); go('nus', { anchor: r.id }); });
  for (const [at, ar, en] of FILM.chapters) add(t('الفيلم', 'Film'), `${t(ar, en)} (${clock(at)})`, `${ar} ${en}`, () => { go('media', { item: 'film' }); playFilm(at); });
  for (const a of AUDIO) for (const [at, ar, en] of a.chapters) add(t('صوت', 'Audio'), `${t(ar, en)} (${clock(at)})`, `${ar} ${en} ${a.ar} ${a.en}`, () => { go('media', { item: 'audio' }); playAudio(a.id, at); });
  DECK.slides.forEach(([ar, en], i) => add(t('شريحة', 'Slide'), `${i + 1}. ${t(ar, en)}`, `${ar} ${en}`, () => go('media', { item: 'slides', slide: i + 1 })));
  return out;
}

const books = new Map();
function bookIndex(code) {
  if (!books.has(code)) {
    books.set(code, fetch(`assets/book/${code}/search.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((chunks) => chunks.map((c) => ({ ...c, hay: normalize(c.t) }))).catch((e) => { books.delete(code); throw e; }));
  }
  return books.get(code);
}

function excerpt(text, terms) {
  const words = text.split(' ');
  const at = Math.max(0, words.findIndex((w) => normalize(w).includes(terms[0])));
  const from = Math.max(0, at - 9);
  return { before: (from ? '… ' : '') + words.slice(from, at).join(' '), hit: words[at] || '', after: words.slice(at + 1, at + 14).join(' ') + (at + 14 < words.length ? ' …' : '') };
}

let results = [];
let platform = null;
let platformLang = '';
let ticket = 0;

function draw(items, note) {
  results = items;
  $('#searchResults').innerHTML = items.map((r, i) => `<li><button type="button" data-result="${i}"><span class="result-kind">${esc(r.kind)}</span><span class="result-title" dir="auto">${esc(r.title)}</span>${r.excerpt ? `<span class="result-text" dir="auto">${esc(r.excerpt.before)} <mark>${esc(r.excerpt.hit)}</mark> ${esc(r.excerpt.after)}</span>` : ''}</button></li>`).join('');
  $('#searchNote').textContent = note;
}

async function search() {
  const mine = ++ticket;
  const raw = $('#searchInput').value.trim();
  const terms = normalize(raw).split(/\s+/).filter(Boolean);
  if (!terms.length || terms.join('').length < 2) return draw([], t('اكتب حرفين على الأقل للبحث في المنصة والوسائط ونص الكتابين.', 'Type at least two letters to search the platform, media and both books.'));
  if (!platform || platformLang !== lang) { platform = platformIndex(); platformLang = lang; }
  const match = (x) => terms.every((term) => x.hay.includes(term));
  const here = platform.filter(match).slice(0, 8);
  draw(here, t('جارٍ البحث في نص الكتاب…', 'Searching the book text…'));
  const code = /[؀-ۿ]/.test(raw) ? 'ar' : 'en';
  try {
    // Chapter text first; the contents, figure list and index only repeat headings.
    const listing = (c) => Number(['front', 'contents', 'figures', 'index', 'back'].includes(c.u));
    const chunks = (await bookIndex(code)).filter(match).sort((a, b) => listing(a) - listing(b));
    if (mine !== ticket) return;
    const found = chunks.slice(0, 25).map((c) => ({
      kind: code === 'ar' ? 'الكتاب' : 'Book', title: c.h, excerpt: excerpt(c.t, terms),
      run: () => { const word = excerpt(c.t, terms).hit; findOnOpen(word); go('library', { book: code, ch: c.u, h: c.a }); },
    }));
    const total = here.length + chunks.length;
    draw([...here, ...found], total ? t(`${total} نتيجة${chunks.length > 25 ? '، تظهر أول ٢٥ من الكتاب' : ''}`, `${total} results${chunks.length > 25 ? ', showing the first 25 from the book' : ''}`)
      : t('لا نتائج. جرّب كلمة أقصر أو مرادفًا.', 'No results. Try a shorter word or a synonym.'));
  } catch {
    if (mine === ticket) draw(here, t('تعذّر تحميل نص الكتاب. تظهر نتائج المنصة فقط.', 'The book text did not load. Showing platform results only.'));
  }
}

export function openSearch() {
  const dialog = $('#searchDialog');
  if (!dialog.open) dialog.showModal();
  $('#searchInput').select();
  search();
}

export function initSearch() {
  let timer;
  $('#searchInput').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 140); });
  $('#searchResults').addEventListener('click', (event) => {
    const button = event.target.closest('[data-result]');
    if (!button) return;
    $('#searchDialog').close();
    results[Number(button.dataset.result)].run();
  });
  $('#searchDialog').addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && !(event.key === 'Enter' && event.target.id === 'searchInput')) return;
    const list = $$('[data-result]');
    if (!list.length) return;
    event.preventDefault();
    if (event.key === 'Enter') return list[0].click();
    const at = list.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? at + 1 : at - 1;
    (next < 0 ? $('#searchInput') : list[Math.min(next, list.length - 1)]).focus();
  });
  addEventListener('keydown', (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') || (event.key === '/' && !typing)) {
      event.preventDefault();
      openSearch();
    }
  });
}
