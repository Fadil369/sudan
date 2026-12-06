// Front page: the confluence drawing and an index of the whole project with the reader's own progress.
import { BOOKS } from '../data/media.js';
import { $, $$, clock, esc, lang, t } from './core.js';
import { taskProgress } from './command.js';
import { audioResume } from './media.js';
import { milestoneProgress } from './nus.js';
import { myPledges } from './production.js';
import { lastRead } from './library.js';
import { href, onView } from './router.js';

// The four synthesis equations, in the order the river carries them.
const STATIONS = [
  ['العدالة البنيوية', 'Structural justice'],
  ['الكفاءة والدستور المختلط', 'Competence and the mixed constitution'],
  ['كسر الاحتكار وتمكين الوسط', 'Breaking plunder, empowering the middle'],
  ['الوحدة في التنوع', 'Unity in diversity'],
];
let station = 0;

function showStation(index) {
  station = index;
  const card = $$('#pg-os .os-eq')[index];
  const title = card.querySelector('h4');
  const body = card.querySelector('p');
  $('#stationTitle').textContent = t(...STATIONS[index]);
  $('#stationEquation').textContent = title.getAttribute('data-' + lang);
  $('#stationBody').textContent = body.getAttribute('data-' + lang);
  for (const el of $$('[data-station]')) el.setAttribute('aria-pressed', Number(el.dataset.station) === index);
}

function indexRows() {
  const tasks = taskProgress();
  const ms = milestoneProgress();
  const pledges = myPledges().length;
  const read = lastRead(lang);
  const heard = audioResume();
  const rows = [
    ['library', t('الكتاب كاملاً', 'The complete book'), t('النسختان العربية والإنجليزية، مع PDF للطباعة', 'Arabic and English editions, with the print PDFs'),
      read ? t('تابع: ', 'Continue: ') + read.title.split(/[:—]/)[0].trim() : t(`${BOOKS.ar.pages} صفحة بالعربية`, `${BOOKS.en.pages} pages in English`), read ? { book: lang, ch: read.ch } : {}],
    ['media', t('الفيلم والصوت والعرض', 'Film, audio and slides'), t('فيلم وثائقي وحواران صوتيان و٢١ شريحة', 'A documentary, two audio conversations and 21 slides'),
      heard && heard.at > 20 ? t('توقف الصوت عند ', 'Audio paused at ') + clock(heard.at) : t('الفيلم ٦:٤٨', 'Film runs 6:48'), {}],
    ['os', t('خارطة الأيام الـ٥٠٠', '500-day roadmap'), t('اثنتا عشرة مهمة تفتح كل منها ما بعدها', 'Twelve tasks, each opening the next'),
      t(`${tasks.done} من ${tasks.total} في سيناريوك`, `${tasks.done} of ${tasks.total} in your scenario`), {}],
    ['home', t('سودان تُنتِج', 'Sudan Produces'), t('السكر والقمح والزيوت: حاسبة أثر وجدار عهد وأدوات ميدانية', 'Sugar, wheat and oils: impact calculator, pledges and field tools'),
      pledges ? t(`${pledges} من العهود على هذا الجهاز`, `${pledges} pledges on this device`) : t('اكتب عهدك الأول', 'Write your first pledge'), {}],
    ['studio', t('مختبر الهوية والمواطنة', 'Identity studio'), t('المواد المحصّنة والمعجم والهوية الرقمية والأرشيف والتربية', 'Entrenched articles, lexicon, digital identity, archives and Paideia'),
      t('ستة مختبرات', 'Six labs'), {}],
    ['nus', t('جمهورية النيل المتحدة', 'Nile United States'), t('ثلاثة ممرات وخمس مبادرات للبحث والابتكار', 'Three corridors and five research initiatives'),
      t(`${ms.done} من ${ms.total} معلمًا في سيناريوك`, `${ms.done} of ${ms.total} milestones in your scenario`), {}],
  ];
  $('#indexRows').innerHTML = rows.map(([view, name, what, status, extra]) => `<li><a href="${href(view, extra)}" data-go="${view}"${extra.ch ? ` data-book="${extra.book}" data-ch="${extra.ch}"` : ''}>
    <span class="index-name">${esc(name)}</span><span class="index-what">${esc(what)}</span><span class="index-status">${esc(status)}</span></a></li>`).join('');
}

export function renderOverview() {
  indexRows();
  showStation(station);
  for (const [id, code] of [['#ovCover', lang], ['#ovCover2', lang === 'ar' ? 'en' : 'ar']]) {
    $(id).src = BOOKS[code].cover;
    $(id).alt = BOOKS[code].title;
  }
}

export function initOverview() {
  onView('overview', renderOverview);
  for (const el of $$('[data-station]')) {
    el.addEventListener('click', () => showStation(Number(el.dataset.station)));
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showStation(Number(el.dataset.station)); });
  }
}
