// Adegan dialog horor-komedi: avatar beranimasi, teks mengetik sendiri, pilihan jawaban,
// efek kejut (layar bergetar + kilat merah) dan lampu berkedip.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, MONO, ND, T, useFx } from '../ui/kit';
import Avatar from '../ui/Avatar';
import { CAST } from '../data/levels';
import type { Line, Who } from '../data/levels';

type Say = { who: Who; text: string; fx?: 'scare' | 'flicker' };
type Flat = Say | { choice: [string, string]; replies: [Line, Line] };
const flat = (l: Line): Flat => ('options' in l ? { choice: l.options, replies: l.replies } : l);

/** Debu yang melayang pelan di latar. */
function Dust({ w, h }: { w: number; h: number }) {
  const [motes] = useState(() => Array.from({ length: 9 }, (_, k) => ({ x: (k * 37 + 11) % 100, d: 6000 + (k % 4) * 1700, v: new Animated.Value(0) })));
  useEffect(() => {
    const anims = motes.map((m) => Animated.loop(Animated.timing(m.v, { toValue: 1, duration: m.d, easing: Easing.linear, useNativeDriver: ND })));
    const timers = anims.map((a, k) => setTimeout(() => a.start(), k * 400));
    return () => { timers.forEach(clearTimeout); anims.forEach((a) => a.stop()); };
  }, [motes]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {motes.map((m, k) => (
        <Animated.View key={k} style={{
          position: 'absolute', left: (m.x / 100) * w, top: 0, width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(200,255,240,0.35)',
          opacity: m.v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: m.v.interpolate({ inputRange: [0, 1], outputRange: [h * 0.9, h * 0.15] }) }, { translateX: m.v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 12, -6] }) }],
        }} />
      ))}
    </View>
  );
}

export default function Story({ lines, onDone, title }: { lines: Line[]; onDone: () => void; title?: string }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const fx = useFx();
  const [queue, setQueue] = useState<Flat[]>(() => lines.map(flat));
  const [i, setI] = useState(0);
  const [pop] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const [flash] = useState(() => new Animated.Value(0));
  const [dark] = useState(() => new Animated.Value(0));
  const cur = queue[i];
  const say = cur && 'text' in cur ? cur : null;
  const full = say ? say.text : '';
  const lineKey = `${i}|${queue.length}|${full}`;
  const [typed, setTyped] = useState({ k: '', n: 0 });
  const shown = typed.k === lineKey ? typed.n : 0;
  const typing = shown < full.length;
  const setShown = (n: number) => setTyped({ k: lineKey, n });
  const speaker: Who | null = say ? say.who : cur ? 'suci' : null;
  const prev = i > 0 ? queue[i - 1] : null;
  const prevWho: Who | null = prev && 'who' in prev ? prev.who : null;

  // animasi masuk + efek tiap baris
  useEffect(() => {
    if (speaker !== prevWho) { pop.setValue(0); Animated.spring(pop, { toValue: 1, useNativeDriver: ND, speed: 14, bounciness: 9 }).start(); }
    else pop.setValue(1);
    if (say?.fx === 'scare') {
      fx.scare();
      shake.setValue(0);
      Animated.sequence([14, -14, 11, -11, 7, -7, 3, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: ND }))).start();
      flash.setValue(0.75);
      Animated.timing(flash, { toValue: 0, duration: 700, useNativeDriver: ND }).start();
    } else if (say?.who === 'zainul' && prevWho !== 'zainul') fx.ghost();
    if (say?.fx === 'flicker') {
      dark.setValue(0);
      Animated.sequence([0.9, 0.1, 0.85, 0.2, 0.95, 0].map((v, k) => Animated.timing(dark, { toValue: v, duration: k % 2 ? 90 : 60, useNativeDriver: ND }))).start();
    }
  // efek hanya dipicu saat baris berganti
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineKey]);

  useEffect(() => {
    if (!typing) return;
    const slow = say?.who === 'zainul';
    const t = setTimeout(() => { setTyped({ k: lineKey, n: Math.min(full.length, shown + 2) }); if (shown % 6 === 0) fx.tick(); }, slow ? 34 : 22);
    return () => clearTimeout(t);
  }, [shown, typing, full, fx, lineKey, say]);

  const next = () => {
    if (!cur || 'choice' in cur) return; // pilihan harus dipilih, bukan dilewati
    if (typing) { setShown(full.length); return; }
    if (i + 1 >= queue.length) onDone(); else setI(i + 1);
  };
  const choose = (k: 0 | 1) => {
    if (!cur || !('choice' in cur)) return;
    fx.tap();
    const mine: Flat = { who: 'suci', text: cur.choice[k] };
    setQueue((q) => [...q.slice(0, i), mine, flat(cur.replies[k]), ...q.slice(i + 1)]);
  };

  const narr = say?.who === 'narasi';
  const ghost = say?.who === 'zainul';
  const person = speaker && speaker !== 'narasi' ? CAST[speaker] : null;
  const onRight = speaker === 'suci';
  // lawan bicara ikut tampil kecil di sisi seberang (Suci gemetar kalau dimarahi Zainul)
  const listener: Who | null = (() => {
    if (!speaker || speaker === 'narasi') return null;
    if (speaker !== 'suci') return 'suci';
    for (let k = i - 1; k >= 0; k--) { const q = queue[k]; if ('who' in q && q.who !== 'suci' && q.who !== 'narasi') return q.who; }
    return null;
  })();
  const scaredSuci = listener === 'suci' && ghost;
  const avaSize = Math.round(Math.min(190, Math.max(120, width * 0.42), height * 0.26));
  const dots = useMemo(() => queue.map((_, k) => k), [queue]);

  return (
    <Pressable style={[st.root, ghost && { backgroundColor: '#031412' }]} onPress={next}>
      <Dust w={width} h={height} />
      {ghost && <View pointerEvents="none" style={st.vignette} />}
      <Animated.View style={{ flex: 1, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14, paddingHorizontal: 16, transform: [{ translateX: shake }] }}>
        <View style={st.top}>
          <T style={st.title} numberOfLines={1}>{title ?? ''}</T>
          <Pressable hitSlop={12} onPress={onDone} accessibilityRole="button" style={st.skipBtn}><T style={st.skip}>Lewati ›</T></Pressable>
        </View>

        {narr ? (
          <View style={st.narrBox}>
            <T style={[st.narr, say?.fx === 'flicker' && { color: '#FFE9C9' }]}>{full.slice(0, shown)}</T>
          </View>
        ) : (
          <>
            <View style={[st.stage, { flexDirection: onRight ? 'row-reverse' : 'row' }]}>
              {speaker && speaker !== 'narasi' && (
                <Animated.View style={{ alignItems: 'center', opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) }, { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }}>
                  <Avatar who={speaker} size={avaSize} talking={typing} angry={say?.fx === 'scare'} />
                  <View style={[st.spot, { width: avaSize, height: Math.round(avaSize * 0.16), borderRadius: avaSize }, ghost && { backgroundColor: 'rgba(127,227,212,0.14)' }]} />
                  <T style={st.role}>{person?.role}</T>
                </Animated.View>
              )}
              {listener && (
                <View style={[st.listener, { opacity: scaredSuci ? 0.95 : 0.5 }]}>
                  {scaredSuci && <T style={st.yelp}>{say?.fx === 'scare' ? '!!!' : '...'}</T>}
                  <Avatar who={listener} size={Math.round(avaSize * 0.6)} scared={scaredSuci} />
                  <T style={st.role}>{CAST[listener].name}</T>
                </View>
              )}
            </View>

            {cur && 'choice' in cur ? (
              <View style={{ gap: 10 }}>
                <T style={st.ask}>Suci menjawab:</T>
                {cur.choice.map((c, k) => (
                  <Pressable key={k} onPress={() => choose(k as 0 | 1)} style={({ pressed }) => [st.opt, pressed && { backgroundColor: C.panel2, transform: [{ scale: 0.98 }] }]} accessibilityRole="button">
                    <T style={st.optT}>{c}</T>
                  </Pressable>
                ))}
              </View>
            ) : person ? (
              <View style={[st.box, ghost && st.boxGhost]}>
                <View style={[st.tag, { backgroundColor: person.color }, onRight && { left: undefined, right: 12 }]}><T style={st.tagT}>{person.name}</T></View>
                <T style={[st.say, ghost && st.sayGhost, say?.fx === 'scare' && st.sayScare]}>{full.slice(0, shown)}</T>
              </View>
            ) : null}
          </>
        )}

        <View style={st.bottom}>
          <View style={st.dots}>{dots.map((k) => <View key={k} style={[st.dot, k === i && st.dotOn]} />)}</View>
          {!(cur && 'choice' in cur) && <T style={st.hint}>{typing ? 'Ketuk untuk mempercepat' : 'Ketuk untuk lanjut ›'}</T>}
        </View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.blood, opacity: flash }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: dark }]} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.night, overflow: 'hidden' },
  vignette: { position: 'absolute', top: -40, left: -40, right: -40, bottom: -40, borderWidth: 70, borderColor: 'rgba(0,0,0,0.5)', borderRadius: 80 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 },
  title: { color: C.dim, fontSize: 13, flex: 1 },
  skip: { color: C.dim, fontSize: 14, fontWeight: '600' },
  skipBtn: { paddingVertical: 10, paddingHorizontal: 12, marginRight: -12 },
  narrBox: { flex: 1, justifyContent: 'center', paddingHorizontal: 6 },
  narr: { color: '#F2EEE3', fontSize: 19, lineHeight: 29, textAlign: 'center', fontFamily: MONO },
  stage: { flex: 1, alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 2, paddingBottom: 4 },
  listener: { alignItems: 'center', marginBottom: 22 },
  yelp: { color: '#FF5A5A', fontSize: 18, fontWeight: '900', marginBottom: -4 },
  spot: { backgroundColor: 'rgba(255,255,255,0.06)', marginTop: 2 },
  role: { color: C.dim, fontSize: 11, marginTop: 4 },
  box: { backgroundColor: C.panel, borderRadius: 16, padding: 14, paddingTop: 22, borderWidth: 1, borderColor: C.line, minHeight: 112, marginTop: 14 },
  boxGhost: { backgroundColor: '#071B19', borderColor: '#1F6B60' },
  tag: { position: 'absolute', top: -13, left: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagT: { color: '#0B0F0D', fontSize: 13, fontWeight: '900' },
  say: { fontSize: 16, lineHeight: 23 },
  sayGhost: { fontFamily: MONO, color: '#BFFFF3', fontSize: 15, lineHeight: 22 },
  sayScare: { fontSize: 19, color: '#FF5A5A', fontWeight: '900' },
  ask: { color: C.dim, fontSize: 13, marginTop: 10 },
  opt: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.greenHi, borderRadius: 12, padding: 14 },
  optT: { fontSize: 16, fontWeight: '600' },
  bottom: { alignItems: 'center', gap: 8, marginTop: 14 },
  dots: { flexDirection: 'row', gap: 5, flexWrap: 'wrap', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.line },
  dotOn: { backgroundColor: C.greenHi, width: 16 },
  hint: { color: C.dim, fontSize: 12 },
});
