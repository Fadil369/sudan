// Reader-side unlock logic for the sealed idea documents. No DOM and no storage: gate.js does those.
// Imports only gate-crypto.js, so it runs in Node tests and in the browser alike.
// URLs passed to fetchJson / fetchBytes are relative to site/assets/sealed/.
import { parseCode, unwrapKey, openFile } from './gate-crypto.js';

const RELEASE = /^[0-9]{8,20}$/; // seal() writes a 14-digit UTC stamp; anything else is not trusted in a URL or the AAD
const ID = /^[a-z0-9-]{1,80}$/;
const LANGS = ['en', 'ar'];

// Codes are often pasted from chat apps: drop bidi and zero-width marks, read Arabic-Indic digits as ASCII,
// and treat every Unicode dash and the minus sign as "-". parseCode then removes dashes and spaces and folds case.
export function normalizeCode(input) {
  return String(input ?? '')
    .replace(/[​-‏‪-‮⁦-⁩﻿­]/g, '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[‐-―−﹘﹣－]/g, '-')
    .trim();
}

export const validRelease = (r) => typeof r === 'string' && RELEASE.test(r);

// Web Crypto's subtle API exists only in secure contexts (https or localhost). On a plain-http LAN address it is missing,
// and every unwrap would fail as if the code were wrong, so callers check this first.
export const hasCrypto = () => Boolean(globalThis.crypto?.subtle);

export async function unlockWith(input, fetchJson) {
  if (!hasCrypto()) return { ok: false, reason: 'insecure' };
  const code = parseCode(normalizeCode(input));
  if (!code || code.typo) return { ok: false, reason: 'typo' };
  let release, ring;
  try {
    release = (await fetchJson('current.json'))?.release;
    if (!validRelease(release)) return { ok: false, reason: 'offline' };
    ring = await fetchJson(`${release}/keyring.json`);
    if (!ring || !Array.isArray(ring.entries) || !Number.isInteger(ring.kdf?.iterations) || ring.kdf.iterations < 1) return { ok: false, reason: 'offline' };
  } catch {
    return { ok: false, reason: 'offline' };
  }
  // Unknown KID, revoked KID (absent from the keyring) and a failed unwrap all look the same to the reader.
  const entry = ring.entries.find((e) => e && e.kid === code.kid);
  const key = entry ? await unwrapKey(code.secret, entry, ring.kdf.iterations) : null;
  return key ? { ok: true, release, key } : { ok: false, reason: 'bad' };
}

export async function openDocuments(key, release, id, lang, fetchBytes) {
  if (!(key instanceof Uint8Array) || key.length !== 32 || !validRelease(release) || !ID.test(String(id)) || !LANGS.includes(lang)) return null;
  const one = async (kind) => {
    const path = `${release}/${id}.${kind}.${lang}.bin`;
    const bytes = await fetchBytes(path);
    if (!(bytes instanceof Uint8Array)) return null;
    const plain = await openFile(key, path, bytes);
    return plain ? new TextDecoder('utf-8', { fatal: true }).decode(plain) : null;
  };
  try {
    const [prd, report] = await Promise.all([one('prd'), one('report')]);
    return prd !== null && report !== null ? { prd, report } : null;
  } catch {
    return null;
  }
}

// vs-unlock stores the content key as base64; these keep the decode strict.
export function keyToB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s);
}

export function keyFromB64(s) {
  try {
    if (typeof s !== 'string' || !s) return null;
    const bin = atob(s);
    if (bin.length !== 32) return null;
    const out = new Uint8Array(32);
    for (let i = 0; i < 32; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}
