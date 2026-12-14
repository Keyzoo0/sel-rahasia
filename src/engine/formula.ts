// Mesin rumus mini ala Excel: tokenizer -> parser (Pratt) -> evaluator.
// Tanpa dependensi, aman dijalankan di React Native maupun Node (untuk tes).
// Author : Zainul - Engineer PT. Elmecon Multikencana

export type ErrCode = '#DIV/0!' | '#N/A' | '#VALUE!' | '#REF!' | '#NAME?' | '#NUM!' | '#SIKLUS!' | '#RUMUS!';
export type XErr = { err: ErrCode; msg?: string };
export type Scalar = number | string | boolean | null | XErr;
type Grid = Scalar[][];
type Val = Scalar | Grid;

export const isErr = (v: unknown): v is XErr => typeof v === 'object' && v !== null && !Array.isArray(v) && 'err' in (v as object);
const E = (err: ErrCode, msg?: string): XErr => ({ err, msg });

// ---------- alamat sel ----------
export const colToNum = (c: string) => [...c.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
export const numToCol = (n: number) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
export const parseRef = (ref: string) => { const m = /^\$?([A-Za-z]{1,3})\$?(\d{1,5})$/.exec(ref); return m ? { c: colToNum(m[1]), r: +m[2] } : null; };
export const refName = (c: number, r: number) => numToCol(c) + r;

// ---------- tokenizer ----------
type Tok =
  | { t: 'num'; v: number } | { t: 'str'; v: string } | { t: 'bool'; v: boolean }
  | { t: 'ref'; v: string } | { t: 'fn'; v: string } | { t: 'op'; v: string }
  | { t: '('; } | { t: ')'; } | { t: ','; };

class ParseError extends Error {}

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t') { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      const m = /^\d*\.?\d+(?:[eE][+-]?\d+)?|^\d+\.?/.exec(src.slice(i))!;
      if (!m) throw new ParseError('Angka tidak valid');
      out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if (ch === '"') {
      let j = i + 1, s = '';
      for (;;) {
        if (j >= src.length) throw new ParseError('Tanda kutip " belum ditutup');
        if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; }
        s += src[j++];
      }
      out.push({ t: 'str', v: s }); i = j + 1; continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const m = /^[A-Za-z_$][A-Za-z0-9_.$]*/.exec(src.slice(i))!;
      const w = m[0]; i += w.length;
      let k = i; while (src[k] === ' ') k++;
      if (src[k] === '(') { out.push({ t: 'fn', v: w.toUpperCase() }); i = k; continue; }
      const up = w.toUpperCase();
      if (up === 'TRUE' || up === 'BENAR') { out.push({ t: 'bool', v: true }); continue; }
      if (up === 'FALSE' || up === 'SALAH') { out.push({ t: 'bool', v: false }); continue; }
      if (parseRef(w)) { out.push({ t: 'ref', v: w.replace(/\$/g, '').toUpperCase() }); continue; }
      throw new ParseError(`"${w}" tidak dikenal. Teks harus diapit tanda kutip, contoh: "${w}"`);
    }
    if (ch === '(') { out.push({ t: '(' }); i++; continue; }
    if (ch === ')') { out.push({ t: ')' }); i++; continue; }
    if (ch === ',' || ch === ';') { out.push({ t: ',' }); i++; continue; }
    const two = src.slice(i, i + 2);
    if (two === '<>' || two === '<=' || two === '>=') { out.push({ t: 'op', v: two }); i += 2; continue; }
    if ('+-*/^&=<>:%'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    throw new ParseError(`Karakter "${ch}" tidak dikenal`);
  }
  return out;
}

// ---------- parser ----------
export type Node =
  | { k: 'num'; v: number } | { k: 'str'; v: string } | { k: 'bool'; v: boolean }
  | { k: 'ref'; c: number; r: number }
  | { k: 'range'; c1: number; r1: number; c2: number; r2: number }
  | { k: 'bin'; op: string; a: Node; b: Node }
  | { k: 'neg'; a: Node } | { k: 'pct'; a: Node }
  | { k: 'fn'; name: string; args: Node[] };

const BP: Record<string, number> = { '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1, '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5 };

function parseTokens(toks: Tok[]): Node {
  let p = 0;
  const peek = () => toks[p];
  const expr = (minBp: number): Node => {
    let left = prefix();
    for (;;) {
      const t = peek();
      if (t && t.t === 'op' && t.v === '%') { p++; left = { k: 'pct', a: left }; continue; }
      if (!t || t.t !== 'op' || !(t.v in BP)) break;
      const bp = BP[t.v];
      if (bp < minBp) break;
      p++;
      const right = expr(t.v === '^' ? bp : bp + 1);
      left = { k: 'bin', op: t.v, a: left, b: right };
    }
    return left;
  };
  const prefix = (): Node => {
    const t = toks[p++];
    if (!t) throw new ParseError('Rumus belum selesai');
    switch (t.t) {
      case 'num': return { k: 'num', v: t.v };
      case 'str': return { k: 'str', v: t.v };
      case 'bool': return { k: 'bool', v: t.v };
      case 'ref': {
        const a = parseRef(t.v)!;
        const n = peek();
        if (n && n.t === 'op' && n.v === ':') {
          p++;
          const t2 = toks[p++];
          if (!t2 || t2.t !== 'ref') throw new ParseError('Setelah ":" harus ada sel, contoh B2:B6');
          const b = parseRef(t2.v)!;
          return { k: 'range', c1: Math.min(a.c, b.c), r1: Math.min(a.r, b.r), c2: Math.max(a.c, b.c), r2: Math.max(a.r, b.r) };
        }
        return { k: 'ref', c: a.c, r: a.r };
      }
      case 'fn': {
        p++; // lewati '('
        const args: Node[] = [];
        if (peek() && peek().t === ')') { p++; return { k: 'fn', name: t.v, args }; }
        for (;;) {
          const n = peek();
          if (n && (n.t === ',' || n.t === ')')) args.push({ k: 'str', v: '' }); // argumen kosong
          else args.push(expr(0));
          const sep = toks[p++];
          if (!sep) throw new ParseError(`Kurung ${t.v}( belum ditutup`);
          if (sep.t === ')') break;
          if (sep.t !== ',') throw new ParseError('Antar-argumen pisahkan dengan koma');
        }
        return { k: 'fn', name: t.v, args };
      }
      case '(': {
        const e = expr(0);
        const c = toks[p++];
        if (!c || c.t !== ')') throw new ParseError('Kurung belum ditutup');
        return e;
      }
      case 'op':
        if (t.v === '-') return { k: 'neg', a: expr(6) };
        if (t.v === '+') return expr(6);
        throw new ParseError(`Tanda "${t.v}" di tempat yang salah`);
      default:
        throw new ParseError('Susunan rumus tidak lengkap');
    }
  };
  const node = expr(0);
  if (p < toks.length) throw new ParseError(toks[p].t === ')' ? 'Ada kurung tutup berlebih' : 'Ada bagian rumus yang berlebih');
  return node;
}

/** Tutup kurung yang kurang secara otomatis, seperti Excel. */
export function autoClose(src: string): string {
  let depth = 0, inStr = false;
  for (const ch of src) {
    if (ch === '"') inStr = !inStr;
    else if (!inStr && ch === '(') depth++;
    else if (!inStr && ch === ')') depth--;
  }
  let s = src;
  if (inStr) s += '"';
  while (depth-- > 0) s += ')';
  return s;
}

export type ParseResult = { ok: true; node: Node; fixed: string } | { ok: false; msg: string };
export function parseFormula(src: string): ParseResult {
  const body = src.startsWith('=') ? src.slice(1) : src;
  const fixed = autoClose(body);
  try { return { ok: true, node: parseTokens(tokenize(fixed)), fixed: '=' + fixed }; }
  catch (e) { return { ok: false, msg: e instanceof ParseError ? e.message : 'Rumus tidak valid' }; }
}

// ---------- evaluator ----------
export type Cells = Record<string, string>; // isi mentah: angka, teks, atau "=rumus"

function literal(raw: string): Scalar {
  const s = raw.trim();
  if (s === '') return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  const up = s.toUpperCase();
  if (up === 'TRUE' || up === 'BENAR') return true;
  if (up === 'FALSE' || up === 'SALAH') return false;
  return raw;
}

export class Sheet {
  private memo = new Map<string, Scalar>();
  private stack = new Set<string>();
  cells: Cells;
  constructor(cells: Cells) { this.cells = cells; }

  value(ref: string): Scalar {
    if (this.memo.has(ref)) return this.memo.get(ref)!;
    const raw = this.cells[ref];
    if (raw === undefined || raw === '') return null;
    if (!raw.startsWith('=')) { const v = literal(raw); this.memo.set(ref, v); return v; }
    if (this.stack.has(ref)) return E('#SIKLUS!', 'Rumus merujuk ke dirinya sendiri');
    this.stack.add(ref);
    const pr = parseFormula(raw);
    let v: Scalar;
    if (!pr.ok) v = E('#RUMUS!', pr.msg);
    else { const r = this.ev(pr.node); v = Array.isArray(r) ? (r[0]?.[0] ?? null) : r; }
    this.stack.delete(ref);
    this.memo.set(ref, v);
    return v;
  }

  evalNode(n: Node): Scalar { const r = this.ev(n); return Array.isArray(r) ? (r[0]?.[0] ?? null) : r; }

  private grid(n: Node & { k: 'range' }): Grid {
    const g: Grid = [];
    for (let r = n.r1; r <= n.r2; r++) { const row: Scalar[] = []; for (let c = n.c1; c <= n.c2; c++) row.push(this.value(refName(c, r))); g.push(row); }
    return g;
  }

  private ev(n: Node): Val {
    switch (n.k) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'bool': return n.v;
      case 'ref': return this.value(refName(n.c, n.r));
      case 'range': return this.grid(n);
      case 'neg': { const v = num(this.sc(n.a)); return isErr(v) ? v : -v; }
      case 'pct': { const v = num(this.sc(n.a)); return isErr(v) ? v : v / 100; }
      case 'bin': return binop(n.op, this.sc(n.a), this.sc(n.b));
      case 'fn': {
        const f = FN[n.name];
        if (!f) return E('#NAME?', `Fungsi ${n.name} tidak dikenal`);
        return f(n.args, this);
      }
    }
  }
  /** Nilai tunggal (rentang 1 sel diambil isinya). */
  sc(n: Node): Scalar { const v = this.ev(n); if (Array.isArray(v)) return v.length === 1 && v[0].length === 1 ? v[0][0] : E('#VALUE!', 'Rentang dipakai di tempat yang butuh satu nilai'); return v; }
  /** Rata-kan argumen ke daftar nilai (untuk SUM dsb.). */
  flat(args: Node[]): { vals: Scalar[]; fromRange: boolean[] } {
    const vals: Scalar[] = [], fromRange: boolean[] = [];
    for (const a of args) { const v = this.ev(a); if (Array.isArray(v)) v.forEach((row) => row.forEach((x) => { vals.push(x); fromRange.push(true); })); else { vals.push(v); fromRange.push(a.k === 'ref'); } }
    return { vals, fromRange };
  }
  area(n: Node): Grid | XErr { const v = this.ev(n); if (Array.isArray(v)) return v; if (isErr(v)) return v; return [[v]]; }
}

// ---------- konversi ----------
function num(v: Scalar): number | XErr {
  if (isErr(v)) return v;
  if (v === null) return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const s = v.trim();
  if (s === '') return 0;
  const n = Number(s);
  return isNaN(n) ? E('#VALUE!', `"${v}" bukan angka`) : n;
}
function str(v: Scalar): string | XErr {
  if (isErr(v)) return v;
  if (v === null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return fmtNum(v);
  return v;
}
function bool(v: Scalar): boolean | XErr {
  if (isErr(v)) return v;
  if (typeof v === 'boolean') return v;
  if (v === null) return false;
  if (typeof v === 'number') return v !== 0;
  const up = v.toUpperCase();
  if (up === 'TRUE' || up === 'BENAR') return true;
  if (up === 'FALSE' || up === 'SALAH') return false;
  return E('#VALUE!', `"${v}" bukan nilai benar/salah`);
}
export const fmtNum = (n: number) => String(Math.round(n * 1e10) / 1e10);

function cmp(a: Scalar, b: Scalar): number {
  // urutan Excel: angka < teks < boolean; teks tidak peka huruf besar
  const rank = (x: Scalar) => (typeof x === 'number' || x === null ? 0 : typeof x === 'string' ? 1 : 2);
  if (a === null && typeof b === 'string') a = '';
  if (b === null && typeof a === 'string') b = '';
  if (a === null) a = 0; if (b === null) b = 0;
  const ra = rank(a), rb = rank(b);
  if (ra !== rb) return ra - rb;
  if (typeof a === 'string' && typeof b === 'string') { const x = a.toLowerCase(), y = b.toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; }
  const x = Number(a), y = Number(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

function binop(op: string, a: Scalar, b: Scalar): Scalar {
  if (isErr(a)) return a; if (isErr(b)) return b;
  if (op === '&') { const x = str(a), y = str(b); if (isErr(x)) return x; if (isErr(y)) return y; return x + y; }
  if (['=', '<>', '<', '>', '<=', '>='].includes(op)) {
    const c = cmp(a, b);
    return op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
  }
  const x = num(a), y = num(b);
  if (isErr(x)) return x; if (isErr(y)) return y;
  switch (op) {
    case '+': return x + y;
    case '-': return x - y;
    case '*': return x * y;
    case '/': return y === 0 ? E('#DIV/0!', 'Pembagian dengan nol') : x / y;
    case '^': return Math.pow(x, y);
  }
  return E('#VALUE!');
}

// ---------- kriteria COUNTIF/SUMIF ----------
function criteria(c: Scalar): (v: Scalar) => boolean {
  if (typeof c === 'number' || typeof c === 'boolean') return (v) => cmp(v, c) === 0 && v !== null;
  const s = c === null || isErr(c) ? '' : c;
  const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(s)!;
  const op = m[1] || '=';
  const rhsRaw = m[2];
  const rhsNum = rhsRaw.trim() !== '' && !isNaN(Number(rhsRaw)) ? Number(rhsRaw) : null;
  if ((op === '=' || op === '<>') && rhsNum === null) {
    if (rhsRaw === '') return op === '=' ? (v) => v === null || v === '' : (v) => !(v === null || v === '');
    const re = new RegExp('^' + rhsRaw.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return op === '=' ? (v) => typeof v === 'string' && re.test(v) : (v) => !(typeof v === 'string' && re.test(v));
  }
  const rhs: Scalar = rhsNum !== null ? rhsNum : rhsRaw;
  return (v) => {
    if (v === null || isErr(v)) return op === '<>';
    if (rhsNum !== null && typeof v !== 'number') return op === '<>';
    const k = cmp(v, rhs);
    return op === '=' ? k === 0 : op === '<>' ? k !== 0 : op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
  };
}

// ---------- fungsi ----------
type Fn = (args: Node[], s: Sheet) => Scalar;
const need = (args: Node[], min: number, max: number, name: string): XErr | null =>
  args.length < min || args.length > max ? E('#VALUE!', `${name} butuh ${min === max ? min : `${min}–${max}`} argumen`) : null;

const numsOf = (s: Sheet, args: Node[]) => {
  const { vals, fromRange } = s.flat(args);
  const out: number[] = [];
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (isErr(v)) return v;
    if (typeof v === 'number') out.push(v);
    else if (!fromRange[i]) { const n = num(v); if (isErr(n)) return n; out.push(n); } // literal langsung ikut dihitung
  }
  return out;
};

const textFn = (f: (t: string, extra: number[]) => Scalar, min: number, max: number, name: string): Fn => (a, s) => {
  const bad = need(a, min, max, name); if (bad) return bad;
  const t = str(s.sc(a[0])); if (isErr(t)) return t;
  const extra: number[] = [];
  for (const x of a.slice(1)) { const n = num(s.sc(x)); if (isErr(n)) return n; extra.push(n); }
  return f(t, extra);
};

function lookupIndex(needle: Scalar, list: Scalar[], exact: boolean): number {
  if (exact) {
    if (typeof needle === 'string' && /[*?]/.test(needle)) { const m = criteria(needle); return list.findIndex((v) => m(v)); }
    return list.findIndex((v) => v !== null && cmp(v, needle) === 0);
  }
  let idx = -1;
  for (let i = 0; i < list.length; i++) { if (list[i] === null) continue; if (cmp(list[i], needle) <= 0) idx = i; else break; }
  return idx;
}

export const FN: Record<string, Fn> = {
  SUM: (a, s) => { const n = numsOf(s, a); return isErr(n) ? n : n.reduce((x, y) => x + y, 0); },
  AVERAGE: (a, s) => { const n = numsOf(s, a); if (isErr(n)) return n; return n.length ? n.reduce((x, y) => x + y, 0) / n.length : E('#DIV/0!', 'Tidak ada angka untuk dirata-rata'); },
  MIN: (a, s) => { const n = numsOf(s, a); return isErr(n) ? n : n.length ? Math.min(...n) : 0; },
  MAX: (a, s) => { const n = numsOf(s, a); return isErr(n) ? n : n.length ? Math.max(...n) : 0; },
  COUNT: (a, s) => s.flat(a).vals.filter((v) => typeof v === 'number').length,
  COUNTA: (a, s) => s.flat(a).vals.filter((v) => v !== null && v !== '').length,
  COUNTBLANK: (a, s) => s.flat(a).vals.filter((v) => v === null || v === '').length,
  ROUND: (a, s) => { const bad = need(a, 1, 2, 'ROUND'); if (bad) return bad; const x = num(s.sc(a[0])); const d = a[1] ? num(s.sc(a[1])) : 0; if (isErr(x)) return x; if (isErr(d)) return d; const f = Math.pow(10, d); return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; },
  ABS: (a, s) => { const x = num(s.sc(a[0])); return isErr(x) ? x : Math.abs(x); },
  INT: (a, s) => { const x = num(s.sc(a[0])); return isErr(x) ? x : Math.floor(x); },
  MOD: (a, s) => { const x = num(s.sc(a[0])), y = num(s.sc(a[1])); if (isErr(x)) return x; if (isErr(y)) return y; return y === 0 ? E('#DIV/0!') : x - y * Math.floor(x / y); },

  IF: (a, s) => { const bad = need(a, 2, 3, 'IF'); if (bad) return bad; const c = bool(s.sc(a[0])); if (isErr(c)) return c; return c ? s.sc(a[1]) : a[2] ? s.sc(a[2]) : false; },
  AND: (a, s) => { const { vals } = s.flat(a); let r = true; for (const v of vals) { if (v === null) continue; const b = bool(v); if (isErr(b)) return b; r = r && b; } return r; },
  OR: (a, s) => { const { vals } = s.flat(a); let r = false; for (const v of vals) { if (v === null) continue; const b = bool(v); if (isErr(b)) return b; r = r || b; } return r; },
  NOT: (a, s) => { const b = bool(s.sc(a[0])); return isErr(b) ? b : !b; },
  IFERROR: (a, s) => { const bad = need(a, 2, 2, 'IFERROR'); if (bad) return bad; const v = s.sc(a[0]); return isErr(v) ? s.sc(a[1]) : v; },
  IFNA: (a, s) => { const v = s.sc(a[0]); return isErr(v) && v.err === '#N/A' ? s.sc(a[1]) : v; },

  COUNTIF: (a, s) => { const bad = need(a, 2, 2, 'COUNTIF'); if (bad) return bad; const g = s.area(a[0]); if (isErr(g)) return g; const m = criteria(s.sc(a[1])); return g.flat().filter(m).length; },
  SUMIF: (a, s) => {
    const bad = need(a, 2, 3, 'SUMIF'); if (bad) return bad;
    const g = s.area(a[0]); if (isErr(g)) return g; const sg = a[2] ? s.area(a[2]) : g; if (isErr(sg)) return sg;
    const m = criteria(s.sc(a[1])); const keys = g.flat(), vals = sg.flat(); let t = 0;
    keys.forEach((k, i) => { if (m(k) && typeof vals[i] === 'number') t += vals[i] as number; });
    return t;
  },
  AVERAGEIF: (a, s) => {
    const g = s.area(a[0]); if (isErr(g)) return g; const sg = a[2] ? s.area(a[2]) : g; if (isErr(sg)) return sg;
    const m = criteria(s.sc(a[1])); const keys = g.flat(), vals = sg.flat(); let t = 0, n = 0;
    keys.forEach((k, i) => { if (m(k) && typeof vals[i] === 'number') { t += vals[i] as number; n++; } });
    return n ? t / n : E('#DIV/0!', 'Tidak ada data yang cocok');
  },
  SUMIFS: (a, s) => {
    if (a.length < 3 || a.length % 2 === 0) return E('#VALUE!', 'SUMIFS: (rentang jumlah, rentang syarat, syarat, ...)');
    const sg = s.area(a[0]); if (isErr(sg)) return sg; const vals = sg.flat();
    const ok = vals.map(() => true);
    for (let i = 1; i < a.length; i += 2) { const g = s.area(a[i]); if (isErr(g)) return g; const m = criteria(s.sc(a[i + 1])); g.flat().forEach((k, j) => { if (!m(k)) ok[j] = false; }); }
    return vals.reduce<number>((t, v, i) => (ok[i] && typeof v === 'number' ? t + v : t), 0);
  },
  COUNTIFS: (a, s) => {
    if (a.length < 2 || a.length % 2 === 1) return E('#VALUE!', 'COUNTIFS: (rentang, syarat, ...)');
    let ok: boolean[] | null = null;
    for (let i = 0; i < a.length; i += 2) { const g = s.area(a[i]); if (isErr(g)) return g; const m = criteria(s.sc(a[i + 1])); const f = g.flat(); ok = ok ?? f.map(() => true); f.forEach((k, j) => { if (!m(k)) ok![j] = false; }); }
    return (ok ?? []).filter(Boolean).length;
  },

  VLOOKUP: (a, s) => {
    const bad = need(a, 3, 4, 'VLOOKUP'); if (bad) return bad;
    const needle = s.sc(a[0]); if (isErr(needle)) return needle;
    const g = s.area(a[1]); if (isErr(g)) return g;
    const col = num(s.sc(a[2])); if (isErr(col)) return col;
    const exact = a[3] ? !bool(s.sc(a[3])) : false;
    if (col < 1 || col > (g[0]?.length ?? 0)) return E('#REF!', `Kolom ke-${col} di luar tabel`);
    const i = lookupIndex(needle, g.map((r) => r[0]), exact);
    return i < 0 ? E('#N/A', `"${str(needle)}" tidak ditemukan`) : g[i][col - 1];
  },
  HLOOKUP: (a, s) => {
    const needle = s.sc(a[0]); if (isErr(needle)) return needle;
    const g = s.area(a[1]); if (isErr(g)) return g;
    const row = num(s.sc(a[2])); if (isErr(row)) return row;
    const exact = a[3] ? !bool(s.sc(a[3])) : false;
    if (row < 1 || row > g.length) return E('#REF!');
    const i = lookupIndex(needle, g[0], exact);
    return i < 0 ? E('#N/A', `"${str(needle)}" tidak ditemukan`) : g[row - 1][i];
  },
  XLOOKUP: (a, s) => {
    const bad = need(a, 3, 4, 'XLOOKUP'); if (bad) return bad;
    const needle = s.sc(a[0]); if (isErr(needle)) return needle;
    const look = s.area(a[1]); if (isErr(look)) return look;
    const ret = s.area(a[2]); if (isErr(ret)) return ret;
    const lf = look.flat(), rf = ret.flat();
    const i = lookupIndex(needle, lf, true);
    if (i < 0) return a[3] ? s.sc(a[3]) : E('#N/A', `"${str(needle)}" tidak ditemukan`);
    return rf[i] ?? E('#REF!');
  },
  MATCH: (a, s) => {
    const needle = s.sc(a[0]); if (isErr(needle)) return needle;
    const g = s.area(a[1]); if (isErr(g)) return g;
    const type = a[2] ? num(s.sc(a[2])) : 1; if (isErr(type)) return type;
    const i = lookupIndex(needle, g.flat(), type === 0);
    return i < 0 ? E('#N/A') : i + 1;
  },
  INDEX: (a, s) => {
    const g = s.area(a[0]); if (isErr(g)) return g;
    const r = num(s.sc(a[1])); if (isErr(r)) return r;
    const c = a[2] ? num(s.sc(a[2])) : 1; if (isErr(c)) return c;
    if (g.length === 1 && !a[2]) return g[0][r - 1] ?? E('#REF!');
    return g[r - 1]?.[c - 1] ?? E('#REF!', 'Baris/kolom di luar rentang');
  },

  LEFT: textFn((t, [n = 1]) => t.slice(0, Math.max(0, n)), 1, 2, 'LEFT'),
  RIGHT: textFn((t, [n = 1]) => (n <= 0 ? '' : t.slice(-n)), 1, 2, 'RIGHT'),
  MID: textFn((t, [st, n]) => (st < 1 ? E('#VALUE!') : t.substr(st - 1, Math.max(0, n))), 3, 3, 'MID'),
  LEN: textFn((t) => t.length, 1, 1, 'LEN'),
  UPPER: textFn((t) => t.toUpperCase(), 1, 1, 'UPPER'),
  LOWER: textFn((t) => t.toLowerCase(), 1, 1, 'LOWER'),
  PROPER: textFn((t) => t.toLowerCase().replace(/(^|[^a-z])([a-z])/g, (_m, p, c) => p + c.toUpperCase()), 1, 1, 'PROPER'),
  TRIM: textFn((t) => t.trim().replace(/ +/g, ' '), 1, 1, 'TRIM'),
  CONCAT: (a, s) => { let o = ''; for (const v of s.flat(a).vals) { const t = str(v); if (isErr(t)) return t; o += t; } return o; },
};
FN.CONCATENATE = FN.CONCAT;
// ---------- fungsi tambahan (Bab 2–10) ----------
const DAYMS = 86400000;
const BASE = Date.UTC(1899, 11, 30);
/** Tanggal -> nomor seri ala Excel (hari sejak 30-12-1899). */
export const toSerial = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m - 1, d) - BASE) / DAYMS);
export const fromSerial = (n: number) => { const t = new Date(BASE + Math.floor(n) * DAYMS); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() }; };
const nums = (s: Sheet, a: Node[], name: string, min: number, max: number): number[] | XErr => {
  const bad = need(a, min, max, name); if (bad) return bad;
  const o: number[] = [];
  for (const x of a) { const n = num(s.sc(x)); if (isErr(n)) return n; o.push(n); }
  return o;
};
const roundDir = (up: boolean): Fn => (a, s) => {
  const v = nums(s, a, up ? 'ROUNDUP' : 'ROUNDDOWN', 1, 2); if (isErr(v)) return v;
  const f = Math.pow(10, v[1] ?? 0); const x = Math.abs(v[0]) * f;
  return Math.sign(v[0]) * (up ? Math.ceil(x - 1e-9) : Math.floor(x + 1e-9)) / f;
};
/** Masker baris yang lolos semua pasangan (rentang, syarat) mulai dari argumen ke-`from`. */
const ifsMask = (s: Sheet, a: Node[], from: number, size: number): boolean[] | XErr => {
  const ok = Array(size).fill(true);
  for (let i = from; i < a.length; i += 2) {
    const g = s.area(a[i]); if (isErr(g)) return g;
    const f = g.flat(); if (f.length !== size) return E('#VALUE!', 'Ukuran rentang syarat harus sama dengan rentang hasil');
    const m = criteria(s.sc(a[i + 1])); f.forEach((k, j) => { if (!m(k)) ok[j] = false; });
  }
  return ok;
};
const ifsAgg = (name: string, agg: (n: number[]) => Scalar): Fn => (a, s) => {
  if (a.length < 3 || a.length % 2 === 0) return E('#VALUE!', `${name}: (rentang hasil, rentang syarat, syarat, ...)`);
  const g = s.area(a[0]); if (isErr(g)) return g; const vals = g.flat();
  const ok = ifsMask(s, a, 1, vals.length); if (isErr(ok)) return ok;
  return agg(vals.filter((v, i) => ok[i] && typeof v === 'number') as number[]);
};
const nth = (small: boolean): Fn => (a, s) => {
  const bad = need(a, 2, 2, small ? 'SMALL' : 'LARGE'); if (bad) return bad;
  const n = numsOf(s, [a[0]]); if (isErr(n)) return n;
  const k = num(s.sc(a[1])); if (isErr(k)) return k;
  const sorted = [...n].sort((x, y) => (small ? x - y : y - x));
  return k < 1 || k > sorted.length ? E('#NUM!', `Urutan ke-${k} tidak ada`) : sorted[Math.floor(k) - 1];
};
const dateFn = (f: (p: ReturnType<typeof fromSerial>) => number, name: string): Fn => (a, s) => {
  const v = nums(s, a, name, 1, 1); if (isErr(v)) return v; return f(fromSerial(v[0]));
};
const ISX = (t: (v: Scalar) => boolean): Fn => (a, s) => { const bad = need(a, 1, 1, 'IS'); if (bad) return bad; return t(s.evalNode(a[0])); };

Object.assign(FN, {
  ROUNDUP: roundDir(true),
  ROUNDDOWN: roundDir(false),
  SQRT: (a, s) => { const v = nums(s, a, 'SQRT', 1, 1); if (isErr(v)) return v; return v[0] < 0 ? E('#NUM!', 'Akar dari bilangan negatif') : Math.sqrt(v[0]); },
  POWER: (a, s) => { const v = nums(s, a, 'POWER', 2, 2); if (isErr(v)) return v; return Math.pow(v[0], v[1]); },
  MEDIAN: (a, s) => { const n = numsOf(s, a); if (isErr(n)) return n; if (!n.length) return E('#NUM!'); const x = [...n].sort((p, q) => p - q), h = x.length >> 1; return x.length % 2 ? x[h] : (x[h - 1] + x[h]) / 2; },
  LARGE: nth(false),
  SMALL: nth(true),
  RANK: (a, s) => {
    const bad = need(a, 2, 3, 'RANK'); if (bad) return bad;
    const x = num(s.sc(a[0])); if (isErr(x)) return x;
    const n = numsOf(s, [a[1]]); if (isErr(n)) return n;
    const asc = a[2] ? num(s.sc(a[2])) : 0; if (isErr(asc)) return asc;
    if (!n.includes(x)) return E('#N/A', 'Nilai tidak ada di daftar');
    return 1 + n.filter((v) => (asc ? v < x : v > x)).length;
  },
  SUMPRODUCT: (a, s) => {
    if (!a.length) return E('#VALUE!', 'SUMPRODUCT butuh rentang');
    const gs: Scalar[][] = [];
    for (const x of a) { const g = s.area(x); if (isErr(g)) return g; gs.push(g.flat()); }
    if (gs.some((g) => g.length !== gs[0].length)) return E('#VALUE!', 'Semua rentang SUMPRODUCT harus sama ukurannya');
    let t = 0;
    for (let i = 0; i < gs[0].length; i++) t += gs.reduce((p, g) => p * (typeof g[i] === 'number' ? (g[i] as number) : 0), 1);
    return t;
  },
  AVERAGEIFS: ifsAgg('AVERAGEIFS', (n) => (n.length ? n.reduce((x, y) => x + y, 0) / n.length : E('#DIV/0!', 'Tidak ada data yang cocok'))),
  MAXIFS: ifsAgg('MAXIFS', (n) => (n.length ? Math.max(...n) : 0)),
  MINIFS: ifsAgg('MINIFS', (n) => (n.length ? Math.min(...n) : 0)),
  IFS: (a, s) => {
    if (a.length < 2 || a.length % 2) return E('#VALUE!', 'IFS: (syarat1, hasil1, syarat2, hasil2, ...)');
    for (let i = 0; i < a.length; i += 2) { const c = bool(s.sc(a[i])); if (isErr(c)) return c; if (c) return s.sc(a[i + 1]); }
    return E('#N/A', 'Tidak ada syarat IFS yang terpenuhi');
  },
  SWITCH: (a, s) => {
    if (a.length < 3) return E('#VALUE!', 'SWITCH: (nilai, cocok1, hasil1, ..., [lainnya])');
    const v = s.sc(a[0]); if (isErr(v)) return v;
    let i = 1;
    for (; i + 1 < a.length; i += 2) { const k = s.sc(a[i]); if (!isErr(k) && cmp(v, k) === 0) return s.sc(a[i + 1]); }
    return i < a.length ? s.sc(a[i]) : E('#N/A', 'Tidak ada yang cocok di SWITCH');
  },
  CHOOSE: (a, s) => { const k = num(s.sc(a[0])); if (isErr(k)) return k; const i = Math.floor(k); return i < 1 || i >= a.length ? E('#VALUE!', `Pilihan ke-${i} tidak ada`) : s.sc(a[i]); },
  FIND: (a, s) => {
    const bad = need(a, 2, 3, 'FIND'); if (bad) return bad;
    const f = str(s.sc(a[0])), t = str(s.sc(a[1])); if (isErr(f)) return f; if (isErr(t)) return t;
    const st = a[2] ? num(s.sc(a[2])) : 1; if (isErr(st)) return st;
    const i = t.indexOf(f, st - 1); return i < 0 ? E('#VALUE!', `"${f}" tidak ditemukan`) : i + 1;
  },
  SEARCH: (a, s) => {
    const bad = need(a, 2, 3, 'SEARCH'); if (bad) return bad;
    const f = str(s.sc(a[0])), t = str(s.sc(a[1])); if (isErr(f)) return f; if (isErr(t)) return t;
    const st = a[2] ? num(s.sc(a[2])) : 1; if (isErr(st)) return st;
    const i = t.toLowerCase().indexOf(f.toLowerCase(), st - 1); return i < 0 ? E('#VALUE!', `"${f}" tidak ditemukan`) : i + 1;
  },
  SUBSTITUTE: (a, s) => {
    const bad = need(a, 3, 4, 'SUBSTITUTE'); if (bad) return bad;
    const t = str(s.sc(a[0])), o = str(s.sc(a[1])), n = str(s.sc(a[2])); if (isErr(t)) return t; if (isErr(o)) return o; if (isErr(n)) return n;
    if (o === '') return t;
    if (!a[3]) return t.split(o).join(n);
    const k = num(s.sc(a[3])); if (isErr(k)) return k;
    let idx = -1; for (let c = 0; c < k; c++) { idx = t.indexOf(o, idx + 1); if (idx < 0) return t; }
    return t.slice(0, idx) + n + t.slice(idx + o.length);
  },
  REPLACE: (a, s) => {
    const bad = need(a, 4, 4, 'REPLACE'); if (bad) return bad;
    const t = str(s.sc(a[0])), n = str(s.sc(a[3])); if (isErr(t)) return t; if (isErr(n)) return n;
    const st = num(s.sc(a[1])), k = num(s.sc(a[2])); if (isErr(st)) return st; if (isErr(k)) return k;
    return t.slice(0, st - 1) + n + t.slice(st - 1 + k);
  },
  REPT: (a, s) => { const t = str(s.sc(a[0])); if (isErr(t)) return t; const k = num(s.sc(a[1])); if (isErr(k)) return k; return k < 0 ? E('#VALUE!') : t.repeat(Math.min(200, Math.floor(k))); },
  VALUE: (a, s) => { const v = s.sc(a[0]); if (typeof v === 'string') { const n = Number(v.trim().replace(/\./g, '').replace(',', '.')); return v.trim() === '' || isNaN(n) ? E('#VALUE!', `"${v}" bukan angka`) : n; } return num(v); },
  TEXTJOIN: (a, s) => {
    if (a.length < 3) return E('#VALUE!', 'TEXTJOIN: (pemisah, abaikan_kosong, teks1, ...)');
    const d = str(s.sc(a[0])); if (isErr(d)) return d; const ig = bool(s.sc(a[1])); if (isErr(ig)) return ig;
    const parts: string[] = [];
    for (const v of s.flat(a.slice(2)).vals) { const t = str(v); if (isErr(t)) return t; if (ig && t === '') continue; parts.push(t); }
    return parts.join(d);
  },
  ISBLANK: ISX((v) => v === null),
  ISNUMBER: ISX((v) => typeof v === 'number'),
  ISTEXT: ISX((v) => typeof v === 'string'),
  ISERROR: ISX((v) => isErr(v)),
  ISEVEN: (a, s) => { const v = nums(s, a, 'ISEVEN', 1, 1); return isErr(v) ? v : Math.floor(Math.abs(v[0])) % 2 === 0; },
  ISODD: (a, s) => { const v = nums(s, a, 'ISODD', 1, 1); return isErr(v) ? v : Math.floor(Math.abs(v[0])) % 2 === 1; },
  DATE: (a, s) => { const v = nums(s, a, 'DATE', 3, 3); return isErr(v) ? v : toSerial(v[0], v[1], v[2]); },
  YEAR: dateFn((p) => p.y, 'YEAR'),
  MONTH: dateFn((p) => p.m, 'MONTH'),
  DAY: dateFn((p) => p.d, 'DAY'),
  WEEKDAY: (a, s) => { const v = nums(s, a, 'WEEKDAY', 1, 2); if (isErr(v)) return v; const wd = fromSerial(v[0]).wd; return (v[1] ?? 1) === 2 ? ((wd + 6) % 7) + 1 : wd + 1; },
  DAYS: (a, s) => { const v = nums(s, a, 'DAYS', 2, 2); return isErr(v) ? v : Math.floor(v[0]) - Math.floor(v[1]); },
  EDATE: (a, s) => { const v = nums(s, a, 'EDATE', 2, 2); if (isErr(v)) return v; const p = fromSerial(v[0]); const last = fromSerial(toSerial(p.y, p.m + v[1] + 1, 0)).d; return toSerial(p.y, p.m + v[1], Math.min(p.d, last)); },
  EOMONTH: (a, s) => { const v = nums(s, a, 'EOMONTH', 2, 2); if (isErr(v)) return v; const p = fromSerial(v[0]); return toSerial(p.y, p.m + v[1] + 1, 0); },
  DATEDIF: (a, s) => {
    const bad = need(a, 3, 3, 'DATEDIF'); if (bad) return bad;
    const x = num(s.sc(a[0])), y = num(s.sc(a[1])); if (isErr(x)) return x; if (isErr(y)) return y;
    const u = str(s.sc(a[2])); if (isErr(u)) return u;
    if (y < x) return E('#NUM!', 'Tanggal akhir lebih awal dari tanggal mulai');
    const p = fromSerial(x), q = fromSerial(y);
    let m = (q.y - p.y) * 12 + q.m - p.m; if (q.d < p.d) m--;
    const U = u.toUpperCase();
    return U === 'D' ? Math.floor(y) - Math.floor(x) : U === 'M' ? m : U === 'Y' ? Math.floor(m / 12) : E('#NUM!', 'Satuan DATEDIF: "d", "m", atau "y"');
  },
} as Record<string, Fn>);

FN.JIKA = FN.IF; // alias Excel bahasa Indonesia

export const FUNCTIONS = Object.keys(FN);

// ---------- tampilan ----------
export type Fmt = 'rp' | 'ribuan' | 'num' | 'tgl' | 'pct' | undefined;
/** 1500000 -> "1.500.000" tanpa bergantung data locale perangkat. */
export const ribuan = (v: number) => { const n = Math.round(v); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
export function display(v: Scalar, fmt?: Fmt): string {
  if (v === null) return '';
  if (isErr(v)) return v.err;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    if (fmt === 'rp') return 'Rp' + ribuan(v);
    if (fmt === 'ribuan') return ribuan(v); // hemat tempat di layar sempit
    if (fmt === 'tgl') { const p = fromSerial(v); return `${String(p.d).padStart(2, '0')}/${String(p.m).padStart(2, '0')}/${p.y}`; }
    if (fmt === 'pct') return `${Math.round(v * 1000) / 10}%`.replace('.', ',');
    const r = Math.round(v * 100) / 100;
    return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
  }
  return v;
}

/** Hitung semua sel sekaligus. */
export function computeAll(cells: Cells): Record<string, Scalar> {
  const sh = new Sheet(cells);
  const out: Record<string, Scalar> = {};
  for (const k of Object.keys(cells)) out[k] = sh.value(k);
  return out;
}

/** Geser referensi relatif (untuk "Isi ke bawah"): =B2-C2 digeser 1 baris jadi =B3-C3. $ dikunci. */
export function shiftFormula(src: string, dr: number, dc: number): string {
  if (!src.startsWith('=')) return src;
  return src.split('"').map((seg, i) => (i % 2 ? seg : seg.replace(
    /(^|[^A-Za-z0-9_$])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_(])/g,
    (_m, pre, d1, col, d2, row) => pre + d1 + (d1 ? col : numToCol(Math.max(1, colToNum(col) + dc))) + d2 + (d2 ? row : Math.max(1, +row + dr)),
  ))).join('"');
}

/** Referensi & rentang di dalam rumus, berurutan, untuk diwarnai. */
export function refsIn(src: string): { text: string; start: number; cells: string[] }[] {
  const out: { text: string; start: number; cells: string[] }[] = [];
  if (!src.startsWith('=')) return out;
  let inStr = false;
  const re = /\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?(?![A-Za-z0-9_(])/g;
  let m: RegExpExecArray | null;
  const quoteAt = (k: number) => { let q = 0; for (let j = 0; j < k; j++) if (src[j] === '"') q++; return q % 2 === 1; };
  while ((m = re.exec(src))) {
    const prev = src[m.index - 1];
    if (prev && /[A-Za-z0-9_]/.test(prev)) continue;
    inStr = quoteAt(m.index);
    if (inStr) continue;
    const c1 = colToNum(m[1]), r1 = +m[2];
    const c2 = m[3] ? colToNum(m[3]) : c1, r2 = m[4] ? +m[4] : r1;
    const cells: string[] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2) && cells.length < 400; r++)
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) cells.push(refName(c, r));
    out.push({ text: m[0], start: m.index, cells });
  }
  return out;
}

/** Nama fungsi yang dipakai di rumus (untuk syarat "harus pakai VLOOKUP"). */
export function usedFunctions(src: string): string[] {
  const pr = parseFormula(src);
  if (!pr.ok) return [];
  const out = new Set<string>();
  const walk = (n: Node) => { if (n.k === 'fn') { out.add(n.name === 'JIKA' ? 'IF' : n.name); n.args.forEach(walk); } else if (n.k === 'bin') { walk(n.a); walk(n.b); } else if (n.k === 'neg' || n.k === 'pct') walk(n.a); };
  walk(pr.node);
  return [...out];
}
