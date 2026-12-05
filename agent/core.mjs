// What the agents can do, independent of any channel. Reads the same files the website publishes.
import { readFileSync, renameSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planFor, planQuery } from '../site/assets/data/plan.js';

const SITE = new URL('../site/', import.meta.url);
const REPO = fileURLToPath(new URL('../', import.meta.url));
const json = (path) => JSON.parse(readFileSync(new URL(path, SITE), 'utf8'));
export const catalogue = json('agents/services.json');
const books = {};
const book = (lang) => (books[lang] ||= json(`assets/book/${lang}/search.json`).map((c) => ({ ...c, hay: normalize(`${c.h} ${c.t}`), head: normalize(c.h) })));

export function normalize(text) {
  return String(text).normalize('NFKD').replace(/[̀-ًͯ-ٰٟـ]/g, '')
    .replace(/ٱ/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).toLowerCase();
}
const words = (q) => normalize(q).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);

const STOP = new Set('a an the i we you me my our to of in on for and or is it do can how want would like please make get see need what where me with اريد ابغي كيف من في علي الي ان هل لي عن ما ماذا هذا'.split(' ').map(normalize));

export function findServices(query, limit = 3) {
  const terms = words(query).filter((w) => !STOP.has(w));
  if (!terms.length) return [];
  return catalogue.services.map((s) => {
    const title = normalize(`${s.title.ar} ${s.title.en} ${s.id}`);
    const body = normalize(`${s.summary.ar} ${s.summary.en}`);
    const has = (hay, w) => hay.split(/[^\p{L}\p{N}]+/u).some((x) => x === w || x === 'ال' + w || (w.length > 3 && x.startsWith(w)));
    return { s, score: terms.reduce((n, w) => n + (has(title, w) ? 3 : has(body, w) ? 1 : 0), 0) };
  }).filter((x) => x.score >= Math.min(3, terms.length * 2)).sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.s);
}

const LOW = new Set(['front', 'contents', 'figures', 'index', 'back', 'bibliography']);
export function searchBook(query, lang = 'en', limit = 3) {
  const terms = words(query);
  if (!terms.length) return [];
  const seen = new Set();
  return book(lang === 'ar' ? 'ar' : 'en').filter((c) => terms.every((w) => c.hay.includes(w)))
    .sort((a, b) => (LOW.has(a.u) - LOW.has(b.u)) || (terms.filter((w) => b.head.includes(w)).length - terms.filter((w) => a.head.includes(w)).length))
    .filter((c) => !seen.has(c.u) && seen.add(c.u)).slice(0, limit)
    .map((c) => {
      const at = Math.max(0, c.t.toLowerCase().indexOf(String(query).trim().toLowerCase().split(/\s+/)[0]) - 60);
      return { heading: c.h, excerpt: c.t.slice(at, at + 160).trim(), url: catalogue.book.chapterPage.replace('{lang}', lang === 'ar' ? 'ar' : 'en').replace('{unit}', c.u) };
    });
}

export const makePlan = (region, product, lang = 'en') => {
  if (!catalogue.plan.regions.includes(region) || !Object.hasOwn(catalogue.plan.products, product)) throw new Error('unknown region or product');
  const l = lang === 'ar' ? 'ar' : 'en';
  return { ...planFor(region, product, l), url: `${catalogue.site}?${new URLSearchParams({ ...planQuery(region, product), lang: l })}#planOut` };
};

/** Pledges collected by an agent. Kept in one local file that the operator names; never inside this public repository. */
export function pledgeStore(file) {
  if (!file) return null;
  const path = resolve(file);
  if ((realpathSync(dirname(path)) + sep).startsWith(realpathSync(REPO) + sep)) throw new Error('VS_PLEDGE_FILE must be outside the repository');
  const read = () => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : []);
  const write = (rows) => { writeFileSync(path + '.tmp', JSON.stringify(rows, null, 1), { mode: 0o600 }); renameSync(path + '.tmp', path); };
  return {
    add: (row) => write([...read(), row]),
    of: (who) => read().filter((r) => r.who === who),
    remove: (who) => { const rows = read(); const keep = rows.filter((r) => r.who !== who); write(keep); return rows.length - keep.length; },
  };
}
