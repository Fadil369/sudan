// Nile United States: three corridors and five research and innovation initiatives.
import { NUS_CORRIDORS, NUS_INITIATIVES } from '../data/platform.js';
import { $, esc, onLang, openExport, pick, store, t } from './core.js';
import { initCorridorAtlas, refreshCorridorAtlas } from './corridor-map.js';

const key = (id, i) => `${id}:${i}`;
const START = Object.fromEntries(NUS_INITIATIVES.flatMap((r) => r.ms.map((m, i) => [key(r.id, i), m.done])));
let done = { ...START, ...store.get('vs-nus', {}) };
let filter = 'all';

export function milestoneProgress() {
  return { done: Object.keys(START).filter((k) => done[k]).length, total: Object.keys(START).length };
}

export function renderNus() {
  initCorridorAtlas();

  $('#nusCorridorGrid').innerHTML = NUS_CORRIDORS.map((n) => `<article class="corridor ${n.cls}">
    <h3>${esc(pick(n, 'name'))}</h3><p class="corridor-role">${esc(pick(n, 'role'))}</p><p>${esc(pick(n, 'desc'))}</p>
    <ul class="tags">${pick(n, 'chips').map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="corridor-foot"><span>${esc(pick(n, 'footL'))}</span><span>${esc(pick(n, 'footR'))}</span></p></article>`).join('');

  const cats = [['all', 'جميع المبادرات', 'All initiatives'], ['agro', 'الغذاء والجامعات', 'Agriculture and university cities'], ['digital', 'الذكاء السيادي والأرشيف', 'Sovereign AI and archives'], ['energy', 'الطاقة والذهب والموانئ', 'Energy, gold and ports']];
  $('#nusFilterPills').innerHTML = cats.map(([id, ar, en]) => `<button type="button" class="pill${filter === id ? ' active' : ''}" data-nus-filter="${id}" aria-pressed="${filter === id}">${t(ar, en)}</button>`).join('');

  const p = milestoneProgress();
  const pct = Math.round((p.done / p.total) * 100);
  const readiness = Math.min(100, Math.round(35 + pct * 0.65));
  $('#nusRiPct').textContent = pct + '%';
  $('#nusRiBar').style.width = pct + '%';
  $('#nusCorridorPct').textContent = readiness + '%';
  $('#nusCorridorBar').style.width = readiness + '%';
  $('#nusMsCount').textContent = `${p.done}/${p.total}`;
  $('#nusMsBar').style.width = pct + '%';

  $('#nusRiGrid').innerHTML = NUS_INITIATIVES.filter((r) => filter === 'all' || r.cat === filter).map((r) => {
    const count = r.ms.filter((m, i) => done[key(r.id, i)]).length;
    return `<article class="initiative" id="${r.id}"><div class="initiative-head"><span class="initiative-num">${esc(r.num)}</span><div><h3>${esc(t(r.ar, r.en))}</h3><p class="initiative-tag"><bdi>${esc(r.tag)}</bdi></p></div></div>
      <p>${esc(pick(r, 'desc'))}</p><ul class="tags">${pick(r, 'pills').map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="progress"><div class="bar"><i style="width:${Math.round((count / r.ms.length) * 100)}%"></i></div><span>${count}/${r.ms.length}</span></div>
      <ul class="milestones">${r.ms.map((m, i) => `<li><button type="button" class="milestone${done[key(r.id, i)] ? ' done' : ''}" data-ms="${key(r.id, i)}" aria-pressed="${Boolean(done[key(r.id, i)])}"><span aria-hidden="true">${done[key(r.id, i)] ? '✓' : ''}</span><span>${esc(t(m.ar, m.en))}</span></button></li>`).join('')}</ul></article>`;
  }).join('');
}

export const nusActions = {
  exportNusTxt() {
    const lines = [t('جمهورية النيل المتحدة: الممرات ومبادرات البحث والابتكار', 'Nile United States: corridors and research initiatives'), 'OID 1.3.6.1.4.1.61026', ''];
    for (const n of NUS_CORRIDORS) lines.push(`• ${pick(n, 'name')} — ${pick(n, 'role')}: ${pick(n, 'desc')}`);
    for (const r of NUS_INITIATIVES) {
      lines.push('', `[${r.num}] ${t(r.ar, r.en)}`);
      r.ms.forEach((m, i) => lines.push(`   ${done[key(r.id, i)] ? '[✓]' : '[ ]'} ${t(m.ar, m.en)}`));
    }
    openExport(t('تصدير مصفوفة جمهورية النيل المتحدة', 'Nile United States matrix'), lines.join('\n'), 'nus-matrix.txt');
  },
};

export function initNus() {
  onLang(() => refreshCorridorAtlas());
  $('#pg-nus').addEventListener('click', (event) => {
    const pill = event.target.closest('[data-nus-filter]');
    if (pill) { filter = pill.dataset.nusFilter; renderNus(); return; }
    const ms = event.target.closest('[data-ms]');
    if (ms) {
      done[ms.dataset.ms] = !done[ms.dataset.ms];
      store.set('vs-nus', done);
      renderNus();
      $(`[data-ms="${ms.dataset.ms}"]`).focus({ preventScroll: true });
    }
    const reset = event.target.closest('#nusReset, #nusRestore');
    if (reset) {
      done = reset.id === 'nusRestore' ? { ...START } : Object.fromEntries(Object.keys(START).map((k) => [k, false]));
      store.set('vs-nus', done);
      renderNus();
    }
  });
}

export function showInitiative() { filter = 'all'; }
