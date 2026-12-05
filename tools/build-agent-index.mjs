// Writes the machine-readable catalogue (site/agents/services.json and site/llms.txt) from the same data the site uses.
// Run after changing site/assets/data/services.js or plan.js:  node tools/build-agent-index.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { CHAINS, REGIONS, ROLES } from '../site/assets/data/plan.js';
import { JOURNEYS, POPULAR, SERVICES, TOPICS } from '../site/assets/data/services.js';

const BASE = 'https://fadil369.github.io/sudan/';
const url = (q) => BASE + (Object.keys(q).length ? '?' + new URLSearchParams(q) : '');
const target = ({ anchor, ...q }) => url(q) + (anchor ? '#' + anchor : '');
const bi = (ar, en) => ({ ar, en });

const catalogue = {
  name: bi('الدولة الفاضلة', 'The Virtuous State'),
  notice: bi('مشروع مستقل وليس موقعًا حكوميًا. الهوية و USSD محاكاة، والمواد الدستورية مقترحات المؤلف.', 'An independent project, not a government website. Identity and USSD are simulations; the constitutional articles are the author’s proposals.'),
  site: BASE,
  topics: TOPICS.map((t) => ({ id: t.id, title: bi(t.ar, t.en), note: bi(t.noteAr, t.noteEn) })),
  popular: POPULAR,
  services: SERVICES.map((s) => ({ id: s.id, topic: s.topic, title: bi(s.ar, s.en), summary: bi(s.sumAr, s.sumEn), beforeYouStart: bi(s.needAr, s.needEn), minutes: s.minutes, page: url({ view: 'services', item: s.id }), start: s.to.act ? url({ view: 'services', item: s.id }) : target(s.to) })),
  journeys: JOURNEYS.map((j) => ({ id: j.id, title: bi(j.ar, j.en), note: bi(j.noteAr, j.noteEn), page: url({ view: 'journeys', item: j.id }), steps: j.steps.map(([ar, en, services, rule]) => ({ title: bi(ar, en), services, rule })) })),
  plan: { regions: REGIONS, products: Object.fromEntries(Object.entries(CHAINS).map(([k, v]) => [k, bi(v.ar, v.en)])), roles: Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, bi(...v)])) },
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
`);
