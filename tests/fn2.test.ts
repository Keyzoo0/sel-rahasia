import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeAll, toSerial, display } from '../src/engine/formula.ts';
const ev = (cells: Record<string, string>, ref = 'Z1') => computeAll(cells)[ref];
const d = (y: number, m: number, dd: number) => String(toSerial(y, m, dd));

test('tanggal', () => {
  assert.equal(toSerial(2026, 1, 1), 46023);
  assert.equal(display(46023, 'tgl'), '01/01/2026');
  const c = { A1: d(2026, 9, 3) };
  assert.equal(ev({ ...c, Z1: '=YEAR(A1)' }), 2026);
  assert.equal(ev({ ...c, Z1: '=MONTH(A1)' }), 9);
  assert.equal(ev({ ...c, Z1: '=DAY(A1)' }), 3);
  assert.equal(ev({ ...c, Z1: '=WEEKDAY(A1,2)' }), 4); // Kamis
  assert.equal(ev({ ...c, Z1: '=WEEKDAY(A1)' }), 5);
  assert.equal(ev({ ...c, Z1: '=DATE(2026,9,13)-A1' }), 10);
  assert.equal(ev({ ...c, Z1: '=DAYS(DATE(2026,12,25),A1)' }), 113);
  assert.equal(display(ev({ ...c, Z1: '=EOMONTH(A1,0)' }), 'tgl'), '30/09/2026');
  assert.equal(display(ev({ Z1: '=EDATE(DATE(2026,1,31),1)' }), 'tgl'), '28/02/2026');
  assert.equal(ev({ Z1: '=DATEDIF(DATE(2020,5,10),DATE(2026,5,9),"y")' }), 5);
});
test('statistik & peringkat', () => {
  const c = { A1: '5', A2: '9', A3: '2', A4: '9', A5: '7' };
  assert.equal(ev({ ...c, Z1: '=MEDIAN(A1:A5)' }), 7);
  assert.equal(ev({ ...c, Z1: '=LARGE(A1:A5,2)' }), 9);
  assert.equal(ev({ ...c, Z1: '=SMALL(A1:A5,2)' }), 5);
  assert.equal(ev({ ...c, Z1: '=RANK(A5,A1:A5)' }), 3);
  assert.equal(ev({ ...c, Z1: '=RANK(A3,A1:A5,1)' }), 1);
  assert.equal(ev({ ...c, B1: '2', B2: '1', B3: '0', B4: '1', B5: '3', Z1: '=SUMPRODUCT(A1:A5,B1:B5)' }), 49);
  assert.equal(ev({ Z1: '=ROUNDUP(2.341,1)' }), 2.4);
  assert.equal(ev({ Z1: '=ROUNDDOWN(2.399,2)' }), 2.39);
  assert.equal(ev({ Z1: '=ROUNDUP(-2.1,0)' }), -3);
  assert.equal(ev({ Z1: '=SQRT(81)+POWER(2,3)' }), 17);
});
test('IFS, MAXIFS, SWITCH, CHOOSE', () => {
  const c = { A1: 'x', A2: 'y', A3: 'x', B1: '10', B2: '30', B3: '20' };
  assert.equal(ev({ ...c, Z1: '=MAXIFS(B1:B3,A1:A3,"x")' }), 20);
  assert.equal(ev({ ...c, Z1: '=MINIFS(B1:B3,A1:A3,"x")' }), 10);
  assert.equal(ev({ ...c, Z1: '=AVERAGEIFS(B1:B3,A1:A3,"x",B1:B3,">5")' }), 15);
  assert.equal(ev({ ...c, Z1: '=IFS(B2>50,"A",B2>25,"B",TRUE,"C")' }), 'B');
  assert.equal(ev({ ...c, Z1: '=SWITCH(A2,"x",1,"y",2,0)' }), 2);
  assert.equal(ev({ ...c, Z1: '=SWITCH(A2,"x",1,9)' }), 9);
  assert.equal(ev({ Z1: '=CHOOSE(2,"a","b","c")' }), 'b');
});
test('teks lanjutan & IS', () => {
  assert.equal(ev({ Z1: '=FIND("-","ABC-12")' }), 4);
  assert.equal(ev({ Z1: '=SEARCH("abc","xxABC")' }), 3);
  assert.equal(ev({ Z1: '=SUBSTITUTE("a-b-c","-","/")' }), 'a/b/c');
  assert.equal(ev({ Z1: '=SUBSTITUTE("a-b-c","-","/",2)' }), 'a-b/c');
  assert.equal(ev({ Z1: '=REPLACE("ABCDE",2,3,"x")' }), 'AxE');
  assert.equal(ev({ Z1: '=REPT("*",3)' }), '***');
  assert.equal(ev({ Z1: '=VALUE("1.250")' }), 1250);
  assert.equal(ev({ A1: 'a', A3: 'c', Z1: '=TEXTJOIN(", ",TRUE,A1:A3)' }), 'a, c');
  assert.equal(ev({ Z1: '=ISBLANK(A9)' }), true);
  assert.equal(ev({ A1: '5', Z1: '=ISNUMBER(A1)' }), true);
  assert.equal(ev({ Z1: '=ISERROR(1/0)' }), true);
  assert.equal(ev({ Z1: '=ISEVEN(4)' }), true);
  assert.equal(display(0.155, 'pct'), '15,5%');
});
