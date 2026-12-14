// Layar judul, peta bab & level, dan layar tamat.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, C, MONO, ND, T, useFx } from '../ui/kit';
import Avatar from '../ui/Avatar';
import { BABS, LEVELS, PLAYER } from '../data/levels';
import type { Save } from '../store';

const AUTHOR = 'Author : Zainul - Engineer PT. Elmecon Multikencana';
const LOGO = ['S', 'E', 'L', 'R', 'A', 'H', 'A', 'S', 'I', 'A'];

export const unlockedCount = (s: Save) => { let n = 1; for (const l of LEVELS) { if (s.stars[l.id]) n++; else break; } return Math.min(n, LEVELS.length); };

/** Hantu yang melayang mondar-mandir di belakang judul. */
function FloatingGhost() {
  const [x] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(x, { toValue: 1, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(x, { toValue: 0, duration: 5200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    a.start();
    return () => a.stop();
  }, [x]);
  return (
    <Animated.View pointerEvents="none" style={{ alignSelf: 'center', marginBottom: -6, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-70, 70] }) }, { rotate: x.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-8deg', '0deg', '8deg'] }) }] }}>
      <Avatar who="zainul" size={92} />
    </Animated.View>
  );
}

export function Home({ save, onPlay, onLevels, onToggle }: { save: Save; onPlay: () => void; onLevels: () => void; onToggle: (k: 'sound' | 'vibrate') => void }) {
  const insets = useSafeAreaInsets();
  const tiles = useState(() => LOGO.map(() => new Animated.Value(0)))[0];
  useEffect(() => { Animated.stagger(70, tiles.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: ND, bounciness: 10 }))).start(); }, [tiles]);
  const done = Object.keys(save.stars).length;
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  const allDone = done >= LEVELS.length;
  const cur = LEVELS[Math.min(unlockedCount(save), LEVELS.length) - 1];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.night }} contentContainerStyle={[st.root, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 12, flexGrow: 1 }]}>
      <FloatingGhost />
      <View style={st.logo}>
        {[LOGO.slice(0, 3), LOGO.slice(3)].map((row, ri) => (
          <View key={ri} style={st.logoRow}>
            {row.map((ch, k) => {
              const v = tiles[ri * 3 + k];
              return (
                <Animated.View key={k} style={[st.tile, ri === 0 && st.tileBig, { opacity: v, transform: [{ scale: v }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [k % 2 ? '25deg' : '-25deg', '0deg'] }) }] }]}>
                  <T style={[st.tileT, ri === 0 && { fontSize: 30, color: '#fff' }]}>{ch}</T>
                </Animated.View>
              );
            })}
          </View>
        ))}
        <T style={st.tag}>=IFERROR(HANTU, &quot;lembur&quot;)</T>
      </View>

      <View style={st.player}>
        <Avatar who="suci" size={52} />
        <View style={{ flex: 1 }}>
          <T style={st.pLabel}>Pemain</T>
          <T style={st.pName}>{PLAYER}</T>
          <T style={st.pSub} numberOfLines={1}>{done === 0 ? 'Admin baru · hari pertama' : allDone ? 'Kepala Data · 100 laporan beres' : `Sedang di Bab ${cur.bab}: ${BABS[cur.bab - 1].title}`}</T>
        </View>
        <View style={st.pStat}><T style={st.pStatN}>{done}</T><T style={st.pStatL}>/100</T></View>
      </View>

      <T style={st.sub}>Lembur tengah malam di gudang angker. Bos-mu sudah meninggal... tapi masih minta laporan. Selesaikan 100 laporan Excel supaya arwah Pak Zainul bisa tenang.</T>

      <View style={{ gap: 10, marginTop: 'auto', paddingTop: 16 }}>
        <Btn label={!save.prolog ? 'Mulai main ▶' : allDone ? 'Main lagi ▶' : `Lanjutkan ${cur.bab}-${cur.n} ▶`} onPress={onPlay} />
        <Btn label={`Peta bab & level  ·  ★ ${total}/${LEVELS.length * 3}`} kind="ghost" onPress={onLevels} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn label={`Suara: ${save.sound ? 'nyala' : 'mati'}`} kind="ghost" small onPress={() => onToggle('sound')} style={{ flex: 1 }} />
          <Btn label={`Getar: ${save.vibrate ? 'nyala' : 'mati'}`} kind="ghost" small onPress={() => onToggle('vibrate')} style={{ flex: 1 }} />
        </View>
      </View>
      <T style={st.author}>{AUTHOR}</T>
      <T style={st.ver}>v1.0 · 10 bab · 100 level · progres tersimpan di browser ini</T>
    </ScrollView>
  );
}

export function Levels({ save, onPick, onBack }: { save: Save; onPick: (i: number) => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const fx = useFx();
  const open = unlockedCount(save);
  const curBab = LEVELS[open - 1].bab;
  const [openBab, setOpenBab] = useState(curBab);
  return (
    <View style={[st.lroot, { paddingTop: insets.top }]}>
      <View style={st.lhead}>
        <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kembali"><T style={st.back}>‹</T></Pressable>
        <T style={st.lh}>Peta Gedung Sentosa</T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, gap: 10, paddingBottom: insets.bottom + 20 }}>
        {BABS.map((b, bi) => {
          const bab = bi + 1;
          const lv = LEVELS.map((l, i) => ({ l, i })).filter((x) => x.l.bab === bab);
          const first = lv[0].i;
          const locked = first >= open;
          const stars = lv.reduce((a, x) => a + (save.stars[x.l.id] ?? 0), 0);
          const cleared = lv.every((x) => save.stars[x.l.id]);
          const isOpen = openBab === bab && !locked;
          return (
            <View key={bab} style={[st.bab, locked && { opacity: 0.45 }, bab === curBab && st.babCur]}>
              <Pressable disabled={locked} onPress={() => { fx.tap(); setOpenBab(isOpen ? 0 : bab); }} style={st.babHead} accessibilityRole="button" accessibilityLabel={`Bab ${bab} ${b.title}`}>
                <View style={[st.babNum, cleared && { backgroundColor: C.green }]}><T style={st.babNumT}>{locked ? '🔒' : bab}</T></View>
                <View style={{ flex: 1 }}>
                  <T style={st.babT} numberOfLines={1}>{b.title}</T>
                  <T style={st.babS} numberOfLines={1}>{b.blurb}</T>
                </View>
                <T style={st.babStar}>★ {stars}/30</T>
              </Pressable>
              {isOpen && (
                <View style={st.grid}>
                  {lv.map(({ l, i }) => {
                    const lk = i >= open;
                    const s = save.stars[l.id] ?? 0;
                    const next = i === open - 1;
                    return (
                      <Pressable key={l.id} disabled={lk} onPress={() => { fx.tap(); onPick(i); }} style={({ pressed }) => [st.lt, s > 0 && st.ltDone, next && st.ltNext, lk && { opacity: 0.4 }, pressed && { transform: [{ scale: 0.94 }] }]} accessibilityRole="button" accessibilityLabel={`Level ${l.bab}-${l.n} ${l.title}`}>
                        <T style={st.ltN}>{lk ? '🔒' : l.n}</T>
                        <T style={st.ltSk} numberOfLines={1}>{l.skill}</T>
                        <T style={st.ltS}>{'★'.repeat(s)}<T style={{ color: C.line }}>{'★'.repeat(3 - s)}</T></T>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function TheEnd({ save, onHome }: { save: Save; onHome: () => void }) {
  const insets = useSafeAreaInsets();
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  return (
    <View style={[st.lroot, { paddingTop: insets.top + 30, paddingBottom: insets.bottom + 20, paddingHorizontal: 22, justifyContent: 'center', alignItems: 'center' }]}>
      <Avatar who="suci" size={130} talking />
      <T style={[st.tag, { fontSize: 14, textAlign: 'center' }]}>=IF(laporan=100, &quot;TAMAT&quot;, &quot;lembur&quot;)</T>
      <T style={st.endH}>TAMAT</T>
      <T style={[st.sub, { marginTop: 8 }]}>{PLAYER} resmi jadi Kepala Data PT Sentosa Abadi. Pak Zainul akhirnya cuti tahunan... abadi.</T>
      <T style={st.endStar}>★ {total}/{LEVELS.length * 3}</T>
      <Btn label="Kembali ke menu" onPress={onHome} style={{ marginTop: 24, alignSelf: 'stretch' }} />
      <T style={st.author}>{AUTHOR}</T>
    </View>
  );
}

const st = StyleSheet.create({
  root: { paddingHorizontal: 20 },
  logo: { alignItems: 'center', gap: 6 },
  logoRow: { flexDirection: 'row', gap: 5 },
  tile: { width: 32, height: 36, backgroundColor: C.sheet, borderRadius: 4, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.sheetLine },
  tileBig: { width: 56, height: 60, backgroundColor: '#14322A', borderColor: C.ghost },
  tileT: { color: C.ink, fontSize: 17, fontWeight: '900' },
  tag: { color: C.ghost, fontFamily: MONO, fontSize: 12, marginTop: 10 },
  player: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, backgroundColor: C.panel, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: C.line },
  pLabel: { color: C.dim, fontSize: 11 },
  pName: { fontSize: 17, fontWeight: '900' },
  pSub: { color: C.greenHi, fontSize: 12, marginTop: 1 },
  pStat: { flexDirection: 'row', alignItems: 'baseline', paddingRight: 4 },
  pStatN: { fontSize: 22, fontWeight: '900', color: C.gold },
  pStatL: { fontSize: 12, color: C.dim },
  sub: { color: C.dim, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 14 },
  author: { color: C.dim, fontSize: 11, textAlign: 'center', marginTop: 14 },
  ver: { color: C.line, fontSize: 10, textAlign: 'center', marginTop: 2 },
  lroot: { flex: 1, backgroundColor: C.bg },
  lhead: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 52, paddingHorizontal: 12 },
  back: { fontSize: 30, color: C.text, paddingHorizontal: 6, marginTop: -4 },
  lh: { fontSize: 17, fontWeight: '800' },
  bab: { backgroundColor: C.panel, borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  babCur: { borderColor: C.ghost },
  babHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  babNum: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  babNumT: { fontSize: 15, fontWeight: '900' },
  babT: { fontSize: 15, fontWeight: '800' },
  babS: { color: C.dim, fontSize: 11, marginTop: 1 },
  babStar: { color: C.gold, fontSize: 12, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 10, paddingBottom: 12, justifyContent: 'flex-start' },
  lt: { width: '18%', aspectRatio: 0.82, backgroundColor: C.panel2, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, paddingHorizontal: 2 },
  ltDone: { backgroundColor: '#123524', borderColor: C.green },
  ltNext: { borderColor: C.gold, borderWidth: 2 },
  ltN: { fontSize: 17, fontWeight: '900' },
  ltSk: { color: C.dim, fontSize: 8.5, marginTop: 1 },
  ltS: { color: C.gold, fontSize: 10, marginTop: 1 },
  endH: { fontSize: 40, fontWeight: '900', textAlign: 'center', marginTop: 6, color: C.ghost },
  endStar: { color: C.gold, fontSize: 22, fontWeight: '900', marginTop: 12 },
});
