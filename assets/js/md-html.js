// Markdown subset -> safe HTML. Handles only what the idea templates use. All text is escaped; no raw HTML passes through.
// Block parser is line based; the inline pass is a scanner built on indexOf (no backtracking regexes).

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

// Links: https: or same-origin relative (?, /, ./, #). Protocol-relative (//, /\) and anything with whitespace/control chars is refused.
function safeUrl(u) {
  const url = u.trim();
  if (!url || url.length > 2000) return null;
  for (let i = 0; i < url.length; i++) if (url.charCodeAt(i) <= 32 || url.charCodeAt(i) === 127) return null;
  if (url.slice(0, 8).toLowerCase() === 'https://' && url.length > 8) return { url, ext: true };
  const c = url[0];
  if (c === '?' || c === '#') return { url, ext: false };
  if (c === '/') return url[1] === '/' || url[1] === '\\' ? null : { url, ext: false };
  if (url.startsWith('./')) return { url, ext: false };
  return null;
}

function inline(s, depth = 0, noLinks = false) {
  if (depth > 6) return esc(s);
  let out = '';
  let i = 0;
  // Once a closer is known to be absent from the rest of the line it cannot appear later, so each search fails at most once.
  // (Not true for the paren scan: its running balance depends on where it starts, so that scan is length-capped instead.)
  let noBracket = false, noStar = false;
  while (i < s.length) {
    const c = s[i];
    if (c === '*') {
      if (s[i + 1] === '*' && s.length > i + 2) {
        const j = s.indexOf('**', i + 2);
        if (j > i + 2) { out += `<strong>${inline(s.slice(i + 2, j), depth + 1, noLinks)}</strong>`; i = j + 2; continue; }
      } else if (!noStar && s[i + 1] !== ' ' && s[i + 1] !== '*') {
        const j = s.indexOf('*', i + 1);
        if (j === -1) noStar = true;
        else if (j > i + 1 && s[j - 1] !== ' ') { out += `<em>${inline(s.slice(i + 1, j), depth + 1, noLinks)}</em>`; i = j + 1; continue; }
      }
    } else if (c === '[' && !noLinks && !noBracket) {
      const j = s.indexOf(']', i + 1);
      if (j === -1) noBracket = true;
      else if (s[j + 1] === '(') {
        let k = j + 2, bal = 1;
        const stop = Math.min(s.length, j + 2 + 2100); // safeUrl rejects URLs over 2000 chars anyway
        for (; k < stop; k++) {
          if (s[k] === '(') bal++;
          else if (s[k] === ')' && --bal === 0) break;
        }
        if (k < stop) {
          const u = safeUrl(s.slice(j + 2, k));
          const label = inline(s.slice(i + 1, j), depth + 1, true);
          out += u ? `<a href="${esc(u.url)}"${u.ext ? ' rel="noopener noreferrer"' : ''}>${label}</a>` : label;
          i = k + 1;
          continue;
        }
      }
    }
    out += ESC[c] ?? c;
    i++;
  }
  return out;
}

const isOrdered = (l) => {
  let k = 0;
  while (k < l.length && l.charCodeAt(k) >= 48 && l.charCodeAt(k) <= 57) k++;
  return k > 0 && k < 10 && l[k] === '.' && l[k + 1] === ' ';
};
const isBullet = (l) => l.startsWith('- ');
const isHeading = (l) => {
  let k = 0;
  while (k < l.length && l[k] === '#') k++;
  return k > 0 && k <= 6 && l[k] === ' ';
};
const splitRow = (l) => {
  let t = l.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
};
const isSep = (l) => {
  if (!l || !l.includes('-') || !l.trim().startsWith('|')) return false;
  const cells = splitRow(l);
  return cells.length > 0 && cells.every((c) => c.length > 0 && [...c].every((ch) => ch === '-' || ch === ':'));
};
const startsBlock = (l, next) => isHeading(l) || l.startsWith('>') || isBullet(l) || isOrdered(l) || (l.trim().startsWith('|') && isSep(next));

// idPrefix is put in front of every heading id, so two documents on one page cannot clash (both templates have a `sources` section).
export function mdToHtml(md, { idPrefix = '' } = {}) {
  const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (isHeading(line)) {
      let level = 0;
      while (line[level] === '#') level++;
      let text = line.slice(level + 1).trim();
      let id = '';
      if (text.endsWith('}')) {
        const k = text.lastIndexOf('{#');
        const cand = k === -1 ? '' : text.slice(k + 2, -1);
        if (cand && /^[A-Za-z0-9_-]+$/.test(cand)) { id = cand; text = text.slice(0, k).trim(); }
      }
      out.push(`<h${level}${id ? ` id="${esc(String(idPrefix) + id)}"` : ''}>${inline(text)}</h${level}>`);
      i++;
    } else if (line.startsWith('>')) {
      const paras = [[]];
      while (i < lines.length && lines[i].startsWith('>')) {
        const t = lines[i].slice(1).trim();
        if (t) paras[paras.length - 1].push(t);
        else if (paras[paras.length - 1].length) paras.push([]);
        i++;
      }
      out.push(`<blockquote>${paras.filter((p) => p.length).map((p) => `<p>${inline(p.join(' '))}</p>`).join('')}</blockquote>`);
    } else if (isBullet(line) || isOrdered(line)) {
      const ordered = !isBullet(line);
      const items = [];
      while (i < lines.length && (ordered ? isOrdered(lines[i]) : isBullet(lines[i]))) {
        const l = lines[i];
        let parts = [ordered ? l.slice(l.indexOf('.') + 2) : l.slice(2)];
        i++;
        while (i < lines.length && lines[i].trim() && /^\s/.test(lines[i]) && !isBullet(lines[i].trim()) && !isOrdered(lines[i].trim())) parts.push(lines[i++].trim());
        items.push(`<li>${inline(parts.join(' ').trim())}</li>`);
      }
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`);
    } else if (line.trim().startsWith('|') && isSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      const cell = (tag, c) => `<${tag}>${inline(c)}</${tag}>`;
      out.push(`<table><thead><tr>${head.map((c) => cell('th', c)).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => cell('td', c)).join('')}</tr>`).join('')}</tbody></table>`);
    } else {
      const parts = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) parts.push(lines[i++].trim());
      out.push(`<p>${inline(parts.join(' '))}</p>`);
    }
  }
  return out.join('');
}
