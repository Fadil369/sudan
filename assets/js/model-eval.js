// Pure arithmetic evaluator for idea models. Used by tools/check-ideas-docs.mjs and by the in-page calculator, so both always agree.
export const SCENARIOS = ['cautious', 'base', 'hopeful'];

/* ---- arithmetic: + - * / ( ) numbers and names; nothing else ---- */
function tokenize(src) {
  const out = [];
  for (let i = 0; i < src.length;) {
    const c = src[i];
    const rest = src.slice(i);
    let m;
    if (/\s/.test(c)) i++;
    else if ((m = /^\d+(\.\d+)?/.exec(rest))) { out.push({ n: Number(m[0]) }); i += m[0].length; }
    else if ((m = /^[a-z_][a-z0-9_]*/.exec(rest))) { out.push({ id: m[0] }); i += m[0].length; }
    else if ('+-*/()'.includes(c)) { out.push({ op: c }); i++; }
    else throw new Error(`unexpected "${c}" in "${src}"`);
  }
  return out;
}
export function parse(src) {
  const toks = tokenize(src);
  let at = 0;
  const peek = () => toks[at];
  const eat = (op) => (peek()?.op === op ? toks[at++] : null);
  const primary = () => {
    const t = toks[at++];
    if (!t) throw new Error(`incomplete formula "${src}"`);
    if ('n' in t || 'id' in t) return t;
    if (t.op === '(') { const e = expr(); if (!eat(')')) throw new Error(`missing ")" in "${src}"`); return e; }
    if (t.op === '-') return { neg: primary() };
    throw new Error(`unexpected "${t.op}" in "${src}"`);
  };
  const term = () => { let a = primary(); for (let o; (o = eat('*') || eat('/'));) a = { op: o.op, a, b: primary() }; return a; };
  const expr = () => { let a = term(); for (let o; (o = eat('+') || eat('-'));) a = { op: o.op, a, b: term() }; return a; };
  const ast = expr();
  if (at < toks.length) throw new Error(`unexpected trailing input in "${src}"`);
  return ast;
}

/** Evaluate every figure and derived value for one scenario. A derived value is null when its "when" condition is false. */
export function evaluate(model, scenario, overrides = {}) {
  const problems = [];
  const values = {};
  for (const [k, f] of Object.entries(model.figures ?? {})) {
    const v = f.tag === 'assumption' ? (k in overrides ? overrides[k] : f[scenario]) : f.value;
    if (Number.isFinite(v)) values[k] = v;
    else problems.push(`figure ${k}: no finite ${f.tag === 'assumption' ? scenario : 'value'}`);
  }
  const derived = model.derived ?? {};
  const asts = {};
  for (const [k, d] of Object.entries(derived)) {
    try {
      const when = d.when ? d.when.split('>') : null;
      if (when && when.length !== 2) throw new Error(`"when" must be "left > right": ${d.when}`);
      asts[k] = { ast: parse(d.formula), when: when && [parse(when[0]), parse(when[1])] };
    } catch (e) { problems.push(`derived ${k}: ${e.message}`); }
  }
  const state = {};
  const run = (node, who, stack) => {
    if ('n' in node) return node.n;
    if ('neg' in node) { const v = run(node.neg, who, stack); return v === null ? null : -v; }
    if ('id' in node) {
      if (node.id in values) return values[node.id];
      if (node.id in asts) return resolve(node.id, stack);
      if (node.id in derived) return null; // that derived value failed to parse; already reported
      throw new Error(`unknown name "${node.id}"`);
    }
    const a = run(node.a, who, stack);
    const b = run(node.b, who, stack);
    if (a === null || b === null) return null;
    if (node.op === '/' && b === 0) throw new Error('division by zero');
    return node.op === '+' ? a + b : node.op === '-' ? a - b : node.op === '*' ? a * b : a / b;
  };
  const resolve = (k, stack) => {
    if (k in state) return state[k];
    if (stack.includes(k)) throw new Error(`cycle: ${[...stack, k].join(' -> ')}`);
    const { ast, when } = asts[k];
    const next = [...stack, k];
    let out;
    if (when) {
      const l = run(when[0], k, next);
      const r = run(when[1], k, next);
      out = l === null || r === null || !(l > r) ? null : run(ast, k, next);
    } else out = run(ast, k, next);
    if (out !== null && !Number.isFinite(out)) throw new Error('not a finite number');
    return (state[k] = out);
  };
  for (const k of Object.keys(asts)) {
    try { values[k] = resolve(k, []); } catch (e) { problems.push(`derived ${k}: ${e.message}`); values[k] = null; }
  }
  return { values, problems };
}
