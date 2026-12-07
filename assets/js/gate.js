// Unlock gate on the idea pages: a code box, then the sealed product requirements and business report.
// Shown only when assets/sealed/current.json exists; until then the "being prepared" paragraph stays.
// Stored on this device: only vs-unlock = { release, key (base64) }. The code itself is never stored.
// All decrypted text goes through doc-render.js and md-html.js (which escapes everything) before innerHTML.
import { esc, lang, store, t } from './core.js';
import { loadModel } from './calc.js';
import { render } from './doc-render.js';
import { mdToHtml } from './md-html.js';
import { hasCrypto, keyFromB64, keyToB64, openDocuments, unlockWith, validRelease } from './gate-unlock.js';

export { unlockWith };

const BASE = new URL('../sealed/', import.meta.url);
const SLOT = 'vs-unlock';

// In memory for this visit, so redraws (language switch, other buttons) render the right state at once without refetching.
const S = {
  probe: null, // { state: 'none' | 'live' | 'offline', release? } once known
  asking: null, // the probe in flight
  key: null, // Uint8Array content key
  release: null, // the release the key opens
  note: '', // '' | 'stale' | 'forgot'
  docs: new Map(), // `${release}/${id}/${lang}` -> { prd, report, model }
  loading: new Map(), // same key -> Promise<'ok' | 'offline' | 'corrupt'> while fetching
};

const MSG = {
  typo: () => t('في الرمز خطأ في الكتابة. راجعه وحاول مرة أخرى.', 'That code has a typing mistake. Check it and try again.'),
  bad: () => t('هذا الرمز لا يفتح شيئًا.', 'This code does not open anything.'),
  offline: () => t('تعذّر الوصول إلى الوثائق. تحقّق من اتصالك.', 'Could not reach the documents. Check your connection.'),
  corrupt: () => t('تعذّر فتح هذه الوثيقة.', 'Could not open this document.'),
  insecure: () => t('تحتاج هذه الصفحة إلى اتصال آمن (https) لفتح الوثائق المحمية. افتحها من عنوان https.', 'This page needs a secure connection (https) to open protected documents. Open it from the https address.'),
};
const heading = () => `<h2 id="gateH" tabindex="-1">${t('وثيقة المنتج والتقرير التجاري الكاملان', 'Full product requirements and business report')}</h2>`;
const preparing = () => `${heading()}<p>${t('قيد الإعداد. ستُتاح بدعوة من جهة موثوقة، وستُوسَم كل أرقامها بمصدرها أو بكونها افتراضًا قابلًا للتعديل.', 'Being prepared. They will be shared by invitation from a trusted person, and every figure in them will be marked with its source or as an assumption you can change.')}</p>`;
const status = (id, text = '') => `<p class="notice gate-status" id="gate-st-${esc(id)}" role="status" aria-live="polite">${esc(text)}</p>`;
const forgetBtn = () => `<button type="button" class="btn" data-gate-forget>${t('انسَ الرمز على هذا الجهاز', 'Forget the code on this device')}</button>`;

function formHtml(id) {
  const note = S.note === 'stale' ? t('صدرت نسخة جديدة من الوثائق. أدخل رمزك مرة أخرى.', 'A new version of the documents is out. Enter your code again.')
    : S.note === 'forgot' ? t('مُحي المفتاح من هذا الجهاز.', 'The key was removed from this device.') : '';
  const i = esc(id);
  return `${heading()}
  <p>${t('يعطيك شخص موثوق رمزًا. لا نسألك من أنت، ولا يُسجَّل عنك شيء.', 'A trusted person gives you a code. We do not ask who you are, and nothing about you is recorded.')}</p>
  <form class="gate-form" data-gate-form novalidate>
    <label for="gate-code-${i}">${t('رمز الدعوة', 'Invitation code')}</label>
    <input id="gate-code-${i}" name="code" type="text" dir="ltr" lang="en" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXX-XXXX-XXXX-XXXX-XXXXX" aria-describedby="gate-hint-${i} gate-st-${i}">
    <button type="submit" class="btn btn-primary">${t('افتح الوثائق', 'Open the documents')}</button>
    <small id="gate-hint-${i}" class="fine">${t('يشبه XXX-XXXX-XXXX-XXXX-XXXXX. لا تهمّ الشرطات ولا المسافات ولا حالة الأحرف.', 'It looks like XXX-XXXX-XXXX-XXXX-XXXXX. Dashes, spaces and capital letters do not matter.')}</small>
  </form>
  ${status(id, note)}
  <p class="fine">${t('عند فتح الوثائق يُحفظ مفتاحها على هذا الجهاز فقط حتى لا تكتب الرمز مرة أخرى. الرمز نفسه لا يُحفظ، ويمكنك محو المفتاح في أي وقت.', 'When the documents open, their key is kept on this device only, so you do not have to type the code again. The code itself is not stored, and you can remove the key at any time.')}</p>`;
}

// Our own generated markup only (all text inside is escaped): move the documents' headings under this section's h2,
// and let wide tables scroll sideways on narrow screens.
const fit = (html) => html
  .replace(/<(\/?)h([1-6])([ >])/g, (_, slash, n, rest) => `<${slash}h${Math.min(6, Number(n) + 2)}${rest}`)
  .replace(/<table>/g, `<div class="table-scroll" role="region" tabindex="0" aria-label="${t('جدول', 'Table')}"><table>`)
  .replace(/<\/table>/g, '</table></div>');

function docsHtml(id, d) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const doc = (kind, label) => `<section class="gate-doc" aria-label="${label}"><div class="prose" lang="${lang}" dir="${dir}">${fit(mdToHtml(render(d[kind], d.model, lang, 'base'), { idPrefix: `${kind}-` }))}</div></section>`;
  return `${heading()}
  <p class="fine">${t('فُتحت على هذا الجهاز برمزك. الأرقام هي تخمينات السيناريو الأساسي من نموذج الحاسبة نفسه.', 'Opened on this device with your code. The figures are the base-scenario guesses from the same model as the calculator.')} ${forgetBtn()}</p>
  ${status(id)}
  ${doc('prd', t('وثيقة متطلبات المنتج', 'Product requirements document'))}
  ${doc('report', t('التقرير التجاري', 'Business report'))}`;
}

const failHtml = (id, reason) => `${heading()}${status(id, MSG[reason]())}<p class="actions"><button type="button" class="btn" data-gate-retry aria-describedby="gate-st-${esc(id)}">${t('حاول مرة أخرى', 'Try again')}</button> ${forgetBtn()}</p>`;

function storedKey() {
  const v = store.get(SLOT, null);
  if (!v || !validRelease(v.release)) return null;
  const key = keyFromB64(v.key);
  return key ? { release: v.release, key } : null;
}

function forget() {
  store.set(SLOT, null); // store falls back to memory, so clear that copy too
  try { localStorage.removeItem(SLOT); } catch { /* storage blocked */ }
  S.key = null;
  S.release = null;
  S.docs.clear();
}

async function fetchJson(url) {
  const res = await fetch(new URL(url, BASE), url === 'current.json' ? { cache: 'no-store' } : {});
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

function probe() {
  if (S.probe && S.probe.state !== 'offline') return Promise.resolve(S.probe);
  S.asking ??= (async () => {
    try {
      const res = await fetch(new URL('current.json', BASE), { cache: 'no-store' });
      if (!res.ok) return { state: 'none' }; // 404: nothing sealed yet
      const release = (await res.json())?.release;
      return validRelease(release) ? { state: 'live', release } : { state: 'none' };
    } catch {
      return { state: 'offline' };
    }
  })().then((p) => { S.probe = p; S.asking = null; return p; });
  return S.asking;
}

// Decide who holds the key for this release. Returns true when a key is ready.
function settleKey() {
  const p = S.probe;
  if (p.state === 'live') {
    if (S.key && S.release === p.release) return true;
    const st = storedKey();
    if (st && st.release === p.release) { S.key = st.key; S.release = st.release; return true; }
    if (st || (S.key && S.release !== p.release)) { forget(); S.note = 'stale'; }
    return false;
  }
  // Offline and current.json never seen: open the stored release from what the service worker kept.
  if (!S.key) {
    const st = storedKey();
    if (st) { S.key = st.key; S.release = st.release; }
  }
  return Boolean(S.key);
}

const docKey = (id) => `${S.release}/${id}/${lang}`;
const liveBox = (id, l) => (lang === l ? Array.from(document.querySelectorAll('[data-gate]')).find((b) => b.dataset.gate === id) ?? null : null);

const insecureHtml = (id) => `${heading()}${status(id, MSG.insecure())}`;
const loadingHtml = (id) => `${heading()}${status(id, t('جارٍ فتح الوثائق…', 'Opening the documents…'))}`;

/** Placeholder like calcSection. Renders the known state at once so redraws (and language switches) do not flash. */
export function gateSection(id) {
  let inner = preparing();
  let ready = '';
  const p = S.probe;
  if (p?.state === 'live' && !hasCrypto()) { inner = insecureHtml(id); ready = 'insecure'; } else if (p?.state === 'live' || (p?.state === 'offline' && S.key)) {
    if (!settleKey()) { if (p.state === 'live') { inner = formHtml(id); ready = 'form'; } } else if (S.docs.has(docKey(id))) { inner = docsHtml(id, S.docs.get(docKey(id))); ready = 'docs'; } else { inner = loadingHtml(id); ready = 'loading'; }
  }
  return `<section class="gate" data-gate="${esc(id)}"${ready ? ` data-ready="${ready}"` : ''} aria-labelledby="gateH">${inner}</section>`;
}

// Replacing the box destroys the focused control (retry, submit), so put keyboard focus somewhere sensible again.
function show(box, html, ready) {
  const had = box.contains(document.activeElement);
  box.innerHTML = html;
  box.dataset.ready = ready;
  if (!had) return;
  const target = ready === 'fail' ? box.querySelector('[data-gate-retry]') : ready === 'form' ? box.querySelector('input[name="code"]') : box.querySelector('#gateH');
  target?.focus();
}

// Fetch, decrypt and check one idea's documents in one language. One request per document at a time, cached for the visit.
function fetchDocs(id, l) {
  const k = `${S.release}/${id}/${l}`;
  if (S.docs.has(k)) return Promise.resolve('ok');
  if (S.loading.has(k)) return S.loading.get(k);
  const key = S.key;
  const release = S.release;
  const job = (async () => {
    let down = false;
    const fetchBytes = async (url) => {
      let res;
      try { res = await fetch(new URL(url, BASE)); } catch (e) { down = true; throw e; }
      if (!res.ok) throw new Error(String(res.status));
      return new Uint8Array(await res.arrayBuffer());
    };
    const [docs, model] = await Promise.all([openDocuments(key, release, id, l, fetchBytes), loadModel(id).catch(() => null)]);
    if (!docs || !model) return down || !model ? 'offline' : 'corrupt';
    try { render(docs.prd, model, l); render(docs.report, model, l); } catch { return 'corrupt'; }
    if (S.key === key && S.release === release) S.docs.set(k, { ...docs, model }); // not if the key was forgotten meanwhile
    return 'ok';
  })().finally(() => S.loading.delete(k));
  S.loading.set(k, job);
  return job;
}

async function openDocs(id, { focus = false } = {}) {
  const l = lang;
  const result = await fetchDocs(id, l);
  const box = liveBox(id, l);
  if (!box) return;
  if (result !== 'ok') { show(box, failHtml(id, result), 'fail'); return; }
  if (!S.docs.has(docKey(id))) return;
  show(box, docsHtml(id, S.docs.get(docKey(id))), 'docs');
  S.note = '';
  if (focus) box.querySelector('#gateH')?.focus();
}

function showForm(box, id, { focus = false } = {}) {
  show(box, formHtml(id), 'form');
  if (focus) box.querySelector('input[name="code"]')?.focus();
}

function wire(box, id) {
  let busy = false;
  box.onsubmit = async (e) => {
    if (!e.target.matches('[data-gate-form]')) return;
    e.preventDefault();
    if (busy) return;
    const l = lang;
    const input = e.target.querySelector('input[name="code"]');
    const btn = e.target.querySelector('button[type="submit"]');
    const st = box.querySelector('.gate-status');
    busy = true;
    btn.disabled = true;
    input.removeAttribute('aria-invalid');
    st.textContent = t('جارٍ التحقق من الرمز… قد يستغرق ذلك بضع ثوانٍ.', 'Checking the code… this can take a few seconds.');
    const r = await unlockWith(input.value, fetchJson);
    busy = false;
    btn.disabled = false;
    if (!r.ok) {
      const b = liveBox(id, l);
      if (!b) return;
      const field = b.querySelector('input[name="code"]');
      b.querySelector('.gate-status').textContent = MSG[r.reason]();
      if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
      return;
    }
    S.key = r.key;
    S.release = r.release;
    S.probe = { state: 'live', release: r.release };
    S.note = '';
    S.docs.clear();
    store.set(SLOT, { release: r.release, key: keyToB64(r.key) });
    await openDocs(id, { focus: true });
  };
  box.oninput = (e) => { if (e.target.name === 'code') e.target.removeAttribute('aria-invalid'); };
  box.onclick = (e) => {
    if (e.target.closest('[data-gate-forget]')) {
      forget();
      S.note = 'forgot';
      if (S.probe?.state === 'live') showForm(box, id, { focus: true });
      else { show(box, preparing(), ''); box.querySelector('#gateH')?.focus(); }
    } else if (e.target.closest('[data-gate-retry]')) {
      mountGate(box);
    }
  };
}

export async function mountGate(box) {
  if (!box) return;
  const id = box.dataset.gate;
  const l = lang;
  wire(box, id);
  const p = await probe();
  const b = liveBox(id, l);
  if (!b) return;
  if (b !== box) wire(b, id);
  if (p.state === 'none') return; // nothing sealed: the "being prepared" paragraph stays
  // No crypto.subtle (plain-http host): say so, and leave any stored key alone for when the page is opened over https.
  if (!hasCrypto()) {
    if (p.state === 'live' && b.dataset.ready !== 'insecure') show(b, insecureHtml(id), 'insecure');
    return;
  }
  if (!settleKey()) {
    if (p.state === 'live' && b.dataset.ready !== 'form') showForm(b, id);
    return;
  }
  if (b.dataset.ready === 'docs' && S.docs.has(docKey(id))) return;
  if (!S.docs.has(docKey(id)) && b.dataset.ready !== 'loading') show(b, loadingHtml(id), 'loading');
  await openDocs(id);
}
