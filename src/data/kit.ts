// Pembuat level ringkas: cukup tulis tabel, kunci jawaban, dan dialog.
// Target, chip keyboard, dan petunjuk dihitung otomatis dari kunci jawaban,
// jadi target tidak mungkin salah hitung.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import type { Cells, Fmt, Scalar } from '../engine/formula';
import { computeAll, parseRef, refName, shiftFormula, toSerial, usedFunctions } from '../engine/formula';

export type Who = 'zainul' | 'ratna' | 'dimas' | 'jaya' | 'suci' | 'narasi';
export type Fx = 'scare' | 'flicker';
export type Line =
  | { who: Who; text: string; fx?: Fx }
  | { who: 'suci'; options: [string, string]; replies: [Line, Line] };

export type Level = {
  id: string;
  bab: number;
  n: number;
  title: string;
  skill: string;
  goal: string;
  by: Who;
  cols: number;
  rows: number;
  colW?: number[];
  fmt?: Record<string, Fmt>;
  data: Cells;
  editable: string[];
  targets: Record<string, Scalar>;
  sol: Record<string, string>;
  needFn?: string[];
  needFormula: boolean;
  fill?: { from: string; to: string };
  chips: string[];
  hints: [string, string, string];
  intro: Line[];
  win: Line[];
};

/** Dialog ringkas: 'z:teks' (Zainul), 'Z:teks' (Zainul + kejutan), r Ratna, d Dimas, j Jaya, s Suci, n narasi, N narasi + lampu berkedip.
 *  Pilihan: ['pilihan A', 'pilihan B', 'r:balasan A', 'r:balasan B']. */
export type Src = string | [string, string, string, string];
const WHO: Record<string, Who> = { z: 'zainul', Z: 'zainul', r: 'ratna', d: 'dimas', j: 'jaya', s: 'suci', n: 'narasi', N: 'narasi' };

export function line(src: string): Line {
  const m = /^([zZrdjsnN]):\s?([\s\S]*)$/.exec(src);
  if (!m) return { who: 'narasi', text: src };
  const fx: Fx | undefined = m[1] === 'Z' ? 'scare' : m[1] === 'N' ? 'flicker' : undefined;
  return fx ? { who: WHO[m[1]], text: m[2], fx } : { who: WHO[m[1]], text: m[2] };
}
export const lines = (xs: Src[]): Line[] =>
  xs.map((x) => (typeof x === 'string' ? line(x) : { who: 'suci', options: [x[0], x[1]], replies: [line(x[2]), line(x[3])] }));

// ---------- petunjuk ----------
const TIPS: Record<string, string> = {
  SUM: 'SUM menjumlahkan banyak sel sekaligus: =SUM(awal:akhir).',
  AVERAGE: 'AVERAGE = rata-rata: =AVERAGE(rentang).',
  MIN: 'MIN mencari angka terkecil di rentang.',
  MAX: 'MAX mencari angka terbesar di rentang.',
  COUNT: 'COUNT menghitung sel yang berisi ANGKA saja.',
  COUNTA: 'COUNTA menghitung sel yang tidak kosong (angka maupun teks).',
  COUNTBLANK: 'COUNTBLANK menghitung sel yang kosong.',
  ROUND: 'ROUND(angka, digit) membulatkan. Digit 0 = bilangan bulat.',
  ROUNDUP: 'ROUNDUP selalu membulatkan ke atas, ROUNDDOWN ke bawah.',
  ROUNDDOWN: 'ROUNDDOWN selalu membulatkan ke bawah (memotong).',
  INT: 'INT membuang angka di belakang koma (ke bawah).',
  MOD: 'MOD(angka, pembagi) memberi SISA bagi.',
  ABS: 'ABS menghilangkan tanda minus.',
  IF: 'IF(syarat, jika_benar, jika_salah). Teks hasil diapit tanda kutip.',
  AND: 'AND bernilai TRUE hanya jika SEMUA syarat benar.',
  OR: 'OR bernilai TRUE jika SALAH SATU syarat benar.',
  NOT: 'NOT membalik TRUE jadi FALSE dan sebaliknya.',
  IFS: 'IFS(syarat1, hasil1, syarat2, hasil2, ...) dicek berurutan dari kiri.',
  IFERROR: 'IFERROR(rumus, cadangan): jika rumus error, tampilkan cadangan.',
  IFNA: 'IFNA hanya menangkap error #N/A.',
  COUNTIF: 'COUNTIF(rentang, syarat) menghitung sel yang memenuhi syarat.',
  COUNTIFS: 'COUNTIFS(rentang1, syarat1, rentang2, syarat2) = banyak syarat sekaligus.',
  SUMIF: 'SUMIF(rentang_syarat, syarat, rentang_jumlah).',
  SUMIFS: 'SUMIFS(rentang_jumlah, rentang_syarat1, syarat1, ...). Rentang jumlah di DEPAN.',
  AVERAGEIF: 'AVERAGEIF(rentang_syarat, syarat, rentang_rata).',
  AVERAGEIFS: 'AVERAGEIFS(rentang_rata, rentang_syarat, syarat, ...).',
  MAXIFS: 'MAXIFS(rentang_hasil, rentang_syarat, syarat).',
  MINIFS: 'MINIFS(rentang_hasil, rentang_syarat, syarat).',
  VLOOKUP: 'VLOOKUP(yang_dicari, tabel, nomor_kolom, FALSE). FALSE = harus persis sama.',
  HLOOKUP: 'HLOOKUP seperti VLOOKUP, tapi tabelnya mendatar (cari di baris pertama).',
  XLOOKUP: 'XLOOKUP(yang_dicari, kolom_cari, kolom_hasil).',
  MATCH: 'MATCH(yang_dicari, rentang, 0) memberi POSISI ke berapa.',
  INDEX: 'INDEX(rentang, nomor_baris) mengambil isi pada posisi itu.',
  LEFT: 'LEFT(teks, n) mengambil n huruf dari KIRI.',
  RIGHT: 'RIGHT(teks, n) mengambil n huruf dari KANAN.',
  MID: 'MID(teks, mulai, n) mengambil n huruf mulai posisi tertentu.',
  LEN: 'LEN menghitung jumlah karakter, spasi juga dihitung.',
  UPPER: 'UPPER membuat semua huruf kapital.',
  LOWER: 'LOWER membuat semua huruf kecil.',
  PROPER: 'PROPER membuat Huruf Awal Kapital.',
  TRIM: 'TRIM membuang spasi berlebih.',
  CONCAT: 'CONCAT menggabungkan teks. Bisa juga pakai &.',
  TEXTJOIN: 'TEXTJOIN(pemisah, TRUE, rentang) menggabung dengan pemisah.',
  FIND: 'FIND(dicari, teks) memberi posisi huruf. Peka huruf besar/kecil.',
  SEARCH: 'SEARCH seperti FIND tapi tidak peduli huruf besar/kecil.',
  SUBSTITUTE: 'SUBSTITUTE(teks, lama, baru) mengganti potongan teks.',
  REPLACE: 'REPLACE(teks, mulai, jumlah, baru) mengganti berdasarkan posisi.',
  REPT: 'REPT(teks, n) mengulang teks n kali.',
  VALUE: 'VALUE mengubah teks angka menjadi angka sungguhan.',
  DATE: 'DATE(tahun, bulan, hari) membuat tanggal.',
  YEAR: 'YEAR mengambil tahun dari tanggal.',
  MONTH: 'MONTH mengambil bulan (1–12) dari tanggal.',
  DAY: 'DAY mengambil tanggal (1–31).',
  WEEKDAY: 'WEEKDAY(tgl, 2): Senin=1 … Minggu=7.',
  DAYS: 'DAYS(akhir, awal) = selisih hari.',
  EDATE: 'EDATE(tgl, n) = tanggal n bulan kemudian.',
  EOMONTH: 'EOMONTH(tgl, 0) = tanggal terakhir di bulan itu.',
  DATEDIF: 'DATEDIF(awal, akhir, "y") = selisih tahun penuh. "m" bulan, "d" hari.',
  MEDIAN: 'MEDIAN = nilai tengah setelah diurutkan.',
  LARGE: 'LARGE(rentang, k) = terbesar ke-k.',
  SMALL: 'SMALL(rentang, k) = terkecil ke-k.',
  RANK: 'RANK(nilai, rentang) = peringkat, terbesar = 1.',
  SUMPRODUCT: 'SUMPRODUCT(r1, r2) mengalikan pasangan lalu menjumlahkan semuanya.',
  SWITCH: 'SWITCH(nilai, cocok1, hasil1, ..., lainnya).',
  CHOOSE: 'CHOOSE(nomor, pilihan1, pilihan2, ...).',
  ISBLANK: 'ISBLANK bernilai TRUE jika sel kosong.',
  ISNUMBER: 'ISNUMBER bernilai TRUE jika isinya angka.',
  ISTEXT: 'ISTEXT bernilai TRUE jika isinya teks.',
  ISERROR: 'ISERROR bernilai TRUE jika hasilnya error.',
  SQRT: 'SQRT = akar kuadrat.',
  POWER: 'POWER(angka, pangkat), sama dengan angka^pangkat.',
};
const OPS_TIP = 'Rumus selalu diawali "=". Ketuk sel untuk memasukkan alamatnya, lalu pakai + - * / di antaranya.';

/** Sembunyikan alamat sel di rumus: =SUM(B2:B4) -> =SUM(▢:▢). */
const mask = (f: string) => f.split('"').map((seg, i) => (i % 2 ? seg : seg.replace(/\$?[A-Z]{1,3}\$?\d+/g, '▢'))).join('"');

// ---------- chip keyboard ----------
/** Fungsi "kembaran" sebagai pengecoh, supaya pemain harus berpikir. */
const TWIN: Record<string, string> = {
  SUM: 'AVERAGE', AVERAGE: 'SUM', MIN: 'MAX', MAX: 'MIN', COUNT: 'COUNTA', COUNTA: 'COUNT', COUNTBLANK: 'COUNTA',
  ROUND: 'INT', ROUNDUP: 'ROUNDDOWN', ROUNDDOWN: 'ROUNDUP', AND: 'OR', OR: 'AND', COUNTIF: 'SUMIF', SUMIF: 'COUNTIF',
  AVERAGEIF: 'SUMIF', COUNTIFS: 'SUMIFS', SUMIFS: 'COUNTIFS', UPPER: 'LOWER', LOWER: 'UPPER', PROPER: 'UPPER', TRIM: 'LEN',
  LEFT: 'RIGHT', RIGHT: 'LEFT', MID: 'LEFT', LEN: 'TRIM', VLOOKUP: 'HLOOKUP', HLOOKUP: 'VLOOKUP', XLOOKUP: 'VLOOKUP',
  MATCH: 'INDEX', YEAR: 'MONTH', MONTH: 'DAY', DAY: 'YEAR', WEEKDAY: 'DAY', EDATE: 'EOMONTH', EOMONTH: 'EDATE',
  MEDIAN: 'AVERAGE', LARGE: 'SMALL', SMALL: 'LARGE', RANK: 'LARGE', SUMPRODUCT: 'SUM', MAXIFS: 'MINIFS', MINIFS: 'MAXIFS',
  AVERAGEIFS: 'SUMIFS', FIND: 'SEARCH', SEARCH: 'FIND', SUBSTITUTE: 'REPLACE', REPLACE: 'SUBSTITUTE', SWITCH: 'CHOOSE',
  CHOOSE: 'SWITCH', IFS: 'IF', IFERROR: 'IFNA', IFNA: 'IFERROR', ISBLANK: 'ISNUMBER', ISNUMBER: 'ISTEXT', ABS: 'INT',
  MOD: 'INT', TEXTJOIN: 'CONCAT', DATE: 'DAYS', DATEDIF: 'DAYS', VALUE: 'LEN',
};
const OP_ORDER = ['>=', '<=', '<>', '>', '<', '+', '-', '*', '/', '^', '&', '%'];
export function chipsFor(formulas: string[], extra: string[] = []): string[] {
  const fns: string[] = [], lits: string[] = [], ops = new Set<string>();
  let colon = false, comma = false, paren = false, dollar = false;
  for (const f of formulas) {
    const body = f.replace(/^=/, '');
    const parts = body.split('"');
    parts.forEach((seg, i) => {
      if (i % 2) { lits.push(`"${seg}"`); return; }
      if (seg.includes('$')) dollar = true;
      let rest = seg.replace(/\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?/g, (m) => { if (m.includes(':')) colon = true; return ' '; });
      rest = rest.replace(/([A-Z][A-Z0-9]*)\(/g, (_m, n) => { fns.push(n + '('); return ' '; });
      rest = rest.replace(/\b(TRUE|FALSE)\b/g, (m) => { lits.push(m); return ' '; });
      rest = rest.replace(/\d+(?:\.\d+)?/g, (m) => { lits.push(m); return ' '; });
      if (rest.includes(',') || rest.includes(';')) comma = true;
      if (rest.includes('(')) paren = true;
      for (const op of OP_ORDER) if (rest.includes(op)) { ops.add(op); rest = rest.split(op).join(' '); }
      if (rest.includes('=')) ops.add('=');
    });
  }
  const decoy = fns.map((f) => TWIN[f.slice(0, -1)]).find((t) => t && !fns.includes(t + '('));
  if (decoy) fns.push(decoy + '(');
  const out = ['=', ...fns, ...(paren ? ['('] : []), ...(colon ? [':'] : []), ...(comma ? [','] : []),
    ...OP_ORDER.filter((o) => ops.has(o)), ...lits, ...extra, ...(dollar ? ['F4'] : []), ')'];
  return [...new Set(out)];
}

// ---------- definisi level ----------
export type Cell = string | number | null;
export type Def = {
  t: string; // judul
  k: string; // label keterampilan
  g: string; // tujuan
  by?: Who; // siapa yang memberi tugas
  d: Cell[][]; // tabel mulai A1; 'D:2026-09-03' = tanggal
  s: Record<string, string>; // kunci jawaban
  fill?: string; // 'D2:D6' (sel pertama harus ada di s)
  w?: number[];
  f?: Record<string, Fmt>;
  x?: string[]; // chip pengecoh
  h?: string; // petunjuk 1 kustom
  any?: boolean; // boleh pakai fungsi apa saja
  i: Src[];
  v: Src[];
};

export function cellText(c: Cell): string {
  if (c === null || c === undefined) return '';
  if (typeof c === 'number') return String(c);
  const m = /^D:(\d{4})-(\d{2})-(\d{2})$/.exec(c);
  return m ? String(toSerial(+m[1], +m[2], +m[3])) : c;
}

export function build(bab: number, defs: Def[]): Level[] {
  return defs.map((d, k) => {
    const data: Cells = {};
    let cols = 0;
    d.d.forEach((row, r) => { cols = Math.max(cols, row.length); row.forEach((c, ci) => { const t = cellText(c); if (t !== '') data[refName(ci + 1, r + 1)] = t; }); });
    const sol: Record<string, string> = { ...d.s };
    const solved: Cells = { ...data, ...sol };
    let fill: Level['fill'];
    const editable = Object.keys(d.s);
    if (d.fill) {
      const [a, b] = d.fill.split(':');
      const p = parseRef(a)!, q = parseRef(b)!;
      fill = { from: a, to: b };
      for (let r = p.r + 1; r <= q.r; r++) { const ref = refName(p.c, r); solved[ref] = shiftFormula(sol[a], r - p.r, 0); editable.push(ref); }
    }
    const vals = computeAll(solved);
    const targets: Record<string, Scalar> = {};
    editable.forEach((r) => { targets[r] = vals[r]; });
    let rows = d.d.length;
    editable.forEach((r) => { const p = parseRef(r)!; rows = Math.max(rows, p.r); cols = Math.max(cols, p.c); });
    const forms = Object.values(sol);
    const fnList = [...new Set(forms.flatMap(usedFunctions))];
    const main = fnList[0];
    const keys = Object.keys(sol);
    const ans = keys.length === 1 && !fill && editable.length === 1 ? `Jawaban: ${sol[keys[0]]}` : `Jawaban: ${keys.map((r) => `${r} ${sol[r]}`).join(' · ')}${fill ? ', lalu Isi ↓' : ''}`;
    const how = keys.length === 1 ? `Pola: ${mask(sol[keys[0]])}${fill ? ' lalu Isi ↓' : ''} (▢ = ketuk selnya)` : `Pola: ${keys.map((r) => `${r} ${mask(sol[r])}`).join(' · ')}`;
    return {
      id: `${bab}-${k + 1}`, bab, n: k + 1,
      title: d.t, skill: d.k, goal: d.g, by: d.by ?? 'ratna',
      cols, rows, colW: d.w, fmt: d.f, data, editable, targets, sol,
      needFn: d.any || !fnList.length ? undefined : fnList,
      needFormula: true, fill,
      chips: chipsFor(forms, d.x),
      hints: [d.h ?? (main ? TIPS[main] ?? OPS_TIP : OPS_TIP), how, ans],
      intro: lines(d.i), win: lines(d.v),
    };
  });
}
