// Layar main: lembar kerja, bilah rumus, keyboard chip, penilaian jawaban.
// Dioptimalkan untuk layar ±360 dp (Samsung A32): grid menyesuaikan lebar & tinggi, tanpa keyboard sistem.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, C, MONO, ND, T, useFx } from '../ui/kit';
import Avatar from '../ui/Avatar';
import { DIGITS } from '../data/levels';
import type { Level } from '../data/levels';
import Story from './Story';
import {
  Cells, Scalar, XErr, computeAll, display, isErr, numToCol, parseFormula, parseRef, refName, refsIn, shiftFormula, usedFunctions,
} from '../engine/formula';

const REF_COLORS = ['#2F6FE0', '#D2492A', '#8E44C9', '#13A07A', '#C98A0B'];
const NUMPAD = [...DIGITS, '.', '+', '-', '*', '/', '(', ')', ',', ':', '"', '<', '>', '=', '&'];
const ROW_HEAD = 26;
const COL_HEAD = 22;
const ERR_TEXT: Record<string, string> = {
  '#N/A': 'data yang dicari tidak ada di tabel',
  '#DIV/0!': 'ada pembagian dengan nol',
  '#VALUE!': 'jenis datanya tidak cocok (teks dihitung sebagai angka?)',
  '#REF!': 'nomor kolom/baris di luar tabel',
  '#NAME?': 'nama fungsi salah ketik',
  '#SIKLUS!': 'rumus merujuk ke selnya sendiri',
  '#RUMUS!': 'susunan rumus belum benar',
};

type Props = { level: Level; onBack: () => void; onWin: (stars: number) => void };

const TAUNTS = [
  'Rumusmu lebih seram dari wajah saya.',
  'Saya mati sekali. Rumus ini mati berkali-kali.',
  'Bahkan printer saya lebih teliti.',
  'Salah. Tapi saya tetap sayang karyawan. Sedikit.',
  'Hihihi... cek lagi rentangnya, Suci.',
  'Saya gentayangan 7 tahun gara-gara rumus begini.',
  'Tenang. Masih ada nyawa. Tidak seperti saya.',
  '#SALAH! Itu bukan error Excel. Itu penilaian saya.',
  'Dimas saja tertawa. Dari bawah meja.',
  'Pelan-pelan. Saya punya waktu. Selamanya.',
];
type Toast = { text: string; tone: 'ok' | 'bad' | 'info' } | null;

const same = (v: Scalar, t: Scalar) => {
  if (typeof t === 'number') return typeof v === 'number' && Math.abs(v - t) < 1e-6;
  if (typeof t === 'string') return typeof v === 'string' && v.trim().toLowerCase() === t.trim().toLowerCase();
  return v === t;
};
const explain = (e: XErr) => `${e.err} — ${e.msg ?? ERR_TEXT[e.err] ?? 'ada yang salah'}.`;

export default function Play({ level, onBack, onWin }: Props) {
  const [peek, setPeek] = useState<{ n: number; text: string } | null>(null);
  const hidePeek = useCallback(() => setPeek(null), []);
  const [story, setStory] = useState(false);
  const insets = useSafeAreaInsets();
  const fx = useFx();
  const [cells, setCells] = useState<Cells>(() => ({ ...level.data }));
  const [sel, setSel] = useState(level.editable[0]);
  const [editing, setEditing] = useState(false);
  const [buf, setBuf] = useState('');
  const point = useRef<{ start: number; len: number } | null>(null);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [toast, setToast] = useState<Toast>(null);
  const [tab, setTab] = useState<'f' | 'n'>('f');
  const [done, setDone] = useState<null | 'win' | 'lose'>(null);
  const [stars, setStars] = useState(0);
  const [good, setGood] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ a: string; b: string } | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];
  const blink = useState(() => new Animated.Value(1))[0];

  const values = useMemo(() => computeAll(cells), [cells]);
  const editable = (r: string) => level.editable.includes(r);
  const fmtOf = (r: string) => level.fmt?.[r.replace(/\d+/g, '')];

  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: ND }),
      Animated.timing(pulse, { toValue: 0, duration: 700, useNativeDriver: ND }),
    ]));
    const b = Animated.loop(Animated.sequence([
      Animated.timing(blink, { toValue: 0, duration: 450, useNativeDriver: ND, delay: 300 }),
      Animated.timing(blink, { toValue: 1, duration: 50, useNativeDriver: ND }),
    ]));
    a.start(); b.start();
    return () => { a.stop(); b.stop(); if (toastT.current) clearTimeout(toastT.current); };
  }, [pulse, blink]);

  const say = (text: string, tone: 'ok' | 'bad' | 'info', ms = 3800) => {
    setToast({ text, tone });
    if (toastT.current) clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), ms);
  };
  const doShake = () => {
    shake.setValue(0);
    Animated.sequence([10, -10, 7, -7, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: ND }))).start();
  };

  // ---------- penilaian ----------
  const judge = (nc: Cells, changed: string[]) => {
    const vals = computeAll(nc);
    const tg = level.targets;
    for (const r of changed) {
      if (!(r in tg) || !nc[r]) continue;
      const v = vals[r];
      if (!same(v, tg[r])) {
        const h = hearts - 1;
        setHearts(h); setMistakes((m) => m + 1); fx.bad(); doShake();
        setPeek((p) => ({ n: (p?.n ?? 0) + 1, text: h <= 0 ? 'Nyawamu habis. Seperti saya dulu.' : TAUNTS[Math.floor(Math.random() * TAUNTS.length)] }));
        say(isErr(v) ? `${r}: ${explain(v)}` : `${r} = ${display(v, fmtOf(r))}. Belum sesuai, cek lagi rentang/rumusnya.`, 'bad', 5000);
        if (h <= 0) setTimeout(() => setDone('lose'), 650);
        return;
      }
    }
    const okNow = changed.filter((r) => r in tg && nc[r]);
    if (okNow.length) setGood((g) => new Set([...g, ...okNow]));
    const keys = Object.keys(tg);
    const allOk = keys.every((r) => nc[r] && same(vals[r], tg[r]));
    if (!allOk) {
      if (okNow.length) {
        fx.good();
        const fillTip = level.fill && okNow.includes(level.fill.from);
        say(fillTip ? 'Benar! Sekarang tekan "Isi ↓" untuk menyalin rumus ke bawah.' : 'Benar! Lanjutkan sel berikutnya.', 'ok');
      }
      return;
    }
    const raws = keys.map((r) => nc[r]);
    if (level.needFormula && raws.some((x) => !x.startsWith('='))) { fx.tap(); say('Angkanya benar, tapi pakai rumus ya. Bu Ratna selalu cek isi selnya.', 'info', 5000); return; }
    if (level.needFn) {
      const used = new Set(raws.flatMap(usedFunctions));
      const miss = level.needFn.filter((f) => !used.has(f));
      if (miss.length) { fx.tap(); say(`Hasilnya benar, tapi tugas ini harus pakai ${miss.join(' dan ')}.`, 'info', 5000); return; }
    }
    const st = Math.max(1, 3 - mistakes - hints);
    setStars(st); fx.win(); setToast(null);
    setTimeout(() => setDone('win'), 450);
  };

  // ---------- input ----------
  const canPoint = (b: string) => {
    if (!b.startsWith('=')) return false;
    const p = point.current;
    if (p && p.start + p.len === b.length) return true;
    return /[=(,;:+\-*/^&<>]$/.test(b);
  };
  const insertRef = (r: string) => {
    const p = point.current;
    let nb: string, start: number;
    if (p && p.start + p.len === buf.length) { start = p.start; nb = buf.slice(0, start) + r; }
    else { start = buf.length; nb = buf + r; }
    point.current = { start, len: r.length };
    setBuf(nb); fx.tap();
  };
  const commit = (): boolean => {
    if (!editing) return true;
    let raw = buf.trim();
    if (raw.startsWith('=')) {
      if (raw === '=') { say('Rumusnya masih kosong.', 'info'); return false; }
      const pr = parseFormula(raw);
      if (!pr.ok) { fx.bad(); doShake(); say(pr.msg + '.', 'bad', 5000); return false; }
      raw = pr.fixed;
    }
    setEditing(false); setBuf(''); point.current = null;
    const nc = { ...cells, [sel]: raw };
    setCells(nc);
    if (raw === '') { setGood((g) => { const n = new Set(g); n.delete(sel); return n; }); return true; }
    judge(nc, [sel]);
    return true;
  };
  const pressChip = (c: string) => {
    if (done) return;
    if (!editable(sel)) { fx.tap(); say('Sel ini terkunci. Ketuk sel kuning yang berkedip.', 'info'); return; }
    if (c === 'F4') { toggleAbs(); return; }
    point.current = null;
    let b = editing ? buf : '';
    if (!editing) setEditing(true);
    if (b === '' && /^[A-Z]+\($/.test(c)) b = '='; // fungsi tanpa "=" → tambahkan otomatis
    setBuf(b + c); fx.tap();
  };
  /** F4 ala Excel: B2 → $B$2 → B$2 → $B2 → B2 pada alamat/rentang terakhir. */
  const toggleAbs = () => {
    const m = editing ? /(\$?[A-Z]{1,3}\$?\d+)(?::(\$?[A-Z]{1,3}\$?\d+))?$/.exec(buf) : null;
    if (!m) { fx.tap(); say('Ketuk sel dulu, lalu tekan F4 untuk menguncinya jadi $B$2.', 'info'); return; }
    const cyc = (r: string) => {
      const q = /^(\$?)([A-Z]{1,3})(\$?)(\d+)$/.exec(r)!;
      const st = (q[1] ? 1 : 0) * 2 + (q[3] ? 1 : 0); // 0 B2, 3 $B$2, 1 B$2, 2 $B2
      const nx = st === 0 ? 3 : st === 3 ? 1 : st === 1 ? 2 : 0;
      return (nx & 2 ? '$' : '') + q[2] + (nx & 1 ? '$' : '') + q[4];
    };
    const rep = m[2] ? `${cyc(m[1])}:${cyc(m[2])}` : cyc(m[1]);
    const start = buf.length - m[0].length;
    setBuf(buf.slice(0, start) + rep);
    point.current = { start, len: rep.length };
    fx.tap();
  };
  const backspace = () => {
    if (done) return;
    fx.tap();
    if (editing) {
      const p = point.current;
      if (p && p.start + p.len === buf.length) { p.len -= 1; if (p.len <= 0) point.current = null; }
      setBuf(buf.slice(0, -1));
    } else if (editable(sel) && cells[sel]) {
      setCells({ ...cells, [sel]: '' });
      setGood((g) => { const n = new Set(g); n.delete(sel); return n; });
    }
  };
  const editBar = () => {
    if (done || editing || !editable(sel)) return;
    fx.tap(); setEditing(true); setBuf(cells[sel] ?? ''); point.current = null;
  };
  const tapCell = (r: string) => {
    if (done) return;
    if (editing && canPoint(buf)) { insertRef(r); return; }
    if (editing && !commit()) return;
    fx.tap(); setSel(r);
  };
  const rangeCells = (a: string, b: string) => {
    if (done) return;
    if (a === b) { tapCell(a); return; }
    const p = parseRef(a)!, q = parseRef(b)!;
    const tl = refName(Math.min(p.c, q.c), Math.min(p.r, q.r)), br = refName(Math.max(p.c, q.c), Math.max(p.r, q.r));
    if (editing && canPoint(buf)) { insertRef(`${tl}:${br}`); return; }
    tapCell(a);
  };
  const canFill = !!level.fill && !editing && sel === level.fill.from && (cells[sel] ?? '').startsWith('=');
  const doFill = () => {
    if (!level.fill || !canFill) return;
    const f = parseRef(level.fill.from)!, t = parseRef(level.fill.to)!;
    const raw = cells[sel];
    const nc = { ...cells };
    const changed: string[] = [sel];
    for (let r = f.r + 1; r <= t.r; r++) { const ref = refName(f.c, r); nc[ref] = shiftFormula(raw, r - f.r, 0); changed.push(ref); }
    setCells(nc); setSel(level.fill.to);
    judge(nc, changed);
  };
  const hint = () => {
    if (done) return;
    const k = Math.min(hints, 2);
    fx.tap(); say(`💡 ${level.hints[k]}`, 'info', 9000);
    if (hints < 3) setHints(hints + 1);
  };
  const retry = () => {
    setPeek(null);
    setCells({ ...level.data }); setSel(level.editable[0]); setEditing(false); setBuf(''); point.current = null;
    setHearts(3); setMistakes(0); setHints(0); setToast(null); setDone(null); setGood(new Set());
  };

  // ---------- geometri grid & sentuhan ----------
  const weights = level.colW ?? Array(level.cols).fill(1);
  const wSum = weights.reduce((a, b) => a + b, 0);
  const avail = Math.max(0, box.w - ROW_HEAD);
  const colWs = weights.map((w) => (avail * w) / wSum);
  const rowH = Math.max(28, Math.min(40, Math.floor((box.h - COL_HEAD) / level.rows)));
  const geo = useRef({ colWs, rowH, cols: level.cols, rows: level.rows });
  const H = useRef({ tapCell, rangeCells, setDrag });
  // Sinkronkan geometri & handler terbaru setiap render (sengaja tanpa daftar dependensi).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    geo.current = { colWs, rowH, cols: level.cols, rows: level.rows };
    H.current = { tapCell, rangeCells, setDrag };
  });

  const hit = (x: number, y: number): string | null => {
    const g = geo.current;
    if (x < ROW_HEAD || y < COL_HEAD) return null;
    let cx = x - ROW_HEAD, c = 0;
    while (c < g.cols && cx > g.colWs[c]) { cx -= g.colWs[c]; c++; }
    const r = Math.floor((y - COL_HEAD) / g.rowH);
    if (c >= g.cols || r >= g.rows) return null;
    return refName(c + 1, r + 1);
  };
  const start = useRef({ x: 0, y: 0 });
  // Handler hanya membaca ref saat jari menyentuh layar, bukan saat render.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { start.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }; },
    onPanResponderMove: (_e, g) => {
      if (Math.abs(g.dx) + Math.abs(g.dy) < 12) return;
      const a = hit(start.current.x, start.current.y), b = hit(start.current.x + g.dx, start.current.y + g.dy);
      if (a && b) H.current.setDrag({ a, b });
    },
    onPanResponderRelease: (_e, g) => {
      const a = hit(start.current.x, start.current.y);
      H.current.setDrag(null);
      if (!a) return;
      if (Math.abs(g.dx) + Math.abs(g.dy) < 12) { H.current.tapCell(a); return; }
      const b = hit(start.current.x + g.dx, start.current.y + g.dy) ?? a;
      H.current.rangeCells(a, b);
    },
    onPanResponderTerminate: () => H.current.setDrag(null),
  }));

  // ---------- tampilan ----------
  const barText = editing ? buf : cells[sel] ?? '';
  const refs = useMemo(() => refsIn(barText), [barText]);
  const refColor = useMemo(() => {
    const m: Record<string, string> = {};
    const uniq: string[] = [];
    refs.forEach((r) => { if (!uniq.includes(r.text)) uniq.push(r.text); const col = REF_COLORS[uniq.indexOf(r.text) % REF_COLORS.length]; r.cells.forEach((c) => { m[c] = m[c] ?? col; }); });
    return { cells: m, order: uniq };
  }, [refs]);
  const dragSet = useMemo(() => {
    if (!drag) return new Set<string>();
    const p = parseRef(drag.a)!, q = parseRef(drag.b)!;
    const s = new Set<string>();
    for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) s.add(refName(c, r));
    return s;
  }, [drag]);

  const barParts = useMemo(() => {
    const parts: { t: string; color?: string }[] = [];
    let i = 0;
    refs.forEach((r) => {
      if (r.start > i) parts.push({ t: barText.slice(i, r.start) });
      parts.push({ t: r.text, color: REF_COLORS[refColor.order.indexOf(r.text) % REF_COLORS.length] });
      i = r.start + r.text.length;
    });
    if (i < barText.length) parts.push({ t: barText.slice(i) });
    return parts;
  }, [refs, barText, refColor]);

  const onGrid = (e: LayoutChangeEvent) => { const { width, height } = e.nativeEvent.layout; if (width !== box.w || height !== box.h) setBox({ w: width, h: height }); };
  const gridH = COL_HEAD + rowH * level.rows;
  const chips = tab === 'f' ? level.chips : NUMPAD;

  return (
    <View style={[st.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 6) }]}>
      {/* header */}
      <View style={st.head}>
        <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kembali"><T style={st.back}>‹</T></Pressable>
        <View style={{ flex: 1 }}>
          <T style={st.lvl} numberOfLines={1}>Bab {level.bab} · Level {level.n}/10</T>
          <T style={st.title} numberOfLines={1}>{level.title}</T>
        </View>
        <Pressable onPress={() => { fx.tap(); setStory(true); }} hitSlop={8} style={st.icon} accessibilityRole="button" accessibilityLabel="Ulang cerita"><T style={st.iconT}>💬</T></Pressable>
        <Pressable onPress={hint} hitSlop={8} style={st.icon} accessibilityRole="button" accessibilityLabel="Petunjuk"><T style={st.iconT}>💡</T></Pressable>
        <T style={st.hearts}>{'♥'.repeat(Math.max(0, hearts))}<T style={{ color: C.line }}>{'♥'.repeat(3 - Math.max(0, hearts))}</T></T>
      </View>

      {/* misi */}
      <View style={[st.goal, level.by === 'zainul' && st.goalGhost]}>
        <View style={st.goalAva}><Avatar who={level.by} size={46} /></View>
        <View style={{ flex: 1 }}>
          <View style={st.skill}><T style={st.skillT} numberOfLines={1}>{level.skill}</T></View>
          <T style={st.goalT} numberOfLines={4}>{level.goal}</T>
        </View>
      </View>

      {/* bilah rumus */}
      <View style={st.bar}>
        <View style={st.name}><T style={st.nameT}>{sel}</T></View>
        <T style={st.fx}>fx</T>
        <Pressable style={st.barIn} onPress={editBar} accessibilityRole="button" accessibilityLabel="Bilah rumus">
          <T style={st.barT} numberOfLines={2}>
            {barParts.map((p, k) => <T key={k} style={[st.barT, p.color ? { color: p.color, fontWeight: '700' } : null]}>{p.t}</T>)}
            {editing && <Animated.Text style={[st.barT, { color: C.green, opacity: blink }]}>|</Animated.Text>}
          </T>
        </Pressable>
      </View>

      {/* grid */}
      <View style={st.gridWrap} onLayout={onGrid}>
        {box.w > 0 && (
          <Animated.View style={{ height: Math.min(gridH, box.h), transform: [{ translateX: shake }] }} {...pan.panHandlers}>
            <View pointerEvents="none" style={st.grid}>
              <View style={[st.row, { height: COL_HEAD }]}>
                <View style={[st.corner, { width: ROW_HEAD }]} />
                {colWs.map((w, c) => (
                  <View key={c} style={[st.colHead, { width: w }, sel.replace(/\d+/, '') === numToCol(c + 1) && st.headOn]}>
                    <T style={st.headT}>{numToCol(c + 1)}</T>
                  </View>
                ))}
              </View>
              {Array.from({ length: level.rows }, (_, r) => (
                <View key={r} style={[st.row, { height: rowH }]}>
                  <View style={[st.rowHead, { width: ROW_HEAD }, sel.replace(/[A-Z]+/, '') === String(r + 1) && st.headOn]}>
                    <T style={st.headT}>{r + 1}</T>
                  </View>
                  {colWs.map((w, c) => {
                    const ref = refName(c + 1, r + 1);
                    const isSel = ref === sel;
                    const ed = editable(ref);
                    const raw = cells[ref] ?? '';
                    const shown = isSel && editing ? buf : display(values[ref] ?? null, fmtOf(ref));
                    const v = values[ref];
                    const isNum = typeof v === 'number' && !(isSel && editing);
                    const rc = refColor.cells[ref];
                    const head = r === 0 && !ed;
                    return (
                      <View key={c} style={[st.cell, { width: w }, ed && st.cellEd, good.has(ref) && st.cellGood, head && st.cellHead, dragSet.has(ref) && st.cellDrag, rc ? { borderColor: rc, borderWidth: 1.5 } : null]}>
                        {ed && !raw && !(isSel && editing) && <Animated.View style={[StyleSheet.absoluteFill, st.pulse, { opacity: pulse }]} />}
                        <T numberOfLines={1} style={[st.cellT, isNum && { textAlign: 'right' }, head && { fontWeight: '700' }, isErr(v) && { color: C.bad, fontWeight: '700' }, isSel && editing && { fontFamily: MONO, fontSize: 11 }]}>
                          {shown}
                        </T>
                        {isSel && <View style={st.selBox} />}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </Animated.View>
        )}
        {toast && (
          <View style={[st.toast, toast.tone === 'bad' && st.toastBad, toast.tone === 'ok' && st.toastOk]} pointerEvents="none">
            <T style={st.toastT}>{toast.text}</T>
          </View>
        )}
      </View>

      {/* keyboard chip */}
      <View style={st.pad}>
        <View style={st.chips}>
          {chips.map((c) => (
            <Pressable key={c} onPress={() => pressChip(c)} style={({ pressed }) => [st.chip, tab === 'n' && st.chipN, pressed && st.chipDown]} accessibilityRole="button" accessibilityLabel={c}>
              <T style={[st.chipT, /^[A-Z]+\($/.test(c) && { color: '#7FD8A6' }]}>{c}</T>
            </Pressable>
          ))}
        </View>
        <View style={st.padRow}>
          <Pressable onPress={() => { fx.tap(); setTab(tab === 'f' ? 'n' : 'f'); }} style={[st.key, { flex: 1 }]} accessibilityRole="button">
            <T style={st.keyT}>{tab === 'f' ? '123' : 'Rumus'}</T>
          </Pressable>
          <Pressable onPress={backspace} style={[st.key, { flex: 1 }]} accessibilityRole="button" accessibilityLabel="Hapus">
            <T style={st.keyT}>⌫</T>
          </Pressable>
          {level.fill && (
            <Pressable onPress={() => { if (canFill) doFill(); else { fx.tap(); say(`Isi rumus di ${level.fill!.from} dulu, lalu pilih sel itu dan tekan Isi ↓.`, 'info'); } }} style={[st.key, { flex: 1.2 }, canFill && good.has(level.fill!.from) && st.keyHot]} accessibilityRole="button">
              <T style={st.keyT}>Isi ↓</T>
            </Pressable>
          )}
          <Pressable onPress={() => { if (editing) commit(); else editBar(); }} style={[st.key, st.ok, { flex: 1.4 }]} accessibilityRole="button" accessibilityLabel="Simpan">
            <T style={[st.keyT, { color: '#fff' }]}>{editing ? '✓' : '✎'}</T>
          </Pressable>
        </View>
      </View>

      {peek && !done && <GhostPeek key={peek.n} text={peek.text} onDone={hidePeek} />}
      {story && <View style={StyleSheet.absoluteFill}><Story lines={level.intro} title={`${level.bab}-${level.n} · ${level.title}`} onDone={() => setStory(false)} /></View>}
      {done && <EndCard win={done === 'win'} stars={stars} mistakes={mistakes} hints={hints} onNext={() => onWin(stars)} onRetry={retry} onBack={onBack} />}
    </View>
  );
}

/** Zainul menyembul dari kanan layar dan mengejek saat jawaban salah. */
function GhostPeek({ text, onDone }: { text: string; onDone: () => void }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 280, easing: Easing.out(Easing.back(1.6)), useNativeDriver: ND }),
      Animated.delay(2200),
      Animated.timing(v, { toValue: 0, duration: 260, useNativeDriver: ND }),
    ]);
    a.start(({ finished }) => { if (finished) onDone(); });
    return () => a.stop();
  }, [v, onDone]);
  return (
    <Animated.View pointerEvents="none" style={[st.peek, { opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [140, 0] }) }] }]}>
      <View style={st.peekBubble}><T style={st.peekT}>{text}</T></View>
      <Avatar who="zainul" size={78} talking />
    </Animated.View>
  );
}

const CONF = ['#F5B83D', '#21A366', '#3A8DE8', '#E5484D', '#7FE3D4', '#FF7AA8'];
/** Hujan konfeti saat menang. */
function Confetti() {
  const [bits] = useState(() => Array.from({ length: 34 }, (_, k) => ({
    x: Math.random(), w: 6 + Math.random() * 6, c: CONF[k % CONF.length], d: 1500 + Math.random() * 1400, r: (Math.random() - 0.5) * 900, v: new Animated.Value(0),
  })));
  useEffect(() => {
    const a = Animated.stagger(25, bits.map((b) => Animated.timing(b.v, { toValue: 1, duration: b.d, useNativeDriver: ND })));
    a.start();
    return () => a.stop();
  }, [bits]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bits.map((b, k) => (
        <Animated.View key={k} style={{
          position: 'absolute', top: -20, left: `${b.x * 100}%`, width: b.w, height: b.w * 0.5, backgroundColor: b.c, borderRadius: 2,
          opacity: b.v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
          transform: [{ translateY: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, 700] }) }, { rotate: b.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${b.r}deg`] }) }],
        }} />
      ))}
    </View>
  );
}

function EndCard({ win, stars, mistakes, hints, onNext, onRetry, onBack }: { win: boolean; stars: number; mistakes: number; hints: number; onNext: () => void; onRetry: () => void; onBack: () => void }) {
  const a = useState(() => [0, 1, 2].map(() => new Animated.Value(0)))[0];
  const fade = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: ND }).start();
    if (win) Animated.stagger(180, a.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: ND, bounciness: 14 }))).start();
  }, [a, fade, win]);
  return (
    <Animated.View style={[st.overlay, { opacity: fade }]}>
      {win && <Confetti />}
      <View style={[st.card, !win && st.cardLose]}>
        <View style={{ marginTop: -60, marginBottom: 4 }}><Avatar who={win ? 'suci' : 'zainul'} size={96} talking={!win} angry={!win} /></View>
        <T style={st.cardH}>{win ? 'Laporan beres!' : 'Nyawa habis...'}</T>
        {win ? (
          <View style={st.starRow}>
            {a.map((v, k) => (
              <Animated.Text key={k} style={[st.star, k >= stars && { color: C.line }, { transform: [{ scale: v }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }] }]}>★</Animated.Text>
            ))}
          </View>
        ) : (
          <T style={st.cardP}>Pak Zainul: &quot;Tiga kali salah. Saya tunggu di sini. Selamanya. Baca petunjuk 💡 lalu coba lagi.&quot;</T>
        )}
        {win && <T style={st.cardP}>Salah: {mistakes} · Petunjuk: {hints}</T>}
        <View style={{ gap: 8, alignSelf: 'stretch', marginTop: 8 }}>
          {win ? <Btn label="Lanjut cerita ›" onPress={onNext} /> : <Btn label="Coba lagi" onPress={onRetry} />}
          {win ? <Btn label="Ulangi level (kejar ★★★)" kind="ghost" onPress={onRetry} small /> : <Btn label="Keluar" kind="ghost" onPress={onBack} small />}
        </View>
      </View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 6, height: 48 },
  back: { fontSize: 30, color: C.text, paddingHorizontal: 6, marginTop: -4 },
  lvl: { color: C.dim, fontSize: 11 },
  title: { fontSize: 15, fontWeight: '800' },
  icon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center' },
  iconT: { fontSize: 16 },
  hearts: { color: C.bad, fontSize: 15, letterSpacing: 1, marginLeft: 2 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 10, padding: 7, paddingLeft: 4, backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.line },
  goalGhost: { backgroundColor: '#0A1D1B', borderColor: '#1F6B60' },
  goalAva: { width: 46, height: 46 },
  skill: { backgroundColor: C.green, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginBottom: 3 },
  skillT: { fontSize: 11, fontWeight: '800', color: '#fff' },
  goalT: { flex: 1, fontSize: 13, lineHeight: 18 },
  bar: { flexDirection: 'row', alignItems: 'center', margin: 10, marginBottom: 6, backgroundColor: C.sheet, borderRadius: 8, minHeight: 40, overflow: 'hidden' },
  name: { width: 46, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderColor: C.sheetLine, backgroundColor: C.sheetHead },
  nameT: { color: C.ink, fontWeight: '800', fontSize: 13 },
  fx: { color: '#888', fontStyle: 'italic', fontSize: 14, paddingHorizontal: 7 },
  barIn: { flex: 1, alignSelf: 'stretch', justifyContent: 'center', paddingVertical: 6, paddingRight: 8 },
  barT: { color: C.ink, fontSize: 14, fontFamily: MONO },
  gridWrap: { flex: 1, marginHorizontal: 10, marginBottom: 6 },
  grid: { backgroundColor: C.sheet, borderRadius: 6, overflow: 'hidden', userSelect: 'none' },
  row: { flexDirection: 'row' },
  corner: { backgroundColor: C.sheetHead, borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.sheetLine },
  colHead: { backgroundColor: C.sheetHead, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.sheetLine },
  rowHead: { backgroundColor: C.sheetHead, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.sheetLine },
  headOn: { backgroundColor: '#D3EBDD' },
  headT: { color: '#5D6863', fontSize: 11, fontWeight: '600' },
  cell: { justifyContent: 'center', paddingHorizontal: 4, borderRightWidth: 1, borderBottomWidth: 1, borderColor: C.sheetLine },
  cellEd: { backgroundColor: C.target },
  cellGood: { backgroundColor: '#DDF3E6' },
  cellHead: { backgroundColor: '#F7F9F8' },
  cellDrag: { backgroundColor: '#D6E4FB' },
  pulse: { backgroundColor: '#FFE38A' },
  cellT: { color: C.ink, fontSize: 12.5 },
  selBox: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderWidth: 2, borderColor: C.green },
  toast: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.panel2, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: C.line },
  toastBad: { backgroundColor: '#3A1517', borderColor: '#7A2A2E' },
  toastOk: { backgroundColor: '#123524', borderColor: C.greenHi },
  toastT: { fontSize: 13, lineHeight: 18 },
  pad: { backgroundColor: C.panel, borderTopLeftRadius: 14, borderTopRightRadius: 14, paddingHorizontal: 8, paddingTop: 8, gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  chip: { minWidth: 42, height: 40, paddingHorizontal: 10, borderRadius: 9, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  chipN: { minWidth: 38, height: 36, paddingHorizontal: 6 },
  chipDown: { backgroundColor: C.green, transform: [{ scale: 0.95 }] },
  chipT: { fontSize: 15, fontWeight: '700', fontFamily: MONO },
  padRow: { flexDirection: 'row', gap: 6, paddingBottom: 4 },
  key: { height: 44, borderRadius: 10, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  keyHot: { borderColor: C.gold, backgroundColor: '#3A3115' },
  ok: { backgroundColor: C.green, borderColor: C.green },
  keyT: { fontSize: 16, fontWeight: '800' },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, backgroundColor: C.panel, borderRadius: 18, padding: 20, paddingTop: 12, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  cardH: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  cardP: { color: C.dim, fontSize: 14, textAlign: 'center', marginTop: 6 },
  starRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  star: { fontSize: 44, color: C.gold },
  cardLose: { backgroundColor: '#0A1D1B', borderColor: '#1F6B60' },
  peek: { position: 'absolute', right: 0, top: 150, flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '88%' },
  peekBubble: { flexShrink: 1, backgroundColor: '#071B19', borderColor: '#2E8E80', borderWidth: 1, borderRadius: 12, padding: 10 },
  peekT: { color: '#BFFFF3', fontFamily: MONO, fontSize: 13, lineHeight: 18 },
});
