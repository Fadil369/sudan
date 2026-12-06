// The 500-day command hub: a gated task matrix the reader can model.
import { OS_TASKS } from '../data/platform.js';
import { $, esc, store, t, toast } from './core.js';

const START = Object.fromEntries(OS_TASKS.map((task) => [task.id, task.completed]));
let done = { ...START, ...store.get('vs-tasks', {}) };

const PHASES = {
  1: ['المرحلة ١: تثبيت السيادة', 'Phase 1: stabilize sovereignty', 'الأيام ١–١٠٠', 'Days 1–100'],
  2: ['المرحلة ٢: التحول الهيكلي', 'Phase 2: structural shift', 'الأيام ١٠١–٣٠٠', 'Days 101–300'],
  3: ['المرحلة ٣: الاستدامة', 'Phase 3: sustainability', 'الأيام ٣٠١–٥٠٠', 'Days 301–500'],
};

export const taskDone = (id) => Boolean(done[id]);

export function taskProgress() {
  return { done: OS_TASKS.filter((task) => done[task.id]).length, total: OS_TASKS.length };
}

const opener = (key) => OS_TASKS.find((task) => task.unlocks === key);
const unlocked = (key) => OS_TASKS.some((task) => task.unlocks === key && done[task.id]);

export function renderCommand() {
  const box = $('#osPhases');
  box.innerHTML = [1, 2, 3].map((phase) => {
    const list = OS_TASKS.filter((task) => task.phase === phase);
    const meta = PHASES[phase];
    const rows = list.map((task) => {
      const checked = Boolean(done[task.id]);
      const locked = !checked && task.requires && !unlocked(task.requires);
      const need = task.requires ? opener(task.requires) : null;
      return `<li id="task-${task.id}"><button type="button" class="task${checked ? ' done' : ''}${locked ? ' locked' : ''}" data-task="${task.id}" aria-pressed="${checked}">
        <span class="task-box" aria-hidden="true">${checked ? '✓' : ''}</span>
        <span class="task-text"><span class="task-title">${esc(t(task.ar, task.en))}</span><span class="task-note">${esc(t(task.mar, task.men))}</span>
        ${need ? `<span class="task-gate">${locked ? t('مقفلة حتى تتم: ', 'Locked until: ') : t('تعتمد على: ', 'Depends on: ')}${esc(t(need.ar, need.en))}</span>` : ''}</span>
      </button></li>`;
    }).join('');
    return `<div class="phase"><div class="phase-head"><h3>${t(meta[0], meta[1])}</h3><span>${t(meta[2], meta[3])}</span><b>${list.filter((x) => done[x.id]).length}/${list.length}</b></div><ol>${rows}</ol></div>`;
  }).join('');

  const p = taskProgress();
  const pct = Math.round((p.done / p.total) * 100);
  const readiness = Math.round(30 + pct * 0.7);
  for (const [id, text, width] of [['osRoadmapPct', pct + '%', pct], ['osIntegrity', readiness + '%', readiness], ['osGates', `${p.done}/${p.total}`, pct]]) {
    $('#' + id).textContent = text;
    $('#' + id.replace('Pct', '') + 'Bar').style.width = width + '%';
  }
}

export function initCommand() {
  $('#osPhases').addEventListener('click', (event) => {
    const button = event.target.closest('[data-task]');
    if (!button) return;
    const id = button.dataset.task;
    const task = OS_TASKS.find((x) => x.id === id);
    const message = $('#osMsg');
    message.textContent = '';
    if (!done[id] && task.requires && !unlocked(task.requires)) {
      const need = opener(task.requires);
      message.textContent = t('هذه المهمة مقفلة. أتمم أولاً: ', 'This task is locked. Complete this first: ') + t(need.ar, need.en);
      toast(message.textContent);
      return;
    }
    done[id] = !done[id];
    // Un-checking a gate also un-checks whatever depended on it.
    let changed = true;
    while (changed) {
      changed = false;
      for (const x of OS_TASKS) {
        if (done[x.id] && x.requires && !unlocked(x.requires)) { done[x.id] = false; changed = true; }
      }
    }
    store.set('vs-tasks', done);
    renderCommand();
    $(`[data-task="${id}"]`).focus({ preventScroll: true });
  });
  $('#osReset').addEventListener('click', () => {
    done = Object.fromEntries(OS_TASKS.map((x) => [x.id, false]));
    store.set('vs-tasks', done);
    renderCommand();
  });
  $('#osRestore').addEventListener('click', () => {
    done = { ...START };
    store.set('vs-tasks', done);
    renderCommand();
  });
}
