// The library: both complete books, read in the app or as the print PDF, plus Sudan ID (Stripe Identity) role access to BrainSAIT Bookstore & business project docs.
import { BOOKS } from '../data/media.js';
import { $, $$, applyLang, copyText, esc, lang, params, store, t, toast } from './core.js';
import { href, onView, route, setTitle, setUrl } from './router.js';

const tocs = new Map();
const pages = new Map();
export const OFFLINE_CACHE = 'vs-offline-v1';
const BOOKS_STORE_URL = 'https://fadil369.github.io/books/';
const STRIPE_VERIFY_ORIGIN = 'https://verify.stripe.com';
const DEFAULT_STRIPE_ACCOUNT = 'acct_1NU4x3HNiG2Z9ziC';
const SUDAN_OID = '1.3.6.1.4.1.61026';
const ACCESS_KEY = 'vs-sudan-id-access';
const PENDING_SESSION_KEY = 'vs-pending-stripe-session';
const SESSION_ID_RE = /^vs_[A-Za-z0-9_]{8,128}$/;
const ACCOUNT_ID_RE = /^acct_[A-Za-z0-9_]{6,64}$/;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}$/;
const SAFE_REF_RE = /[^A-Za-z0-9._:-]/g;

const BRAINSAIT_CATALOG = [
  {
    sku: 'dark-and-lemon-full-2026-11-04',
    productId: 'prod_VZKSkgsNLP9oeS',
    ar: 'الأخضر الليموني — الرواية الكاملة (عربي + إنجليزي)',
    en: 'Dark and Lemon — Full Novel (EN + AR)',
  },
  {
    sku: 'brain-frameworks',
    productId: 'prod_RFub5nAxQ0npZb',
    ar: 'أطر برين المعرفية والتفكير المنظومي',
    en: 'Brain Frameworks — Systems & Strategic Models',
  },
  {
    sku: 'personal-growth',
    productId: 'prod_RFuohmQ7RjFS5n',
    ar: 'النمو الشخصي والقيادة الفاعلة',
    en: 'Personal Growth & Executive Mastery',
  },
  {
    sku: '0-to-1-linc',
    productId: 'prod_RFuPotSWcFOcaf',
    ar: 'من الصفر إلى الواحد — بناء المشاريع (0 to 1 Linc)',
    en: '0 to 1 Linc — Venture Building Playbook',
  },
  {
    sku: 'brainlinc',
    productId: 'prod_RFt9s7RWAEgT7W',
    ar: 'منظومة برين لينك للتكامل الرقمي (BrainLinc)',
    en: 'BrainLinc — Digital Intelligence Suite',
  },
];

const ACCESS_ROLES = [
  {
    id: 'citizen',
    ar: 'مواطن سوداني',
    en: 'Sudanese Citizen',
    scopeAr: 'وصول مجاني غير محدود لجميع كتب متجر برين سايت + وثائق المشاريع التعاونية والمحلية.',
    scopeEn: 'Free unlimited access to the entire BrainSAIT Bookstore + community & cooperative project docs.',
    docs: [
      { ar: 'نماذج المشاريع التعاونية والإنتاجية', en: 'Cooperative & Venture Models', view: 'ideas' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'حقيبة الإنتاج وحاسبة الأثر — سودان تُنتِج', en: 'Production Toolkit & Impact Calculator', view: 'home' },
    ],
  },
  {
    id: 'entrepreneur',
    ar: 'رائد أعمال ومؤسس مشروع',
    en: 'Business & Venture Founder',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + كامل وثائق مشاريع الأعمال، حاسبات الجدوى، وخرائط التنفيذ.',
    scopeEn: 'Free unlimited Bookstore access + full business project docs, feasibility calculators, and execution playbooks.',
    docs: [
      { ar: 'دليل أفكار المشاريع وحاسبات الجدوى المالية', en: 'Venture Blueprints & Financial Calculators', view: 'ideas' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'ممرات النيل السيادية ومبادرات البحث والابتكار', en: 'NUS Sovereign Corridors & 5 R&I Initiatives', view: 'nus' },
      { ar: 'مصفوفة تنفيذ الأيام الـ٥٠٠', en: '500-Day Execution Matrix', view: 'os' },
    ],
  },
  {
    id: 'researcher',
    ar: 'باحث وأكاديمي',
    en: 'Researcher & Educator',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + أوراق السياسات، الأرشيف، ومختبر الهوية والمواطنة.',
    scopeEn: 'Free unlimited Bookstore access + policy whitepapers, archives, and the Identity & Citizenship Studio.',
    docs: [
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
      { ar: 'المواد الدستورية والأرشيف والمعجم النيلي', en: 'Constitutional Articles, Archives & Lexicon', view: 'studio' },
      { ar: 'الوزارات المقترحة ومواثيق الحوكمة', en: 'Proposed Ministries & Governance Charters', view: 'ministries' },
    ],
  },
  {
    id: 'diaspora',
    ar: 'سوداني بالخارج',
    en: 'Diaspora Builder',
    scopeAr: 'وصول مجاني غير محدود لمتجر الكتب + وثائق مشاريع الاستثمار العابر للحدود وممرات الأعمال.',
    scopeEn: 'Free unlimited Bookstore access + cross-border venture docs, diaspora syndication, and NUS corridors.',
    docs: [
      { ar: 'مشاريع الأعمال والتعاونيات العابرة للحدود', en: 'Diaspora & Cooperative Venture Blueprints', view: 'ideas' },
      { ar: 'ممرات النيل السيادية (سلة الغذاء، الطاقة، الموانئ)', en: 'NUS Economic Corridors (Food, Energy, Ports)', view: 'nus' },
      { ar: 'وثيقة المنصة الوطنية للذكاء الاصطناعي السيادي (PDF)', en: 'National Sovereign AI Platform V1.0 (PDF)', href: 'media/documents/national-sovereign-ai-platform-v1.0.pdf', external: true },
    ],
  },
];

let sessionNotice = null;
let recheckTimer = null;
let lastCopyAnnouncement = '';
const copyTimers = new WeakMap();

function validRole(role) {
  return ACCESS_ROLES.some((r) => r.id === role) ? role : 'entrepreneur';
}

function sanitizeRef(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(SAFE_REF_RE, '').slice(0, 24);
}

/** Structured exact-origin check using the Origin API with a tuple-origin URL fallback. */
function isTrustedSameOrigin(candidateUrl, trustedOriginUrl) {
  try {
    if ('Origin' in globalThis && typeof globalThis.Origin?.from === 'function') {
      return globalThis.Origin.from(candidateUrl).isSameOrigin(globalThis.Origin.from(trustedOriginUrl));
    }
    const candidate = new URL(candidateUrl);
    const trusted = new URL(trustedOriginUrl);
    return candidate.origin !== 'null' && candidate.origin === trusted.origin;
  } catch {
    return false;
  }
}

function isLocalhostHost(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

function stripeConfig() {
  const rawAccount = $('meta[name="vs-stripe-account"]')?.content?.trim() || '';
  const account = ACCOUNT_ID_RE.test(rawAccount) ? rawAccount : DEFAULT_STRIPE_ACCOUNT;

  // Allow ?verify_api override strictly during local loopback development, never on public origins.
  const fromParam = isLocalhostHost(location.hostname) ? params.get('verify_api')?.trim() : '';
  const fromMeta = $('meta[name="vs-stripe-verify-url"]')?.content?.trim() || '';
  const rawApi = fromParam || fromMeta;
  let apiBase = '';
  if (rawApi) {
    try {
      const parsed = new URL(rawApi, location.href);
      const allowedProtocol = parsed.protocol === 'https:' || (parsed.protocol === 'http:' && isLocalhostHost(parsed.hostname));
      if (parsed.origin !== 'null' && allowedProtocol) {
        const cleanPath = parsed.pathname.replace(/\/create-verification-session\/?$/, '').replace(/\/+$/, '');
        apiBase = `${parsed.origin}${cleanPath}`;
      }
    } catch {
      apiBase = '';
    }
  }

  const fromFlowParam = isLocalhostHost(location.hostname) ? params.get('verify_flow')?.trim() : '';
  const fromFlowMeta = $('meta[name="vs-stripe-verify-flow"]')?.content?.trim() || '';
  const rawFlow = fromFlowParam || fromFlowMeta;
  let flowUrl = '';
  if (rawFlow) {
    try {
      const parsedFlow = new URL(rawFlow);
      if (isTrustedSameOrigin(parsedFlow.href, STRIPE_VERIFY_ORIGIN) && /^(?:\/v\/[A-Za-z0-9_-]+)\/?$/.test(parsedFlow.pathname)) {
        flowUrl = `${parsedFlow.origin}${parsedFlow.pathname.replace(/\/$/, '')}`;
      }
    } catch {
      flowUrl = '';
    }
  }

  const tier = apiBase ? 'api' : (flowUrl ? 'flow' : 'preview');
  return { account, apiBase, flowUrl, tier };
}

function readPendingSession() {
  try {
    const raw = sessionStorage.getItem(PENDING_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!SESSION_ID_RE.test(parsed?.sessionId || '')) return null;
    if (Date.now() - Number(parsed.ts || 0) > 60 * 60 * 1000) {
      sessionStorage.removeItem(PENDING_SESSION_KEY);
      return null;
    }
    return {
      sessionId: parsed.sessionId,
      role: validRole(parsed.role),
      ref: sanitizeRef(parsed.ref || ''),
    };
  } catch {
    return null;
  }
}

function writePendingSession(data) {
  try {
    sessionStorage.setItem(PENDING_SESSION_KEY, JSON.stringify({ ...data, ts: Date.now() }));
  } catch {
    /* sandboxed context without sessionStorage */
  }
}

function clearPendingSession() {
  try {
    sessionStorage.removeItem(PENDING_SESSION_KEY);
  } catch {
    /* sandboxed context without sessionStorage */
  }
}

function getAccessState() {
  const saved = store.get(ACCESS_KEY, null);
  const cfg = stripeConfig();
  const role = validRole(saved?.role);
  const savedMode = typeof saved?.mode === 'string' ? saved.mode : 'preview';
  const rawExpiresAt = typeof saved?.expiresAt === 'string' ? saved.expiresAt.trim() : '';
  const expMs = rawExpiresAt ? Date.parse(rawExpiresAt) : NaN;
  const hasFutureExpiry = Boolean(rawExpiresAt) && Number.isFinite(expMs) && expMs > Date.now();
  const hasCryptographicProof = (savedMode === 'stripe-live' || savedMode === 'stripe-test')
    && SESSION_ID_RE.test(saved?.sessionId || '')
    && typeof saved?.passToken === 'string'
    && saved.passToken.includes('.')
    && hasFutureExpiry;

  // Require unexpired cryptographic proof for Stripe-verified sessions (and whenever the live API worker is configured).
  let verified = Boolean(saved?.verified) && (hasCryptographicProof || !savedMode.startsWith('stripe-'));
  let mode = hasCryptographicProof ? savedMode : 'preview';
  if (cfg.tier === 'api' && !hasCryptographicProof) {
    verified = false;
    mode = 'api';
  } else if (!verified) {
    mode = cfg.tier;
  }

  return {
    verified,
    mode,
    role,
    ref: sanitizeRef(saved?.ref || ''),
    email: typeof saved?.email === 'string' && EMAIL_RE.test(saved.email) ? saved.email : '',
    sessionId: verified && (SESSION_ID_RE.test(saved?.sessionId || '') || String(saved?.sessionId || '').startsWith('vs_preview_')) ? saved.sessionId : '',
    account: ACCOUNT_ID_RE.test(saved?.account || '') ? saved.account : cfg.account,
    passToken: hasCryptographicProof ? saved.passToken : '',
    verifiedAt: verified && typeof saved?.verifiedAt === 'string' ? saved.verifiedAt.slice(0, 10) : '',
    expiresAt: hasCryptographicProof ? rawExpiresAt : '',
  };
}

function saveAccessState(next) {
  store.set(ACCESS_KEY, next);
}

function bookstoreGrantUrl(state, sku = '') {
  const url = new URL(BOOKS_STORE_URL);
  if (sku) url.searchParams.set('sku', sku);
  if (state.verified) {
    url.searchParams.set('oid', SUDAN_OID);
    url.searchParams.set('role', state.role);
    url.searchParams.set('access', 'unlimited');
    url.searchParams.set('acct', state.account || DEFAULT_STRIPE_ACCOUNT);
    url.searchParams.set('verifier', state.mode.startsWith('stripe-') ? 'stripe-identity' : 'preview');
    if (state.passToken) url.searchParams.set('pass', state.passToken);
  }
  return url.href;
}

function formatAccessPass(state) {
  const lines = [
    'BrainSAIT Sudan ID Access Pass',
    `Account: ${state.account || DEFAULT_STRIPE_ACCOUNT} (BRAINSAIT LTD)`,
    `Verifier: ${state.mode === 'stripe-live' ? 'Stripe Identity (Live Verified)' : state.mode === 'stripe-test' ? 'Stripe Identity (Test Verified)' : 'Offline Preview Simulation'}`,
    `OID: ${SUDAN_OID}`,
    `Role: ${state.role}`,
    `Ref: ${state.ref || 'SD-61026'}`,
    `Session: ${state.sessionId || 'n/a'}`,
    state.verifiedAt ? `Verified: ${state.verifiedAt}` : '',
    state.expiresAt ? `Expires: ${state.expiresAt.slice(0, 10)}` : '',
    state.passToken ? `Signed-Pass: ${state.passToken}` : '',
    `Bookstore: ${bookstoreGrantUrl(state)}`,
  ];
  return lines.filter(Boolean).join('\n');
}

function cleanCallbackUrlParams() {
  const now = new URLSearchParams(location.search);
  const callbackKeys = ['vs_return', 'vs_session', 'vs_role', 'vs_verify_status', 'vs_ref'];
  if (!callbackKeys.some((k) => now.has(k))) return;
  for (const k of callbackKeys) now.delete(k);
  const search = now.toString();
  setUrl((search ? `?${search}` : location.pathname) + location.hash, true);
}

async function verifyStripeSession(sessionId, roleHint, refHint = '') {
  const cfg = stripeConfig();
  if (!cfg.apiBase || !SESSION_ID_RE.test(sessionId)) return;
  clearTimeout(recheckTimer);
  sessionNotice = { kind: 'checking', sessionId, role: validRole(roleHint) };
  renderAccess();

  try {
    const checkUrl = new URL(`${cfg.apiBase}/verify-session`);
    checkUrl.searchParams.set('session_id', sessionId);
    if (roleHint) checkUrl.searchParams.set('role', validRole(roleHint));
    const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(12_000) : undefined;
    const res = await fetch(checkUrl.href, { headers: { Accept: 'application/json' }, signal });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      sessionNotice = { kind: 'error', sessionId };
      renderAccess();
      return;
    }

    if (data.verified === true && data.status === 'verified') {
      clearPendingSession();
      sessionNotice = { kind: 'verified', livemode: Boolean(data.livemode) };
      const currentState = getAccessState();
      saveAccessState({
        ...currentState,
        verified: true,
        mode: data.livemode ? 'stripe-live' : 'stripe-test',
        role: validRole(data.role || roleHint || currentState.role),
        ref: sanitizeRef(data.ref || refHint || currentState.ref || 'SD-61026'),
        sessionId: data.session_id || sessionId,
        account: ACCOUNT_ID_RE.test(data.account || '') ? data.account : cfg.account,
        passToken: typeof data.pass_token === 'string' ? data.pass_token : '',
        verifiedAt: String(data.verified_at || new Date().toISOString()).slice(0, 10),
        expiresAt: typeof data.expires_at === 'string' ? data.expires_at : '',
      });
      renderAccess();
      toast(t('تم التحقق من الهوية عبر Stripe Identity وتفعيل الوصول المجاني غير المحدود.', 'Sudan ID verified via Stripe Identity — free unlimited access unlocked.'));
      return;
    }

    if (data.status === 'processing') {
      sessionNotice = { kind: 'processing', sessionId, role: validRole(data.role || roleHint) };
      renderAccess();
      const delay = Math.min(8000, Math.max(2000, Number(data.retry_after_ms) || 3500));
      recheckTimer = setTimeout(() => {
        if (sessionNotice?.kind === 'processing' && sessionNotice.sessionId === sessionId) {
          verifyStripeSession(sessionId, roleHint, refHint);
        }
      }, delay);
      return;
    }

    clearPendingSession();
    sessionNotice = {
      kind: 'requires_input',
      status: data.status || 'requires_input',
      ocrLatinHint: Boolean(data.ocr_latin_hint),
      sessionId,
    };
    renderAccess();
  } catch {
    sessionNotice = { kind: 'error', sessionId };
    renderAccess();
  }
}

function hydrateStripeCallback() {
  const cfg = stripeConfig();
  const rawSession = params.get('vs_session')?.trim() || '';
  const urlRole = params.get('vs_role')?.trim() || '';
  const isReturn = params.get('vs_return') === '1' || Boolean(rawSession) || params.has('vs_verify_status');
  const pending = readPendingSession();

  // Never trust spoofed ?vs_verify_status=verified query parameters; clean callback params from URL.
  cleanCallbackUrlParams();

  if (cfg.tier === 'api') {
    const sessionId = SESSION_ID_RE.test(rawSession) ? rawSession : (pending?.sessionId || '');
    const roleHint = urlRole || pending?.role || getAccessState().role;
    const refHint = pending?.ref || '';
    if (sessionId && (isReturn || pending)) {
      verifyStripeSession(sessionId, roleHint, refHint);
    }
  }
}

function buildStatusNoticeMessage() {
  if (!sessionNotice) return null;
  if (sessionNotice.kind === 'checking') {
    return {
      cls: 'access-status-banner',
      text: t('جارٍ التحقق من حالة جلسة Stripe Identity مباشرةً من الخادم…', 'Verifying your Stripe Identity session directly with Stripe…'),
      recheck: false,
    };
  }
  if (sessionNotice.kind === 'processing') {
    return {
      cls: 'access-status-banner',
      text: t('جلسة Stripe Identity قيد المراجعة الآلية الآن. سيتم التحديث تلقائيًا أو يمكنك إعادة الفحص.', 'Your Stripe Identity document check is currently processing. It will refresh shortly, or you can re-check now.'),
      recheck: true,
    };
  }
  if (sessionNotice.kind === 'requires_input') {
    const base = t('لم يكتمل توثيق الوثيقة بعد في جلسة Stripe Identity.', 'Document verification was not completed in Stripe Identity.');
    const ocr = sessionNotice.ocrLatinHint
      ? ' ' + t('ملاحظة مهمة: يتطلب محرك القراءة الآلية في Stripe Identity حروفًا لاتينية — استعمل جواز سفر سودانيًا مقروءًا آليًا (ICAO Latin MRZ) أو بطاقة هوية / رخصة قيادة / جوازًا دوليًا.', 'Important: Stripe Identity OCR requires Latin characters — please scan an ICAO Latin-MRZ Sudanese Passport or an international/diaspora National ID, Passport, or Driving License.')
      : '';
    return {
      cls: 'access-status-banner warn',
      text: base + ocr,
      recheck: false,
    };
  }
  if (sessionNotice.kind === 'flow_launched') {
    return {
      cls: 'access-status-banner',
      text: t('فُتحت بوابة Stripe Identity المستضافة لحساب BRAINSAIT LTD. بعد إتمام الفحص ستُسجَّل النتيجة لدى Stripe، وللتفعيل التلقائي الفوري اربط خادم workers/stripe-identity.', 'Opened the hosted Stripe Identity flow for BRAINSAIT LTD. Completion is recorded in Stripe; connect workers/stripe-identity in vs-stripe-verify-url for instant return-redirect pass issuance.'),
      recheck: false,
    };
  }
  if (sessionNotice.kind === 'error') {
    return {
      cls: 'access-status-banner warn',
      text: t('تعذّر التحقق من الجلسة مع خادم Stripe Identity. تحقق من الاتصال أو أعد الفحص.', 'Could not verify the session with the Stripe Identity worker. Check your connection or retry.'),
      recheck: Boolean(sessionNotice.sessionId),
    };
  }
  return null;
}

function renderAccess() {
  const host = $('#libAccess');
  if (!host) return;
  const cfg = stripeConfig();
  const state = getAccessState();
  const roleObj = ACCESS_ROLES.find((r) => r.id === state.role) || ACCESS_ROLES[0];
  const storeUrl = bookstoreGrantUrl(state);
  const isCryptoVerified = state.verified && state.mode.startsWith('stripe-');
  const isPreviewVerified = state.verified && !isCryptoVerified;

  const topBadgeClass = isCryptoVerified ? 'badge-emerald' : (isPreviewVerified ? 'badge-sim' : 'badge-gold');
  const topBadgeText = isCryptoVerified
    ? t('هوية سودانية موثّقة رقميًا · Stripe Identity', 'Cryptographically Verified Sudan ID · Stripe Identity')
    : isPreviewVerified
      ? t('معاينة محلية نشطة · ليست توثيقًا حيًا', 'Offline Preview Unlocked · Simulation Only')
      : t('بوابة الوصول المجاني · Stripe Identity + OID 61026', 'Free Unlimited Access · Stripe Identity + OID 61026');

  const modeBanner = cfg.tier === 'preview'
    ? `<p class="sim-note">${esc(t('وضع معاينة التوثيق دون خادم: هذه النسخة الثابتة على GitHub Pages تعرض تجربة الأدوار محليًا ولا تُجري فحص هوية فعليًا بعد. لتفعيل التوثيق الحي لحساب BRAINSAIT LTD، اربط عنوان خادم workers/stripe-identity في <meta name="vs-stripe-verify-url"> أو رابط تدفق Stripe المستضاف في <meta name="vs-stripe-verify-flow">.', 'Offline verification preview: this static GitHub Pages build demonstrates role-based access locally without live KYC yet. Connect workers/stripe-identity in <meta name="vs-stripe-verify-url"> (or a hosted flow in <meta name="vs-stripe-verify-flow">) for live BRAINSAIT LTD Stripe Identity verification.'))}</p>`
    : cfg.tier === 'flow'
      ? `<p class="sim-note">${esc(t('وضع تدفق Stripe المستضاف (verify.stripe.com): يُرسل التوثيق مباشرةً إلى حساب BRAINSAIT LTD مع معرّف الدور و OID 1.3.6.1.4.1.61026. لإصدار بطاقة وصول موقّعة تلقائيًا عند العودة، اربط خادم workers/stripe-identity.', 'Hosted Stripe Identity Flow mode (verify.stripe.com): submits verification directly to BRAINSAIT LTD tagged with your role and OID 1.3.6.1.4.1.61026. Connect workers/stripe-identity for automatic signed pass issuance on return.'))}</p>`
      : '';

  const rolePills = ACCESS_ROLES.map((r) => `
    <button type="button" class="pill${r.id === state.role ? ' active' : ''}" data-access-role="${esc(r.id)}" aria-pressed="${r.id === state.role}">
      ${esc(t(r.ar, r.en))}
    </button>`).join('');

  const catalogItems = BRAINSAIT_CATALOG.map((item) => {
    const label = esc(t(item.ar, item.en));
    if (!state.verified) {
      return `<li class="locked-doc"><span>${label}</span><span class="badge">${esc(t('مجاني بعد التوثيق', 'Free once verified'))}</span></li>`;
    }
    const itemUrl = bookstoreGrantUrl(state, item.sku);
    return `<li><a href="${esc(itemUrl)}" target="_blank" rel="noopener">${label}</a><span class="badge ${isCryptoVerified ? 'badge-emerald' : 'badge-sim'}">${esc(isCryptoVerified ? t('إعفاء كامل · مجاني', '100% Free Waiver') : t('معاينة مجانية', 'Preview Waiver'))}</span></li>`;
  }).join('');

  const docsList = roleObj.docs.map((d) => {
    const label = esc(t(d.ar, d.en));
    if (!state.verified) return `<li class="locked-doc"><span>${label}</span><span class="badge">${esc(t('يُفتح بعد التوثيق', 'Unlocks after verification'))}</span></li>`;
    const unlockedBadge = `<span class="badge ${isCryptoVerified ? 'badge-emerald' : 'badge-sim'}">${esc(isCryptoVerified ? t('مجاني · مفتوح', 'Free · Unlocked') : t('مفتوح (معاينة)', 'Unlocked (Preview)'))}</span>`;
    if (d.external) return `<li><a href="${esc(d.href)}" target="_blank" rel="noopener">${label}</a>${unlockedBadge}</li>`;
    return `<li><a href="${href(d.view)}" data-go="${esc(d.view)}">${label}</a>${unlockedBadge}</li>`;
  }).join('');

  const verifyBtnLabel = cfg.tier === 'api'
    ? t('وثّق الهوية السودانية عبر Stripe Identity', 'Verify Sudan ID with Stripe Identity')
    : cfg.tier === 'flow'
      ? t('افتح فحص الهوية عبر Stripe Identity', 'Open Stripe Identity Verification')
      : t('جرّب معاينة الوصول (محاكاة دون خادم)', 'Try role access preview (offline simulation)');

  host.innerHTML = `
    <div class="access-head">
      <div>
        <span class="badge ${topBadgeClass}">${esc(topBadgeText)}</span>
        <h2 id="libAccessHeading">${esc(t('مكتبة برين سايت ووثائق مشاريع الأعمال', 'BrainSAIT Bookstore & Business Projects Docs'))}</h2>
        <p class="fine">${esc(t('توثيق الهوية السودانية (OID 1.3.6.1.4.1.61026) عبر Stripe Identity لحساب BRAINSAIT LTD يمنحك إعفاءً كاملاً ووصولاً مجانيًا غير محدود لكل إصدارات متجر برين سايت ووثائق مشاريع الأعمال وفق دورك.', 'Verifying your Sudan ID (OID 1.3.6.1.4.1.61026) via Stripe Identity for BRAINSAIT LTD grants a 100% fee waiver and unlimited access to all BrainSAIT Bookstore titles and role-specific business project documentation.'))}</p>
      </div>
    </div>

    ${modeBanner}
    <div id="libAccessNotice" role="status" aria-live="polite"></div>

    <div class="access-panel">
      <div class="access-controls">
        <fieldset class="access-fieldset">
          <legend>${esc(t('١. اختر دورك للوصول إلى الوثائق', '1. Select your access role'))}</legend>
          <div class="access-roles">${rolePills}</div>
          <p class="fine access-scope">${esc(t(roleObj.scopeAr, roleObj.scopeEn))}</p>
        </fieldset>

        <p class="fine access-doc-hint" id="sudanIdDocHint">${esc(t('الوثائق المقبولة في Stripe Identity: جواز سفر سوداني مقروء آليًا بالحروف اللاتينية (ICAO MRZ)، أو بطاقة هوية وطنية / رخصة قيادة / جواز سفر دولي للسودانيين بالخارج (لا تدعم القراءة الآلية البطاقات المكتوبة بالعربية فقط دون حقل لاتيني).', 'Accepted documents in Stripe Identity: ICAO machine-readable Sudanese Passport (with Latin MRZ), or an international/diaspora National ID, Passport, or Driving License (Arabic-only cards without Latin fields cannot be OCR-scanned).'))}</p>

        <div class="access-verify-row">
          <div class="field">
            <label for="sudanIdRef">${esc(t('٢. مرجع الهوية / OID 61026 (اختياري — آخر ٤ أرقام فقط)', '2. Sudan ID / OID 61026 reference (optional — last 4 digits only)'))}</label>
            <input type="text" id="sudanIdRef" dir="ltr" maxlength="24" autocomplete="off" aria-describedby="sudanIdDocHint" placeholder="SD-61026-XXXX">
          </div>
          ${cfg.tier !== 'preview' ? `
          <div class="field">
            <label for="sudanIdEmail">${esc(t('البريد الإلكتروني لإيصال التوثيق (اختياري)', 'Email for verification receipt (optional)'))}</label>
            <input type="email" id="sudanIdEmail" dir="ltr" maxlength="190" autocomplete="email" inputmode="email" placeholder="name@example.com">
          </div>` : ''}
          <div class="actions">
            ${state.verified
              ? `<span class="copy-wrap">
                   <button type="button" class="btn btn-outline" command="--copy" commandfor="accessPassCode">${esc(t('انسخ بطاقة الوصول', 'Copy access pass'))}</button>
                   <span class="copy-tip" role="status"></span>
                 </span>
                 <button type="button" class="link-btn" data-access-reset>${esc(t('إعادة ضبط التوثيق', 'Reset verification'))}</button>`
              : `<button type="button" class="btn btn-primary" data-access-verify>${esc(verifyBtnLabel)}</button>`
            }
          </div>
        </div>

        ${state.verified ? `
        <div class="access-pass-box">
          <div class="access-card-top">
            <strong>${esc(t('بطاقة الوصول المفعّلة (OID 1.3.6.1.4.1.61026)', 'Active Access Pass (OID 1.3.6.1.4.1.61026)'))}</strong>
            <span class="badge ${isCryptoVerified ? 'badge-emerald' : 'badge-sim'}" dir="ltr">${esc(state.account || DEFAULT_STRIPE_ACCOUNT)}</span>
          </div>
          <pre id="accessPassCode" class="code-block access-pass-code" dir="ltr"></pre>
        </div>` : ''}
      </div>

      <div class="access-grid">
        <article class="access-vault-card${isCryptoVerified ? ' access-unlocked' : ''}">
          <div class="access-card-top">
            <h3>${esc(t('متجر كتب برين سايت', 'BrainSAIT Bookstore'))}</h3>
            <span class="badge ${isCryptoVerified ? 'badge-emerald' : (isPreviewVerified ? 'badge-sim' : 'badge-gold')}">${esc(isCryptoVerified ? t('مجاني · غير محدود', 'Free · Unlimited') : isPreviewVerified ? t('معاينة مجانية', 'Preview Unlocked') : t('متجر مدفوع بدون توثيق', 'Paid without Sudan ID'))}</span>
          </div>
          <p>${esc(t('جميع إصدارات وكتب BrainSAIT الرقمية والمراجع المتخصصة على حساب BRAINSAIT LTD — مجانية بالكامل وبلا حدود لحاملي الهوية السودانية الموثّقة.', 'All BrainSAIT digital books, novels, and specialist frameworks on BRAINSAIT LTD — 100% free and unlimited for verified Sudan ID holders.'))}</p>
          <ul class="access-docs access-catalog" role="list">${catalogItems}</ul>
          <p class="fine" dir="ltr">${esc(BOOKS_STORE_URL)}</p>
          <div class="actions">
            <a class="btn ${state.verified ? 'btn-primary' : 'btn-outline'}" href="${esc(storeUrl)}" target="_blank" rel="noopener">
              ${esc(state.verified ? t('افتح متجر برين سايت (إعفاء الهوية السودانية)', 'Open BrainSAIT Bookstore (Sudan ID Waiver)') : t('تصفّح متجر برين سايت', 'Browse BrainSAIT Bookstore'))}
            </a>
          </div>
        </article>

        <article class="access-vault-card${isCryptoVerified ? ' access-unlocked' : ''}">
          <div class="access-card-top">
            <h3>${esc(t('وثائق مشاريع الأعمال', 'Business Projects Docs'))}</h3>
            <span class="badge ${isCryptoVerified ? 'badge-emerald' : (isPreviewVerified ? 'badge-sim' : 'badge-gold')}">${esc(t(roleObj.ar, roleObj.en))}</span>
          </div>
          <p>${esc(t('مخططات المشاريع، دراسات الجدوى، ووثائق البنية الاقتصادية والتقنية المخصصة لدورك.', 'Project blueprints, feasibility models, and technical/economic documentation tailored to your verified role.'))}</p>
          <ul class="access-docs" role="list">${docsList}</ul>
        </article>
      </div>
    </div>
  `;

  // Populate dynamic inputs, pass text, and live notices via DOM text properties (never innerHTML).
  const refInput = $('#sudanIdRef', host);
  if (refInput) refInput.value = state.ref;
  const emailInput = $('#sudanIdEmail', host);
  if (emailInput) emailInput.value = state.email;
  const passPre = $('#accessPassCode', host);
  if (passPre) passPre.textContent = formatAccessPass(state);

  const noticeHost = $('#libAccessNotice', host);
  const notice = buildStatusNoticeMessage();
  if (noticeHost) {
    if (notice) {
      const box = document.createElement('div');
      box.className = notice.cls;
      const p = document.createElement('p');
      p.textContent = notice.text;
      box.appendChild(p);
      if (notice.recheck) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-outline small';
        btn.setAttribute('data-access-recheck', '');
        btn.textContent = t('تحقق مجددًا من الحالة', 'Re-check status');
        box.appendChild(btn);
      }
      noticeHost.replaceChildren(box);
    } else {
      noticeHost.replaceChildren();
    }
  }
}

function legacySilentCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

async function copyPassElement(button, target) {
  const text = target?.textContent?.trim() || '';
  if (!text) return;
  const tip = button.parentElement?.querySelector('.copy-tip');
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    ok = legacySilentCopy(text);
  }
  if (!tip) return;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? t('تم النسخ', 'Copied') : t('تعذّر النسخ', 'Copy failed');
  if (message === lastCopyAnnouncement) message += '\u00A0';
  lastCopyAnnouncement = message;
  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => { tip.textContent = message; });
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2200));
}

async function startStripeVerification(button) {
  const cfg = stripeConfig();
  const state = getAccessState();
  const ref = sanitizeRef($('#sudanIdRef')?.value || state.ref || '');
  const rawEmail = ($('#sudanIdEmail')?.value || state.email || '').trim();
  const email = EMAIL_RE.test(rawEmail) ? rawEmail : '';
  saveAccessState({ ...state, ref, email });

  if (cfg.tier === 'api') {
    button.disabled = true;
    button.textContent = t('جارٍ إنشاء جلسة Stripe Identity…', 'Starting Stripe Identity session…');
    try {
      const returnUrl = new URL(href('library'), location.href).href;
      const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(12_000) : undefined;
      const res = await fetch(`${cfg.apiBase}/create-verification-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          role: state.role,
          country: 'SD',
          oid: SUDAN_OID,
          ref,
          email: email || undefined,
          return_url: returnUrl,
        }),
        signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
      if (!SESSION_ID_RE.test(data?.id || '') || !isTrustedSameOrigin(data?.url || '', STRIPE_VERIFY_ORIGIN)) {
        throw new Error('Untrusted Stripe verification redirect');
      }
      writePendingSession({ sessionId: data.id, role: state.role, ref });
      location.assign(data.url);
      return;
    } catch {
      button.disabled = false;
      sessionNotice = { kind: 'error', sessionId: '' };
      toast(t('تعذّر الاتصال بخادم Stripe Identity. تحقق من عنوان الخدمة وحاول مجددًا.', 'Could not reach the Stripe Identity worker. Check the endpoint and try again.'));
      renderAccess();
      return;
    }
  }

  if (cfg.tier === 'flow') {
    const flow = new URL(cfg.flowUrl);
    const clientRef = `oid:${SUDAN_OID}:role:${state.role}${ref ? ':' + ref : ''}`;
    flow.searchParams.set('client_reference_id', clientRef);
    if (email) flow.searchParams.set('prefilled_email', email);
    if (!isTrustedSameOrigin(flow.href, STRIPE_VERIFY_ORIGIN)) return;
    sessionNotice = { kind: 'flow_launched' };
    renderAccess();
    window.open(flow.href, '_blank', 'noopener,noreferrer');
    return;
  }

  const rand = new Uint32Array(2);
  crypto.getRandomValues(rand);
  const previewId = `vs_preview_${rand[0].toString(36)}${rand[1].toString(36)}`.slice(0, 22);
  sessionNotice = null;
  saveAccessState({
    ...state,
    verified: true,
    mode: 'preview',
    role: state.role,
    ref: ref || 'SD-61026',
    email,
    sessionId: previewId,
    account: cfg.account,
    passToken: '',
    verifiedAt: new Date().toISOString().slice(0, 10),
    expiresAt: '',
  });
  renderAccess();
  toast(t('تم تفعيل وضع المعاينة المحلية لمتجر الكتب ووثائق المشاريع.', 'Offline preview unlocked for BrainSAIT Bookstore & business project docs.'));
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

export function loadToc(book) {
  if (!tocs.has(book)) tocs.set(book, fetchText(`assets/book/${book}/toc.json`).then(JSON.parse).catch((e) => { tocs.delete(book); throw e; }));
  return tocs.get(book);
}

export function loadUnit(book, id) {
  const key = `${book}/${id}`;
  if (!pages.has(key)) pages.set(key, fetchText(`assets/book/${key}.html`).catch((e) => { pages.delete(key); throw e; }));
  return pages.get(key);
}

export const lastRead = (book) => store.get('vs-read-' + book, null);

const bi = (ar, en) => `data-ar="${esc(ar)}" data-en="${esc(en)}">${esc(t(ar, en))}`;

function shelf() {
  $('#libShelf').innerHTML = ['ar', 'en'].map((code) => {
    const b = BOOKS[code];
    const saved = lastRead(code);
    return `<article class="book" dir="${code === 'ar' ? 'rtl' : 'ltr'}" lang="${code}">
      <a class="book-cover" href="${href('library', { book: code, ch: saved?.ch || 'front' })}" data-read="${code}" data-ch="${saved?.ch || 'front'}"><img src="${b.cover}" alt="${esc(b.title)}" width="720" height="1016" loading="lazy"></a>
      <div class="book-info"><h2>${esc(b.title)}</h2><p class="book-sub">${esc(b.subtitle)}</p><p>${esc(b.author)}</p>
        <p class="book-facts">${code === 'ar' ? `النسخة العربية، ${b.pages} صفحة، ١٤ فصلاً و٤ ملاحق` : `English edition, ${b.pages} pages, 14 chapters and 4 appendices`}</p>
        ${saved ? `<p class="book-resume">${code === 'ar' ? 'توقفت عند: ' : 'You stopped at: '}${esc(saved.title)}</p>` : ''}
        <div class="actions">
          <button type="button" class="btn btn-primary" data-read="${code}" data-ch="${saved?.ch || 'front'}">${saved ? (code === 'ar' ? 'تابع القراءة' : 'Continue reading') : (code === 'ar' ? 'اقرأ في التطبيق' : 'Read in the app')}</button>
          <a class="btn btn-outline" href="${b.pdf}" target="_blank" rel="noopener">${code === 'ar' ? 'افتح PDF' : 'Open PDF'}</a>
          <a class="btn btn-outline" href="${b.pdf}" download>${code === 'ar' ? `نزّل PDF (${b.mb} م.ب)` : `Download PDF (${b.mb} MB)`}</a>
          <button type="button" class="link-btn" data-offline="${code}">${code === 'ar' ? 'احفظ للقراءة دون إنترنت' : 'Save for offline reading'}</button>
        </div>
      </div></article>`;
  }).join('');
  renderAccess();
}

async function saveOffline(code, button) {
  if (!('caches' in window)) return toast(t('هذا المتصفح لا يتيح الحفظ دون إنترنت هنا. نزّل PDF بدلاً منه.', 'This browser cannot save pages for offline use here. Download the PDF instead.'));
  button.disabled = true;
  try {
    const toc = await loadToc(code);
    const urls = [`assets/book/${code}/toc.json`, `assets/book/${code}/search.json`, BOOKS[code].cover, ...toc.units.map((u) => `assets/book/${code}/${u.id}.html`)];
    const cache = await caches.open(OFFLINE_CACHE);
    const images = new Set();
    let count = 0;
    for (const url of urls) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(url);
      if (url.endsWith('.html')) for (const m of (await response.clone().text()).matchAll(/src="(assets\/[^"]+)"/g)) images.add(m[1]);
      await cache.put(url, response);
      count += 1;
      button.textContent = `${Math.round((count / urls.length) * 100)}%`;
    }
    await cache.addAll([...images]);
    button.textContent = t('الكتاب محفوظ على هذا الجهاز', 'Book saved on this device');
  } catch {
    button.disabled = false;
    button.textContent = t('تعذّر الحفظ. حاول ثانية.', 'Saving failed. Try again.');
  }
}

/* Reader */
let current = null;
let pendingFind = '';
export const findOnOpen = (term) => { pendingFind = term; };

const unitHref = (book, ch, h) => href('library', { book, ch, h });

function tocList(toc, book, id) {
  let html = '';
  for (const u of toc.units) {
    if (u.part) html += `<li class="toc-part">${esc(u.part.label)}: ${esc(u.part.title)}</li>`;
    const here = u.id === id;
    html += `<li><a href="${unitHref(book, u.id)}" data-read="${book}" data-ch="${u.id}"${here ? ' aria-current="page"' : ''}>${esc(u.title)}</a>`;
    if (here && u.headings.length) html += `<ol>${u.headings.map((h) => `<li class="l${h.l}"><a href="${unitHref(book, u.id, h.id)}" data-heading="${esc(h.id)}">${esc(h.t)}</a></li>`).join('')}</ol>`;
    html += '</li>';
  }
  return html;
}

function scrollToHeading(id, smooth) {
  const target = id && $('#readerBody').querySelector(`[id="${CSS.escape(id)}"]`);
  if (target) target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  return Boolean(target);
}

function highlight(term) {
  const walker = document.createTreeWalker($('#readerBody'), NodeFilter.SHOW_TEXT);
  const needle = term.toLowerCase();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.data.toLowerCase().indexOf(needle);
    if (at === -1) continue;
    const range = document.createRange();
    range.setStart(node, at);
    range.setEnd(node, at + term.length);
    const mark = document.createElement('mark');
    range.surroundContents(mark);
    mark.scrollIntoView({ block: 'center' });
    return;
  }
}

/** The book loaded but has no such chapter: say so and offer the contents, not a retry. */
function notFound(toc, book) {
  $('#readerBody').innerHTML = `<div class="load-error"><p dir="auto"><b ${bi('لا يوجد في الكتاب فصل بهذا الرابط. اختر من المحتويات.', 'This book has no chapter at that link. Choose one from the contents.')}</b></p><ol>${tocList(toc, book)}</ol></div>`;
  $('#readerNav').replaceChildren();
  $('#readerMeta').replaceChildren();
  if (!CSS.supports('animation-timeline', 'scroll()')) $('#readerProgress').style.transform = 'scaleX(0)';
  setTitle(t('الفصل غير موجود', 'Chapter not found'));
  current.missing = true;
  pendingFind = '';
  scrollTo(0, 0);
}

async function openUnit(book, id, heading) {
  const body = $('#readerBody');
  const same = current && current.book === book && current.id === id;
  current = { book, id };
  $('#libShelfWrap').hidden = true;
  const reader = $('#reader');
  reader.hidden = false;
  reader.classList.remove('toc-open');
  if (same && body.childElementCount) { if (!scrollToHeading(heading, true)) scrollTo(0, 0); return; }
  body.dir = book === 'ar' ? 'rtl' : 'ltr';
  body.lang = book;
  body.innerHTML = `<p class="loading">${t('جارٍ تحميل الفصل…', 'Loading the chapter…')}</p>`;
  try {
    const loading = loadUnit(book, id);
    loading.catch(() => {}); // reported below, once the contents show whether this chapter exists at all
    const toc = await loadToc(book);
    const index = toc.units.findIndex((u) => u.id === id);
    const unit = toc.units[index];
    const html = unit ? await loading : '';
    if (current?.book !== book || current.id !== id) return;
    $('#tocList').innerHTML = tocList(toc, book, id);
    $('#tocList').dir = body.dir;
    $('#bookSwitch').dataset.read = book === 'ar' ? 'en' : 'ar';
    $('#bookSwitch').dataset.ch = unit ? id : 'front';
    $('#bookSwitch').textContent = book === 'ar' ? 'Read in English' : 'اقرأ بالعربية';
    $('#readerPdf').href = BOOKS[book].pdf;
    if (!unit) return notFound(toc, book);
    body.innerHTML = html;
    const prev = toc.units[index - 1];
    const next = toc.units[index + 1];
    const step = (u, ar, en) => (u ? `<button type="button" class="step" data-read="${book}" data-ch="${u.id}"><span ${bi(ar, en)}</span><b dir="${body.dir}">${esc(u.title)}</b></button>` : '<span></span>');
    $('#readerNav').innerHTML = step(prev, 'السابق', 'Previous') + step(next, 'التالي', 'Next');
    const minutes = Math.max(1, Math.round(unit.words / (book === 'ar' ? 180 : 220)));
    $('#readerMeta').innerHTML = `<span ${bi(`${index + 1} من ${toc.units.length}، نحو ${minutes} دقيقة قراءة`, `${index + 1} of ${toc.units.length}, about ${minutes} min read`)}</span>`;
    store.set('vs-read-' + book, { ch: id, title: unit.title });
    setTitle(unit.title);
    requestAnimationFrame(() => {
      if (!scrollToHeading(heading)) scrollTo(0, 0);
      if (pendingFind) { highlight(pendingFind); pendingFind = ''; }
      progress();
    });
  } catch {
    if (current?.book !== book || current.id !== id) return; // the reader has already moved on
    body.innerHTML = `<div class="load-error"><p>${t('لم يُحمَّل هذا الفصل. تحقق من الاتصال ثم أعد المحاولة، أو افتح نسخة PDF.', 'This chapter did not load. Check your connection and retry, or open the PDF.')}</p><button type="button" class="btn btn-primary" data-read="${book}" data-ch="${id}">${t('أعد المحاولة', 'Retry')}</button></div>`;
    current = null;
  }
}

const supportsScrollTimeline = () => Boolean(window.CSS?.supports?.('animation-timeline', 'scroll()'));

function progress() {
  if (supportsScrollTimeline()) return;
  if (route.view !== 'library' || $('#reader').hidden || !current || current.missing) return;
  const box = $('#readerBody').getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
  $('#readerProgress').style.transform = `scaleX(${ratio})`;
}

function setSize(delta) {
  const size = Math.min(1.5, Math.max(0.85, store.get('vs-size', 1) + delta));
  store.set('vs-size', size);
  $('#reader').style.setProperty('--read-scale', size);
}

export function read(book, ch, h) {
  setUrl(unitHref(book, ch, h));
  Object.assign(route, { view: 'library', book, ch, h });
  openUnit(book, ch, h);
}

export function renderLibrary(next) {
  if (next.ch || next.book) {
    const book = next.book === 'en' || next.book === 'ar' ? next.book : lang;
    const ch = /^[\w-]+$/.test(next.ch || '') ? next.ch : 'front';
    openUnit(book, ch, next.h);
  } else {
    current = null;
    $('#reader').hidden = true;
    $('#libShelfWrap').hidden = false;
    shelf();
  }
}

export function initLibrary() {
  hydrateStripeCallback();
  onView('library', renderLibrary);
  setSize(0);
  const root = $('#pg-library');

  if ('CommandEvent' in window) {
    document.addEventListener('command', (event) => {
      if (event.command === '--copy' && event.target?.id === 'accessPassCode') {
        copyPassElement(event.source, event.target);
      }
    }, true);
  } else {
    root.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const btn = event.target.closest('button[command="--copy"]');
      if (!btn) return;
      const target = document.getElementById(btn.getAttribute('commandfor') || '');
      if (target) copyPassElement(btn, target);
    });
  }

  root.addEventListener('click', (event) => {
    const el = event.target.closest('a,button');
    if (!el) return;
    if (el.dataset.read) { if (event.metaKey || event.ctrlKey) return; event.preventDefault(); read(el.dataset.read, el.dataset.ch); }
    else if (el.dataset.heading) { event.preventDefault(); read(current.book, current.id, el.dataset.heading); }
    else if (el.dataset.anchor) { event.preventDefault(); scrollToHeading(el.dataset.anchor, true); }
    else if (el.dataset.offline) saveOffline(el.dataset.offline, el);
    else if (el.dataset.accessRole) {
      const state = getAccessState();
      const ref = sanitizeRef($('#sudanIdRef')?.value ?? state.ref ?? '');
      const rawEmail = ($('#sudanIdEmail')?.value ?? state.email ?? '').trim();
      const email = EMAIL_RE.test(rawEmail) ? rawEmail : state.email;
      saveAccessState({ ...state, role: validRole(el.dataset.accessRole), ref, email });
      renderAccess();
    }
    else if (el.hasAttribute('data-access-verify')) startStripeVerification(el);
    else if (el.hasAttribute('data-access-recheck')) {
      if (sessionNotice?.sessionId) verifyStripeSession(sessionNotice.sessionId, sessionNotice.role);
    }
    else if (el.hasAttribute('data-access-reset')) {
      clearTimeout(recheckTimer);
      clearPendingSession();
      sessionNotice = null;
      const state = getAccessState();
      saveAccessState({
        ...state,
        verified: false,
        mode: stripeConfig().tier,
        sessionId: '',
        passToken: '',
        verifiedAt: '',
        expiresAt: '',
      });
      renderAccess();
      toast(t('تمت إعادة ضبط حالة التوثيق على هذا الجهاز.', 'Verification status reset on this device.'));
    }
    else if (el.id === 'tocToggle') { const open = $('#reader').classList.toggle('toc-open'); el.setAttribute('aria-expanded', open); }
    else if (el.id === 'sizeDown') setSize(-0.1);
    else if (el.id === 'sizeUp') setSize(0.1);
    else if (el.id === 'readerShelf') { setUrl(href('library')); Object.assign(route, { view: 'library', book: undefined, ch: undefined, h: undefined }); renderLibrary(route); setTitle(); scrollTo(0, 0); }
    else if (el.id === 'readerLink') copyText(new URL(unitHref(current?.book ?? route.book, current?.id ?? route.ch, route.h), location.href).href);
    else if (el.id === 'readerPrint') print();
  });
  if (!supportsScrollTimeline()) addEventListener('scroll', progress, { passive: true });
  applyLang(root);
}

