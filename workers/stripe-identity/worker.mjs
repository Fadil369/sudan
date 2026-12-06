// BrainSAIT LTD (acct_1NU4x3HNiG2Z9ziC) — Stripe Identity Serverless Bridge for The Virtuous State
// Verifies Sudan ID / Diaspora Identity under OID 1.3.6.1.4.1.61026 and issues HMAC-SHA256 access passes
// unlocking free, unlimited access to BrainSAIT Bookstore & Business Projects documentation.
// Zero external dependencies; runs on Cloudflare Workers (ES Modules) or any WinterCG Web-API edge runtime.

const DEFAULT_ACCOUNT_ID = 'acct_1NU4x3HNiG2Z9ziC';
const DEFAULT_OID = '1.3.6.1.4.1.61026';
const DEFAULT_ALLOWED_ORIGINS = 'https://fadil369.github.io,http://localhost:8080,http://127.0.0.1:8080';
const BOOKSTORE_URL = 'https://fadil369.github.io/books/';
const STRIPE_API_BASE = 'https://api.stripe.com/v1';
const STRIPE_VERIFY_ORIGIN = 'https://verify.stripe.com';
const PASS_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const WEBHOOK_TOLERANCE_SECONDS = 300;

export const VALID_ROLES = Object.freeze(['citizen', 'entrepreneur', 'researcher', 'diaspora']);
export const UNLOCKED_SKUS = Object.freeze([
  'dark-and-lemon-full-2026-11-04',
  'personal-growth',
  'brain-frameworks',
  '0-to-1-linc',
  'brainlinc',
]);

const SESSION_ID_RE = /^vs_[A-Za-z0-9_]{8,128}$/;
const FLOW_ID_RE = /^vf_[A-Za-z0-9_]{6,128}$/;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}$/;
const SAFE_REF_RE = /[^A-Za-z0-9._:-]/g;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function parseAllowedOrigins(env) {
  const raw = String(env?.ALLOWED_ORIGINS || DEFAULT_ALLOWED_ORIGINS);
  const set = new Set();
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    try {
      const u = new URL(trimmed);
      if (u.origin !== 'null') set.add(u.origin);
    } catch {
      // Ignore malformed origin config entries
    }
  }
  return set;
}

function resolveCorsOrigin(request, allowedOrigins) {
  const origin = request.headers.get('Origin');
  if (!origin || origin === 'null') return null;
  try {
    const parsed = new URL(origin);
    return allowedOrigins.has(parsed.origin) ? parsed.origin : null;
  } catch {
    return null;
  }
}

function buildHeaders(corsOrigin, extra = {}) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    Vary: 'Origin',
    ...extra,
  });
  if (corsOrigin) {
    headers.set('Access-Control-Allow-Origin', corsOrigin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Stripe-Signature');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return headers;
}

function jsonResponse(body, status, corsOrigin, extraHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: buildHeaders(corsOrigin, extraHeaders),
  });
}

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]+$/.test(str)) {
    throw new Error('Invalid base64url segment');
  }
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqualBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function importHmacKey(secretBytes) {
  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

async function resolvePassSigningKey(env) {
  const explicit = typeof env?.ACCESS_PASS_SECRET === 'string' ? env.ACCESS_PASS_SECRET.trim() : '';
  if (explicit.length >= 16) {
    return importHmacKey(encoder.encode(explicit));
  }
  const stripeKey = typeof env?.STRIPE_SECRET_KEY === 'string' ? env.STRIPE_SECRET_KEY.trim() : '';
  if (stripeKey.length < 16) {
    throw new Error('Signing secret unavailable');
  }
  // Derive a domain-separated signing key so the Stripe API credential is never used directly as a token key.
  const master = await importHmacKey(encoder.encode(stripeKey));
  const derived = await crypto.subtle.sign(
    'HMAC',
    master,
    encoder.encode('vs-sudan-oid-1.3.6.1.4.1.61026-access-pass-v1'),
  );
  return importHmacKey(new Uint8Array(derived));
}

export async function signAccessPass(claims, env) {
  const key = await resolvePassSigningKey(env);
  const payloadSegment = toBase64Url(encoder.encode(JSON.stringify(claims)));
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadSegment));
  const sigSegment = toBase64Url(new Uint8Array(sigBuffer));
  return `${payloadSegment}.${sigSegment}`;
}

export async function verifyAccessPass(token, env) {
  if (typeof token !== 'string' || token.length > 2048) return { valid: false, reason: 'malformed_token' };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false, reason: 'malformed_token' };
  const [payloadSegment, sigSegment] = parts;
  try {
    const key = await resolvePassSigningKey(env);
    const expectedSig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payloadSegment)));
    const actualSig = fromBase64Url(sigSegment);
    if (!timingSafeEqualBytes(expectedSig, actualSig)) {
      return { valid: false, reason: 'invalid_signature' };
    }
    const claims = JSON.parse(decoder.decode(fromBase64Url(payloadSegment)));
    const now = Math.floor(Date.now() / 1000);
    if (!claims || typeof claims !== 'object') return { valid: false, reason: 'invalid_claims' };
    if (claims.exp && Number(claims.exp) <= now) return { valid: false, reason: 'expired_token' };
    const expectedOid = String(env?.SUDAN_OID || DEFAULT_OID);
    if (claims.oid !== expectedOid) return { valid: false, reason: 'oid_mismatch' };
    if (!VALID_ROLES.includes(claims.role)) return { valid: false, reason: 'invalid_role' };
    return { valid: true, claims };
  } catch {
    return { valid: false, reason: 'verification_failed' };
  }
}

function buildValidatedReturnUrl(rawUrl, role, allowedOrigins) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.origin === 'null' || !allowedOrigins.has(parsed.origin)) return null;
    const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(isLocal && parsed.protocol === 'http:')) return null;
    parsed.hash = '';
    parsed.searchParams.set('view', 'library');
    parsed.searchParams.set('vs_return', '1');
    parsed.searchParams.set('vs_role', role);
    parsed.searchParams.delete('vs_verify_status');
    parsed.searchParams.delete('vs_session');
    const sep = parsed.search ? '&' : '?';
    return `${parsed.href}${sep}vs_session={VERIFICATION_SESSION_ID}`;
  } catch {
    return null;
  }
}

function sanitizeRefHint(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(SAFE_REF_RE, '').slice(0, 24);
}

async function stripeRequest(env, path, { method = 'GET', formBody = null } = {}) {
  const apiKey = typeof env?.STRIPE_SECRET_KEY === 'string' ? env.STRIPE_SECRET_KEY.trim() : '';
  if (apiKey.length < 16) {
    return { ok: false, status: 503, error: { code: 'stripe_key_unconfigured', message: 'Stripe Identity secret is not configured on this worker.' } };
  }
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/json',
  };
  let body;
  if (formBody) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = formBody.toString();
  }
  const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(12_000) : undefined;
  const response = await fetch(`${STRIPE_API_BASE}${path}`, {
    method,
    headers,
    body,
    signal,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: {
        code: data?.error?.code || 'stripe_api_error',
        message: data?.error?.message || 'Stripe Identity API request failed.',
      },
    };
  }
  return { ok: true, status: response.status, data };
}

async function handleCreateSession(request, env, corsOrigin, allowedOrigins) {
  const originHeader = request.headers.get('Origin');
  if (originHeader && !corsOrigin) {
    return jsonResponse({ error: 'origin_not_allowed' }, 403, null);
  }
  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400, corsOrigin);
  }

  const role = VALID_ROLES.includes(payload?.role) ? payload.role : null;
  if (!role) {
    return jsonResponse({ error: 'invalid_role', allowed_roles: VALID_ROLES }, 400, corsOrigin);
  }

  const rawReturnUrl = payload?.return_url || payload?.returnUrl || '';
  const returnUrl = buildValidatedReturnUrl(rawReturnUrl, role, allowedOrigins);
  if (!returnUrl) {
    return jsonResponse({ error: 'invalid_return_url' }, 400, corsOrigin);
  }

  const accountId = String(env?.STRIPE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID);
  const oid = String(env?.SUDAN_OID || DEFAULT_OID);
  const refHint = sanitizeRefHint(payload?.ref);
  const email = typeof payload?.email === 'string' && EMAIL_RE.test(payload.email.trim()) ? payload.email.trim() : '';
  const nonce = crypto.randomUUID().replace(/-/g, '').slice(0, 12);

  const form = new URLSearchParams();
  const flowId = typeof env?.STRIPE_VERIFICATION_FLOW_ID === 'string' ? env.STRIPE_VERIFICATION_FLOW_ID.trim() : '';
  if (FLOW_ID_RE.test(flowId)) {
    form.set('verification_flow', flowId);
  } else {
    form.set('type', 'document');
    form.set('options[document][allowed_types][0]', 'id_card');
    form.set('options[document][allowed_types][1]', 'passport');
    form.set('options[document][allowed_types][2]', 'driving_license');
    form.set('options[document][require_matching_selfie]', String(env?.STRIPE_REQUIRE_SELFIE !== 'false'));
  }

  form.set('client_reference_id', `oid:${oid}:role:${role}:${nonce}`);
  form.set('return_url', returnUrl);
  form.set('metadata[account_id]', accountId);
  form.set('metadata[country_scope]', 'SD');
  form.set('metadata[oid]', oid);
  form.set('metadata[role]', role);
  form.set('metadata[grant]', 'unlimited-books-and-projects');
  form.set('metadata[bookstore]', BOOKSTORE_URL);
  if (refHint) form.set('metadata[ref_hint]', refHint);
  if (email) form.set('provided_details[email]', email);

  const result = await stripeRequest(env, '/identity/verification_sessions', {
    method: 'POST',
    formBody: form,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error.code, message: result.error.message }, result.status, corsOrigin);
  }

  const session = result.data;
  let verifyUrl = '';
  try {
    const parsedVerify = new URL(session?.url || '');
    if (parsedVerify.origin === STRIPE_VERIFY_ORIGIN) verifyUrl = parsedVerify.href;
  } catch {
    verifyUrl = '';
  }

  if (!SESSION_ID_RE.test(session?.id || '') || !verifyUrl) {
    return jsonResponse({ error: 'invalid_stripe_session_response' }, 502, corsOrigin);
  }

  return jsonResponse({
    id: session.id,
    url: verifyUrl,
    status: session.status,
    livemode: Boolean(session.livemode),
    account: accountId,
    role,
    oid,
  }, 200, corsOrigin);
}

async function handleVerifySession(request, env, corsOrigin, url) {
  const originHeader = request.headers.get('Origin');
  if (originHeader && !corsOrigin) {
    return jsonResponse({ error: 'origin_not_allowed' }, 403, null);
  }

  const sessionId = (url.searchParams.get('session_id') || '').trim();
  if (!SESSION_ID_RE.test(sessionId)) {
    return jsonResponse({ error: 'invalid_session_id' }, 400, corsOrigin);
  }

  const result = await stripeRequest(env, `/identity/verification_sessions/${encodeURIComponent(sessionId)}`);
  if (!result.ok) {
    return jsonResponse({ error: result.error.code, message: result.error.message }, result.status, corsOrigin);
  }

  const session = result.data;
  const expectedOid = String(env?.SUDAN_OID || DEFAULT_OID);
  const accountId = String(env?.STRIPE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID);
  if (session?.metadata?.oid && session.metadata.oid !== expectedOid) {
    return jsonResponse({ error: 'oid_mismatch', verified: false }, 403, corsOrigin);
  }

  const fallbackRole = url.searchParams.get('role');
  const role = VALID_ROLES.includes(session?.metadata?.role)
    ? session.metadata.role
    : (VALID_ROLES.includes(fallbackRole) ? fallbackRole : 'entrepreneur');
  const refHint = sanitizeRefHint(session?.metadata?.ref_hint || '');

  if (session.status === 'verified') {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + PASS_TTL_SECONDS;
    const claims = {
      v: 1,
      sub: session.id,
      acct: accountId,
      oid: expectedOid,
      scope: 'SD',
      role,
      grant: 'unlimited-books-and-projects',
      skus: UNLOCKED_SKUS,
      livemode: Boolean(session.livemode),
      iat,
      exp,
    };
    const passToken = await signAccessPass(claims, env);
    return jsonResponse({
      verified: true,
      status: 'verified',
      session_id: session.id,
      livemode: Boolean(session.livemode),
      account: accountId,
      role,
      ref: refHint || 'SD-61026',
      oid: expectedOid,
      grant: 'unlimited-books-and-projects',
      skus: UNLOCKED_SKUS,
      bookstore_url: BOOKSTORE_URL,
      pass_token: passToken,
      verified_at: new Date(iat * 1000).toISOString(),
      expires_at: new Date(exp * 1000).toISOString(),
    }, 200, corsOrigin);
  }

  if (session.status === 'processing') {
    return jsonResponse({
      verified: false,
      status: 'processing',
      session_id: session.id,
      role,
      retry_after_ms: 3000,
    }, 200, corsOrigin);
  }

  const errorCode = session?.last_error?.code || null;
  const ocrLatinHint = errorCode === 'document_type_not_supported' || errorCode === 'document_unverified_other';
  return jsonResponse({
    verified: false,
    status: session.status || 'requires_input',
    session_id: session.id,
    role,
    error_code: errorCode,
    error_reason: session?.last_error?.reason || null,
    ocr_latin_hint: ocrLatinHint,
  }, 200, corsOrigin);
}

async function handleVerifyPass(request, env, corsOrigin, url) {
  const originHeader = request.headers.get('Origin');
  if (originHeader && !corsOrigin) {
    return jsonResponse({ error: 'origin_not_allowed' }, 403, null);
  }
  const token = (url.searchParams.get('token') || '').trim();
  const check = await verifyAccessPass(token, env);
  if (!check.valid) {
    return jsonResponse({ valid: false, reason: check.reason }, 401, corsOrigin);
  }
  return jsonResponse({
    valid: true,
    claims: check.claims,
  }, 200, corsOrigin);
}

function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function verifyStripeWebhookSignature(rawBody, signatureHeader, webhookSecret) {
  if (!signatureHeader || typeof webhookSecret !== 'string' || webhookSecret.trim().length < 16) {
    return false;
  }
  let timestamp = '';
  const signatures = [];
  for (const part of signatureHeader.split(',')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === 't') timestamp = v;
    if (k === 'v1' && v) signatures.push(v);
  }
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || !signatures.length) return false;
  const age = Math.abs(Math.floor(Date.now() / 1000) - tsNum);
  if (age > WEBHOOK_TOLERANCE_SECONDS) return false;

  const key = await importHmacKey(encoder.encode(webhookSecret.trim()));
  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload)));
  return signatures.some((hex) => {
    const candidate = hexToBytes(hex);
    return candidate ? timingSafeEqualBytes(expected, candidate) : false;
  });
}

async function handleWebhook(request, env) {
  const secret = typeof env?.STRIPE_WEBHOOK_SECRET === 'string' ? env.STRIPE_WEBHOOK_SECRET.trim() : '';
  if (secret.length < 16) {
    return jsonResponse({ error: 'webhook_unconfigured' }, 503, null);
  }
  const sig = request.headers.get('Stripe-Signature') || '';
  const rawBody = await request.text();
  const valid = await verifyStripeWebhookSignature(rawBody, sig, secret);
  if (!valid) {
    return jsonResponse({ error: 'invalid_signature' }, 400, null);
  }
  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: 'invalid_json' }, 400, null);
  }

  const supported = new Set([
    'identity.verification_session.verified',
    'identity.verification_session.requires_input',
    'identity.verification_session.processing',
    'identity.verification_session.canceled',
  ]);
  const sessionObj = event?.data?.object;
  return jsonResponse({
    received: true,
    handled: supported.has(event?.type),
    type: event?.type || 'unknown',
    session_id: SESSION_ID_RE.test(sessionObj?.id || '') ? sessionObj.id : null,
    status: sessionObj?.status || null,
  }, 200, null);
}

export default {
  async fetch(request, env) {
    const allowedOrigins = parseAllowedOrigins(env);
    const corsOrigin = resolveCorsOrigin(request, allowedOrigins);
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      if (!corsOrigin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: buildHeaders(corsOrigin) });
    }

    if (request.method === 'GET' && path === '/health') {
      const configured = typeof env?.STRIPE_SECRET_KEY === 'string' && env.STRIPE_SECRET_KEY.trim().length >= 16;
      const flowConfigured = FLOW_ID_RE.test(String(env?.STRIPE_VERIFICATION_FLOW_ID || '').trim());
      return jsonResponse({
        ok: true,
        service: 'vs-stripe-identity',
        account: String(env?.STRIPE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID),
        oid: String(env?.SUDAN_OID || DEFAULT_OID),
        roles: VALID_ROLES,
        unlocked_skus: UNLOCKED_SKUS,
        configured,
        flow_configured: flowConfigured,
      }, 200, corsOrigin);
    }

    if (request.method === 'POST' && (path === '/create-verification-session' || path === '/')) {
      return handleCreateSession(request, env, corsOrigin, allowedOrigins);
    }

    if (request.method === 'GET' && path === '/verify-session') {
      return handleVerifySession(request, env, corsOrigin, url);
    }

    if (request.method === 'GET' && path === '/verify-pass') {
      return handleVerifyPass(request, env, corsOrigin, url);
    }

    if (request.method === 'POST' && path === '/webhook') {
      return handleWebhook(request, env);
    }

    return jsonResponse({ error: 'not_found' }, 404, corsOrigin);
  },
};
