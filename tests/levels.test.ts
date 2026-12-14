// Semua 100 level harus bisa diselesaikan, tanpa target error, dan muat di layar HP 360 dp.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeAll, isErr, parseFormula, parseRef, refName, shiftFormula, usedFunctions, FN } from '../src/engine/formula.ts';
import { LEVELS } from '../src/data/levels.ts';

test('jumlah level 100, id unik', () => {
  assert.equal(LEVELS.length, 100);
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, 100);
});

for (const l of LEVELS) {
  test(`level ${l.id} ${l.title}`, () => {
    const cells = { ...l.data };
    for (const r of l.editable) assert.ok(!cells[r], `${r} harus kosong di awal`);
    for (const [r, f] of Object.entries(l.sol)) { const p = parseFormula(f); assert.ok(p.ok, `kunci ${r} gagal diurai`); cells[r] = f; }
    if (l.fill) { const a = parseRef(l.fill.from)!, b = parseRef(l.fill.to)!; for (let r = a.r + 1; r <= b.r; r++) cells[refName(a.c, r)] = shiftFormula(cells[l.fill.from], r - a.r, 0); }
    const v = computeAll(cells);
    for (const [r, t] of Object.entries(l.targets)) {
      assert.ok(t !== null && t !== '' && !isErr(t), `${r} target kosong/error: ${JSON.stringify(t)}`);
      assert.deepEqual(v[r], t);
    }
    for (const fn of Object.values(l.sol).flatMap(usedFunctions)) assert.ok(FN[fn], `fungsi ${fn} tidak ada`);
    assert.ok(l.cols <= 6, `kolom ${l.cols} terlalu banyak`);
    assert.ok(l.rows <= 10, `baris ${l.rows} terlalu banyak`);
    assert.ok(l.chips.length <= 16, `chip ${l.chips.length}: ${l.chips.join(' ')}`);
    assert.ok(l.intro.length >= 2 && l.win.length >= 1);
    assert.ok(l.goal.includes(l.editable[0]), `tujuan harus menyebut ${l.editable[0]}`);
    if (l.colW) assert.equal(l.colW.length, l.cols, 'jumlah lebar kolom');
    // tiap chip fungsi bisa diurai
    for (const c of l.chips) if (/^[A-Z]+\($/.test(c)) assert.ok(FN[c.slice(0, -1)], c);
  });
}
