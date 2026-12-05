// Writes the machine-readable catalogue (site/agents/services.json, site/llms.txt and site/sitemap.xml) from the same data the site uses.
// Run after changing site/assets/data/services.js or plan.js:  node tools/build-agent-index.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CABINET, MINISTRIES } from '../site/assets/data/ministries.js';
import { CHAINS, REGIONS, ROLES } from '../site/assets/data/plan.js';
import { JOURNEYS, POPULAR, SERVICES, TOPICS } from '../site/assets/data/services.js';

const BASE = 'https://fadil369.github.io/sudan/';
const url = (q) => BASE + (Object.keys(q).length ? '?' + new URLSearchParams(q) : '');
const target = ({ anchor, ...q }) => url(q) + (anchor ? '#' + anchor : '');
const bi = (ar, en) => ({ ar, en });
const sources = ([ch, en, ar]) => bi(url({ view: 'library', book: 'ar', ch, h: ar }), url({ view: 'library', book: 'en', ch, h: en }));

const catalogue = {
  name: bi('الدولة الفاضلة', 'The Virtuous State'),
  notice: bi('مشروع مستقل وليس موقعًا حكوميًا. الهوية و USSD محاكاة، والمواد الدستورية مقترحات المؤلف.', 'An independent project, not a government website. Identity and USSD are simulations; the constitutional articles are the author’s proposals.'),
  site: BASE,
  topics: TOPICS.map((t) => ({ id: t.id, title: bi(t.ar, t.en), note: bi(t.noteAr, t.noteEn) })),
  popular: POPULAR,
  services: SERVICES.map((s) => ({ id: s.id, topic: s.topic, title: bi(s.ar, s.en), summary: bi(s.sumAr, s.sumEn), beforeYouStart: bi(s.needAr, s.needEn), minutes: s.minutes, page: url({ view: 'services', item: s.id }), start: s.to.act ? url({ view: 'services', item: s.id }) : target(s.to) })),
  journeys: JOURNEYS.map((j) => ({ id: j.id, title: bi(j.ar, j.en), note: bi(j.noteAr, j.noteEn), page: url({ view: 'journeys', item: j.id }), steps: j.steps.map(([ar, en, services, rule]) => ({ title: bi(ar, en), services, rule })) })),
  ministries: {
    note: 'Bodies as the book proposes them; not the websites of any government body. No transactions.',
    cabinet: { text: bi(CABINET.ar, CABINET.en), source: sources(CABINET.source) },
    bodies: MINISTRIES.map((m) => ({ id: m.id, kind: m.group, title: bi(m.ar, m.en), summary: bi(m.sumAr, m.sumEn), page: url({ view: 'ministries', item: m.id }), says: m.points.map(([ar, en, source]) => ({ text: bi(ar, en), source: sources(source) })), target: m.target && { text: bi(m.target.ar, m.target.en), source: sources(m.target.source) } })),
  },
  plan: { regions: REGIONS, products: Object.fromEntries(Object.entries(CHAINS).map(([k, v]) => [k, bi(v.ar, v.en)])), roleLabels: Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, bi(...v)])), roleNote: 'A role only labels a shared plan; the steps do not change.', link: BASE + '?view=studio&mod=mod6&region={region}&product={product}&lang={lang}#planOut' },
  book: { search: { ar: BASE + 'assets/book/ar/search.json', en: BASE + 'assets/book/en/search.json' }, chapterPage: BASE + '?view=library&book={lang}&ch={unit}' },
};

const site = new URL('../site/', import.meta.url);
mkdirSync(new URL('agents/', site), { recursive: true });
writeFileSync(new URL('agents/services.json', site), JSON.stringify(catalogue, null, 1) + '\n');
writeFileSync(new URL('llms.txt', site), `# The Virtuous State (الدولة الفاضلة)

> ${catalogue.notice.en} Arabic and English. No accounts; nothing a visitor types on the website is sent to a server.

Machine-readable catalogue: ${BASE}agents/services.json
Book text for search (JSON chunks: u = chapter id, h = heading, t = text): ${catalogue.book.search.en} and ${catalogue.book.search.ar}

## Services
${catalogue.services.map((s) => `- [${s.title.en}](${s.page}): ${s.summary.en}`).join('\n')}

## Step by step
${catalogue.journeys.map((j) => `- [${j.title.en}](${j.page}): ${j.note.en}`).join('\n')}

## Proposed ministries and public bodies
${catalogue.ministries.note}
${catalogue.ministries.bodies.map((m) => `- [${m.title.en}](${m.page}): ${m.summary.en}`).join('\n')}
`);

// A sitemap of the pages worth finding. (A robots.txt under /sudan/ would be ignored by crawlers, so none is written.)
const chapters = ['ar', 'en'].flatMap((lang) => [...new Set(JSON.parse(readFileSync(new URL(`assets/book/${lang}/search.json`, site), 'utf8')).map((c) => c.u))].filter((u) => !['contents', 'figures', 'index', 'back'].includes(u)).map((ch) => url({ view: 'library', book: lang, ch })));
const pages = [BASE, ...['services', 'journeys', 'ministries', 'library', 'media', 'os', 'home', 'studio', 'nus', 'about'].map((view) => url({ view })), ...catalogue.services.map((s) => s.page), ...catalogue.journeys.map((j) => j.page), ...catalogue.ministries.bodies.map((m) => m.page), ...chapters];
writeFileSync(new URL('sitemap.xml', site), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((u) => `<url><loc>${u.replaceAll('&', '&amp;')}</loc></url>`).join('\n')}\n</urlset>\n`);
