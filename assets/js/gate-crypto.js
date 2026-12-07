// Unlock-gate crypto: invitation code format, key wrapping, sealed files.
// Runs unchanged in the browser and in Node: only globalThis.crypto.subtle,
// globalThis.crypto.getRandomValues, TextEncoder, btoa and atob. No imports.
//
// Code:   KID-SSSS-SSSS-SSSS-SSSSC
//   KID   3 Crockford base32 characters, public.
//   S     16 Crockford base32 characters = 80 bits = the first 10 bytes of
//         HMAC-SHA256(master, "code:" + KID), big-endian bit order.
//   C     Crockford mod-37 check character over the 19 characters KID + S
//         (symbols * ~ $ = U stand for 32..36), appended to the last group.
// The PBKDF2 password is the UTF-8 of exactly the 16 canonical secret
// characters: no KID, no dashes, no check character.
// Sealed file: "VSG1" + 12-byte random IV + AES-GCM-256 output (ciphertext
// and 16-byte tag), with the UTF-8 file path as additional authenticated data.

export const KDF_ITERATIONS = 600000;
export const MAGIC = 'VSG1';

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CHECK = ALPHA + '*~$=U';
const ALIAS = { I: '1', L: '1', O: '0' };
const SALT_LEN = 16;
const IV_LEN = 12;
const KEY_LEN = 32;
const TAG_LEN = 16;
const MAGIC_BYTES = new Uint8Array([0x56, 0x53, 0x47, 0x31]); // "VSG1"

const subtle = () => globalThis.crypto.subtle;
const utf8 = (s) => new TextEncoder().encode(s);
const random = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
// A fresh copy that owns its whole ArrayBuffer (safe for any Uint8Array view).
const own = (u8) => new Uint8Array(u8);

function isCanon(s, len) {
  if (typeof s !== 'string' || s.length !== len) return false;
  for (const ch of s) if (ALPHA.indexOf(ch) < 0) return false;
  return true;
}

function checkChar(body) {
  let v = 0;
  for (const ch of body) v = (v * 32 + ALPHA.indexOf(ch)) % 37;
  return CHECK[v];
}

function toB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s);
}

function fromB64(s) {
  if (typeof s !== 'string') throw new Error('not base64');
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function parseCode(input) {
  if (typeof input !== 'string') return null;
  let s = '';
  for (const raw of input.toUpperCase().replace(/[\s-]+/g, '')) s += ALIAS[raw] || raw;
  if (s.length !== 20) return null;
  const body = s.slice(0, 19);
  if (!isCanon(body, 19) || CHECK.indexOf(s[19]) < 0) return null;
  if (checkChar(body) !== s[19]) return { typo: true };
  return { kid: body.slice(0, 3), secret: body.slice(3) };
}

export function formatCode(kid, secret) {
  if (!isCanon(kid, 3)) throw new Error('formatCode: kid must be 3 canonical base32 characters');
  if (!isCanon(secret, 16)) throw new Error('formatCode: secret must be 16 canonical base32 characters');
  const groups = secret.match(/.{4}/g);
  return `${kid}-${groups.join('-')}${checkChar(kid + secret)}`;
}

export async function deriveSecret(master, kid) {
  if (!(master instanceof Uint8Array) || master.length < 32) throw new Error('deriveSecret: master must be at least 32 bytes');
  if (!isCanon(kid, 3)) throw new Error('deriveSecret: kid must be 3 canonical base32 characters');
  const hk = await subtle().importKey('raw', own(master), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await subtle().sign('HMAC', hk, utf8('code:' + kid)));
  let out = '';
  let acc = 0;
  let nbits = 0;
  for (let i = 0; i < 10; i++) {
    acc = (acc << 8) | mac[i];
    nbits += 8;
    while (nbits >= 5) {
      nbits -= 5;
      out += ALPHA[(acc >> nbits) & 31];
    }
    acc &= (1 << nbits) - 1;
  }
  return out;
}

async function kek(secret, salt, iterations, usage) {
  const base = await subtle().importKey('raw', utf8(secret), 'PBKDF2', false, ['deriveKey']);
  return subtle().deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base, { name: 'AES-GCM', length: 256 }, false, [usage],
  );
}

function validIterations(n) {
  return Number.isInteger(n) && n > 0;
}

export async function wrapKey(secret, key, iterations = KDF_ITERATIONS) {
  if (!isCanon(secret, 16)) throw new Error('wrapKey: secret must be 16 canonical base32 characters');
  if (!(key instanceof Uint8Array) || key.length !== KEY_LEN) throw new Error('wrapKey: key must be exactly 32 bytes');
  if (!validIterations(iterations)) throw new Error('wrapKey: iterations must be a positive integer');
  const salt = random(SALT_LEN);
  const iv = random(IV_LEN);
  const k = await kek(secret, salt, iterations, 'encrypt');
  const wrapped = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, k, own(key)));
  return { salt: toB64(salt), iv: toB64(iv), wrapped: toB64(wrapped) };
}

export async function unwrapKey(secret, entry, iterations = KDF_ITERATIONS) {
  try {
    if (!isCanon(secret, 16) || !validIterations(iterations)) return null;
    if (!entry || typeof entry !== 'object') return null;
    const salt = fromB64(entry.salt);
    const iv = fromB64(entry.iv);
    const wrapped = fromB64(entry.wrapped);
    if (salt.length !== SALT_LEN || iv.length !== IV_LEN || wrapped.length !== KEY_LEN + TAG_LEN) return null;
    const k = await kek(secret, salt, iterations, 'decrypt');
    const out = new Uint8Array(await subtle().decrypt({ name: 'AES-GCM', iv }, k, wrapped));
    return out.length === KEY_LEN ? out : null;
  } catch {
    return null;
  }
}

function aesKey(key, usage) {
  return subtle().importKey('raw', own(key), { name: 'AES-GCM' }, false, [usage]);
}

export async function sealFile(key, path, plain) {
  if (!(key instanceof Uint8Array) || key.length !== KEY_LEN) throw new Error('sealFile: key must be exactly 32 bytes');
  if (typeof path !== 'string') throw new Error('sealFile: path must be a string');
  if (!(plain instanceof Uint8Array)) throw new Error('sealFile: plain must be a Uint8Array');
  const iv = random(IV_LEN);
  const k = await aesKey(key, 'encrypt');
  const ct = new Uint8Array(await subtle().encrypt(
    { name: 'AES-GCM', iv, additionalData: utf8(path) }, k, own(plain),
  ));
  const out = new Uint8Array(MAGIC_BYTES.length + IV_LEN + ct.length);
  out.set(MAGIC_BYTES, 0);
  out.set(iv, MAGIC_BYTES.length);
  out.set(ct, MAGIC_BYTES.length + IV_LEN);
  return out;
}

export async function openFile(key, path, bytes) {
  try {
    if (!(key instanceof Uint8Array) || key.length !== KEY_LEN) return null;
    if (typeof path !== 'string' || !(bytes instanceof Uint8Array)) return null;
    if (bytes.length < MAGIC_BYTES.length + IV_LEN + TAG_LEN) return null;
    for (let i = 0; i < MAGIC_BYTES.length; i++) if (bytes[i] !== MAGIC_BYTES[i]) return null;
    const iv = bytes.slice(MAGIC_BYTES.length, MAGIC_BYTES.length + IV_LEN);
    const ct = bytes.slice(MAGIC_BYTES.length + IV_LEN);
    const k = await aesKey(key, 'decrypt');
    return new Uint8Array(await subtle().decrypt({ name: 'AES-GCM', iv, additionalData: utf8(path) }, k, ct));
  } catch {
    return null;
  }
}
