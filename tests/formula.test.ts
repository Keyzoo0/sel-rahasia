// Uji mesin rumus: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeAll, parseFormula, display, usedFunctions, isErr } from '../src/engine/formula.ts';

const run = (cells: Record<string, string>, ref: string) => computeAll(cells)[ref];
const errOf = (v: unknown) => (isErr(v) ? v.err : v);

test('aritmetika dan prioritas operator', () => {
  assert.equal(run({ A1: '=1+2*3' }, 'A1'), 7);
  assert.equal(run({ A1: '=(1+2)*3' }, 'A1'), 9);
  assert.equal(run({ A1: '=2^3^2' }, 'A1'), 512);
  assert.equal(run({ A1: '=-2^2' }, 'A1'), 4); // sama dengan Excel
  assert.equal(run({ A1: '=10%' }, 'A1'), 0.1);
  assert.equal(errOf(run({ A1: '=1/0' }, 'A1')), '#DIV/0!');
});

test('referensi, rentang, SUM tutup kurung otomatis', () => {
  const c = { B2: '7', B3: '3', B4: '=B2+B3', B5: '=SUM(B2:B4' };
  assert.equal(run(c, 'B4'), 10);
  assert.equal(run(c, 'B5'), 20);
  assert.equal(parseFormula('=SUM(B2:B4').ok && (parseFormula('=SUM(B2:B4') as any).fixed, '=SUM(B2:B4)');
});

test('teks di rentang diabaikan SUM, literal teks angka ikut', () => {
  assert.equal(run({ A1: '5', A2: 'abc', A3: '=SUM(A1:A2)' }, 'A3'), 5);
  assert.equal(run({ A1: '=SUM("5",1)' }, 'A1'), 6);
  assert.equal(errOf(run({ A1: '=SUM("x",1)' }, 'A1')), '#VALUE!');
});

test('IF, AND, OR, IFERROR, perbandingan teks', () => {
  assert.equal(run({ A1: '80', B1: '=IF(A1>=75,"Lulus","Gagal")' }, 'B1'), 'Lulus');
  assert.equal(run({ A1: 'Hadir', B1: '=IF(A1="hadir",1,0)' }, 'B1'), 1);
  assert.equal(run({ A1: '=AND(1>0,2>1)' }, 'A1'), true);
  assert.equal(run({ A1: '=OR(1>2,FALSE)' }, 'A1'), false);
  assert.equal(run({ A1: '=IFERROR(1/0,"x")' }, 'A1'), 'x');
  assert.equal(run({ A1: '=JIKA(1>0;"ya";"tidak")' }, 'A1'), 'ya'); // gaya Excel Indonesia
});

test('COUNTIF/SUMIF/SUMIFS/COUNTIFS dengan kriteria', () => {
  const c = { A1: 'Gudang', A2: 'Kantor', A3: 'Gudang', A4: 'gudang', B1: '10', B2: '20', B3: '30', B4: '5' };
  assert.equal(run({ ...c, C1: '=COUNTIF(A1:A4,"Gudang")' }, 'C1'), 3);
  assert.equal(run({ ...c, C1: '=COUNTIF(B1:B4,">=10")' }, 'C1'), 3);
  assert.equal(run({ ...c, C1: '=COUNTIF(A1:A4,"G*")' }, 'C1'), 3);
  assert.equal(run({ ...c, C1: '=SUMIF(A1:A4,"Kantor",B1:B4)' }, 'C1'), 20);
  assert.equal(run({ ...c, C1: '=SUMIFS(B1:B4,A1:A4,"Gudang",B1:B4,">8")' }, 'C1'), 40);
  assert.equal(run({ ...c, C1: '=COUNTIFS(A1:A4,"Gudang",B1:B4,"<20")' }, 'C1'), 2);
});

test('VLOOKUP, XLOOKUP, INDEX/MATCH', () => {
  const c = { D1: 'K-01', E1: 'Rina', D2: 'K-02', E2: 'Bram', D3: 'K-03', E3: 'Tika' };
  assert.equal(run({ ...c, A1: '=VLOOKUP("K-02",D1:E3,2,FALSE)' }, 'A1'), 'Bram');
  assert.equal(errOf(run({ ...c, A1: '=VLOOKUP("K-09",D1:E3,2,FALSE)' }, 'A1')), '#N/A');
  assert.equal(errOf(run({ ...c, A1: '=VLOOKUP("K-02",D1:E3,3,FALSE)' }, 'A1')), '#REF!');
  assert.equal(run({ ...c, A1: '=XLOOKUP("K-03",D1:D3,E1:E3)' }, 'A1'), 'Tika');
  assert.equal(run({ ...c, A1: '=XLOOKUP("X",D1:D3,E1:E3,"-")' }, 'A1'), '-');
  assert.equal(run({ ...c, A1: '=INDEX(E1:E3,MATCH("K-01",D1:D3,0))' }, 'A1'), 'Rina');
  // pencarian mendekati (tabel tarif)
  const t = { D1: '0', E1: 'C', D2: '60', E2: 'B', D3: '80', E3: 'A' };
  assert.equal(run({ ...t, A1: '=VLOOKUP(75,D1:E3,2)' }, 'A1'), 'B');
});

test('fungsi teks', () => {
  assert.equal(run({ A1: 'LAP-0041', B1: '=LEFT(A1,3)' }, 'B1'), 'LAP');
  assert.equal(run({ A1: 'LAP-0041', B1: '=RIGHT(A1,4)' }, 'B1'), '0041');
  assert.equal(run({ A1: 'LAP-0041', B1: '=MID(A1,5,2)' }, 'B1'), '00');
  assert.equal(run({ A1: 'siti  nurhaliza ', B1: '=PROPER(TRIM(A1))' }, 'B1'), 'Siti Nurhaliza');
  assert.equal(run({ A1: 'LAP', B1: '41', C1: '=A1&"-"&B1' }, 'C1'), 'LAP-41');
});

test('kesalahan yang ramah', () => {
  assert.equal(errOf(run({ A1: '=A1+1' }, 'A1')), '#SIKLUS!');
  assert.equal(errOf(run({ A1: '=FOO(1)' }, 'A1')), '#NAME?');
  assert.equal(errOf(run({ A1: '=SUM(B1:)' }, 'A1')), '#RUMUS!');
  assert.equal(errOf(run({ A1: '=1+' }, 'A1')), '#RUMUS!');
  const bad = parseFormula('=IF(A1>5,Lulus,"x")');
  assert.equal(bad.ok, false);
  assert.match((bad as any).msg, /kutip/);
});

test('tampilan & fungsi terpakai', () => {
  assert.equal(display(1500000, 'rp'), 'Rp1.500.000');
  assert.equal(display(2.5), '2.5');
  assert.equal(display(10 / 3), '3.33');
  assert.deepEqual(usedFunctions('=IFERROR(VLOOKUP(A1,B1:B3,1),0)').sort(), ['IFERROR', 'VLOOKUP'].sort());
});

import { shiftFormula, refsIn } from '../src/engine/formula.ts';
test('isi ke bawah menggeser referensi relatif saja', () => {
  assert.equal(shiftFormula('=B2-C2', 2, 0), '=B4-C4');
  assert.equal(shiftFormula('=$B$2*C2', 1, 0), '=$B$2*C3');
  assert.equal(shiftFormula('=COUNTIF(B2:B9,"K-07")', 1, 0), '=COUNTIF(B3:B10,"K-07")');
  assert.equal(shiftFormula('=LOG10(A1)', 1, 0), '=LOG10(A2)');
  assert.equal(shiftFormula('12', 1, 0), '12');
});
test('referensi untuk pewarnaan', () => {
  const r = refsIn('=SUM(B2:B4)+C1&"A1"');
  assert.deepEqual(r.map((x) => x.text), ['B2:B4', 'C1']);
  assert.deepEqual(r[0].cells, ['B2', 'B3', 'B4']);
});
import { ribuan } from '../src/engine/formula.ts';
test('pemisah ribuan manual', () => {
  assert.equal(ribuan(5880000), '5.880.000');
  assert.equal(ribuan(-1200), '-1.200');
  assert.equal(ribuan(999), '999');
});
