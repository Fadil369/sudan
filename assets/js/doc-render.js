// Shared document renderer: placeholders -> readable markdown. Used by the checker (node) and the browser. Imports only model-eval.js.
import { SCENARIOS, evaluate } from './model-eval.js';

export const BASE_URL = 'https://fadil369.github.io/sudan/';
export const WORDS = {
  en: { assumption: 'assumption', book: 'book', source: 'source', calculated: 'calculated', na: 'does not apply', scenarios: ['Cautious', 'Base', 'Hopeful'], cols: ['Figure', 'How to replace it with a real number'], bookIn: 'In the book: Chapter ', retrieved: 'retrieved' },
  ar: { assumption: 'افتراض', book: 'الكتاب', source: 'مصدر', calculated: 'محسوب', na: 'لا ينطبق', scenarios: ['حذر', 'أساسي', 'متفائل'], cols: ['الرقم', 'كيف تستبدله برقم حقيقي'], bookIn: 'في الكتاب: الفصل ', retrieved: 'بتاريخ' },
};
// Calculated values are rounded to two significant digits so they never look more exact than their guesses; inputs show up to three.
export const fmtNum = (v, lang, sig) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumSignificantDigits: sig }).format(v);
export const fmt = (v, kind, unit, lang, sig = 3) => (kind === 'pct' ? `${fmtNum(v, lang, sig)}${lang === 'ar' ? '٪' : '%'}` : `${fmtNum(v, lang, sig)} ${unit[lang]}`);
export const bookLink = ([unit, en, ar], lang) => {
  const n = /\d+/.exec(unit)?.[0];
  const label = `${WORDS[lang].bookIn}${n ? (lang === 'ar' ? fmtNum(Number(n), 'ar', 3) : n) : unit}`;
  return `[${label}](${BASE_URL}?view=library&book=${lang}&ch=${unit}&h=${encodeURIComponent(lang === 'en' ? en : ar)})`;
};

export function render(text, model, lang, scenario = 'base') {
  const W = WORDS[lang];
  const sc = Object.fromEntries(SCENARIOS.map((s) => [s, evaluate(model, s).values]));
  const item = (name) => model.figures?.[name] ?? model.derived?.[name];
  const cell = (name, s) => {
    const it = item(name);
    const v = sc[s][name];
    return v === null ? (it.na?.[lang] ?? W.na) : fmt(v, it.kind ?? 'num', it.unit, lang, name in (model.figures ?? {}) ? 3 : 2);
  };
  const tag = (name) => (model.figures?.[name]?.tag ? ` *(${W[model.figures[name].tag]})*` : '');
  return text
    .replace(/\{\{f:([a-z0-9_]+)(?:@([a-z]+))?\}\}/g, (_, name, only) => {
      const v = sc[only ?? scenario][name];
      const it = item(name);
      return v === null ? `${it.na?.[lang] ?? W.na}` : `${fmt(v, it.kind ?? 'num', it.unit, lang, name in (model.figures ?? {}) ? 3 : 2)}${tag(name)}`;
    })
    .replace(/\{\{src:([A-Za-z0-9_-]+)\}\}/g, (_, key) => bookLink(model.sources[key], lang))
    .replace(/\{\{t:outputs\}\}/g, () => `| | ${W.scenarios.join(' | ')} |\n|---|---|---|---|\n${model.outputs.map((o) => `| ${item(o).label[lang]} | ${SCENARIOS.map((s) => cell(o, s)).join(' | ')} |`).join('\n')}`)
    .replace(/\{\{t:assumptions\}\}/g, () => {
      const rows = Object.entries(model.figures).map(([k, f]) => {
        const how = f.tag === 'assumption' ? f.ask[lang] : f.tag === 'book' ? bookLink(model.sources[f.src], lang) : `${f.url} (${W.retrieved} ${f.retrieved})`;
        return `| ${f.label[lang]} *(${W[f.tag]})* | ${SCENARIOS.map((s) => cell(k, s)).join(' | ')} | ${how} |`;
      });
      return `| ${W.cols[0]} | ${W.scenarios.join(' | ')} | ${W.cols[1]} |\n|---|---|---|---|---|\n${rows.join('\n')}`;
    });
}
