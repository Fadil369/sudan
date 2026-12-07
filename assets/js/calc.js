// Venture-idea calculator. Reads the idea's model (assets/data/calc/<id>.json), lets the reader change the assumptions and see the
// outputs recomputed with the same evaluator the document checker uses. Nothing is stored or sent: edits live in memory for this visit.
import { t, lang, esc } from './core.js';
import { SCENARIOS, evaluate } from './model-eval.js';

const state = new Map(); // idea id -> { scenario, edits: { name: number } }, kept in memory only
const models = new Map();
const L = (o) => o?.[lang] ?? '';
const SC = { cautious: ['حذر', 'Cautious'], base: ['أساسي', 'Base'], hopeful: ['متفائل', 'Hopeful'] };
const num = (v, sig) => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumSignificantDigits: sig }).format(v);
const show = (v, it, sig) => (v === null ? esc(L(it.na) || t('لا ينطبق', 'does not apply')) : it.kind === 'pct' ? `${num(v, sig)}${lang === 'ar' ? '٪' : '%'}` : `${esc(num(v, sig))} ${esc(L(it.unit))}`);

export const calcSection = (id) => `<section id="calc" class="calc" data-calc="${esc(id)}" aria-labelledby="calcH"><h2 id="calcH">${t('الحاسبة', 'Calculator')}</h2><p class="fine">${t('جارٍ التحميل…', 'Loading…')}</p></section>`;

// The idea's public model, fetched once per visit. gate.js renders the sealed documents against the same model.
export async function loadModel(id) {
  if (!models.has(id)) {
    const res = await fetch(new URL(`../data/calc/${id}.json`, import.meta.url));
    if (!res.ok) throw new Error(String(res.status));
    models.set(id, await res.json());
  }
  return models.get(id);
}

export async function mountCalc(box) {
  if (!box) return;
  const id = box.dataset.calc;
  let model;
  try { model = await loadModel(id); } catch {
    box.innerHTML = `<h2>${t('الحاسبة', 'Calculator')}</h2><p class="notice" role="status">${t('تعذّر تحميل الحاسبة. أعد المحاولة لاحقًا.', 'The calculator could not be loaded. Try again later.')}</p>`;
    return;
  }
  const st = state.get(id) ?? { scenario: 'base', edits: {} };
  state.set(id, st);
  const assumptions = Object.entries(model.figures).filter(([, f]) => f.tag === 'assumption');
  const base = Object.fromEntries(SCENARIOS.map((s) => [s, evaluate(model, s).values]));
  const outputs = () => {
    const mine = evaluate(model, st.scenario, st.edits).values;
    const rows = model.outputs.map((k) => {
      const it = model.derived[k] ?? model.figures[k];
      return `<tr><th scope="row">${esc(L(it.label))}</th><td class="mine">${show(mine[k], it, 2)}</td>${SCENARIOS.map((s) => `<td>${show(base[s][k], it, 2)}</td>`).join('')}</tr>`;
    }).join('');
    const n = Object.keys(st.edits).length;
    return `<table class="calc-out"><caption class="sr">${t('النتائج', 'Results')}</caption><thead><tr><th scope="col">${t('الناتج', 'Output')}</th><th scope="col">${t('أرقامك', 'Your numbers')}</th>${SCENARIOS.map((s) => `<th scope="col">${t(...SC[s])}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    <p class="fine">${n ? t(`عدّلت ${num(n, 3)} من الأرقام. `, `You changed ${num(n, 3)} value(s). `) : ''}${n ? `<button type="button" class="linklike" data-calc-reset>${t('أعد الأرقام الأصلية', 'Restore the original numbers')}</button>` : t('الأعمدة الثلاثة الأخيرة هي التخمينات الأصلية للمؤلفين.', 'The last three columns are the authors’ original guesses.')}</p>`;
  };
  const field = ([k, f]) => {
    const v = k in st.edits ? st.edits[k] : f[st.scenario];
    return `<div class="calc-field"><label for="c-${k}">${esc(L(f.label))} <span class="fine">(${esc(L(f.unit))})</span></label><input id="c-${k}" type="number" inputmode="decimal" step="any" min="0" dir="ltr" data-k="${k}" value="${v}" aria-describedby="h-${k}"><small id="h-${k}">${esc(L(f.ask))}</small></div>`;
  };
  box.innerHTML = `<h2 id="calcH">${t('الحاسبة', 'Calculator')}</h2>
  <p class="notice" role="note">${t('كل الأرقام تخمينات من المؤلفين وليست عروض أسعار. غيّر ما تعرف قيمته الحقيقية. وهذه ليست نصيحة قانونية أو مالية أو استثمارية.', 'Every number is the authors’ guess, not a quote. Change what you know to be different. This is not legal, financial or investment advice.')}</p>
  <fieldset class="calc-sc"><legend>${t('ابدأ من سيناريو', 'Start from a scenario')}</legend>${SCENARIOS.map((s) => `<label><input type="radio" name="sc-${id}" value="${s}"${s === st.scenario ? ' checked' : ''}> ${t(...SC[s])}</label>`).join(' ')}
  <p class="fine">${t('«المتفائل» فحص حساسية وليس خطة.', '“Hopeful” is a sensitivity check, not a plan.')}</p></fieldset>
  <div id="calcOut" aria-live="polite">${outputs()}</div>
  <details open><summary>${t('الافتراضات التي يمكنك تغييرها', 'The assumptions you can change')}</summary><div class="calc-fields">${assumptions.map(field).join('')}</div></details>`;
  const refresh = () => { box.querySelector('#calcOut').innerHTML = outputs(); };
  box.onchange = (e) => {
    if (e.target.name === `sc-${id}`) { st.scenario = e.target.value; st.edits = {}; mountCalc(box); }
  };
  box.oninput = (e) => {
    const k = e.target.dataset?.k;
    if (!k) return;
    const v = e.target.value.trim() === '' ? NaN : Number(e.target.value);
    const ok = Number.isFinite(v) && v >= 0;
    e.target.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (ok) st.edits[k] = v; else delete st.edits[k];
    refresh();
  };
  box.onclick = (e) => { if (e.target.closest('[data-calc-reset]')) { st.edits = {}; mountCalc(box); } };
}
