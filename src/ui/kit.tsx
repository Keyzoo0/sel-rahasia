// Warna, teks, tombol, dan umpan balik (suara + getar) yang dipakai semua layar.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, TextProps, ViewStyle, StyleProp } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';

export const C = {
  bg: '#0E1712',
  panel: '#17241C',
  panel2: '#1F3127',
  line: '#2C4436',
  green: '#107C41',
  greenHi: '#21A366',
  text: '#E9F2EC',
  dim: '#93A99B',
  sheet: '#FFFFFF',
  sheetHead: '#F1F3F2',
  sheetLine: '#D5DAD7',
  ink: '#1F2622',
  target: '#FFF6D5',
  bad: '#E5484D',
  gold: '#F5B83D',
  ghost: '#7FE3D4',
  blood: '#B3121F',
  night: '#06090B',
};
/** Native driver hanya untuk Android/iOS; di web memakai JS (tanpa peringatan). */
export const ND = Platform.OS !== 'web';
export const MONO = Platform.select({ android: 'monospace', ios: 'Courier', default: 'Courier New, monospace' });

/** Teks dengan batas skala font, supaya setelan "font besar" Samsung tidak merusak tata letak. */
export function T({ style, ...p }: TextProps) {
  return <Text maxFontSizeMultiplier={1.15} style={[{ color: C.text }, style]} {...p} />;
}

type BtnProps = { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean };
export function Btn({ label, onPress, kind = 'primary', style, disabled, small }: BtnProps) {
  const { tap } = useFx();
  const scale = useState(() => new Animated.Value(1))[0];
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: ND, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      onPress={() => { tap(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={style}
    >
      <Animated.View style={[s.btn, small && s.btnSm, kind === 'ghost' && s.ghost, kind === 'danger' && { backgroundColor: C.bad }, disabled && { opacity: 0.4 }, { transform: [{ scale }] }]}>
        <T style={[s.btnT, small && { fontSize: 14 }, kind === 'ghost' && { color: C.text }]}>{label}</T>
      </Animated.View>
    </Pressable>
  );
}

// ---------- suara & getar ----------
type Sfx = 'tap' | 'ok' | 'err' | 'win' | 'type' | 'ghost' | 'scare';
type Fx = { play: (n: Sfx) => void; tap: () => void; good: () => void; bad: () => void; win: () => void; tick: () => void; scare: () => void; ghost: () => void };
const noop = () => {};
const FxCtx = createContext<Fx>({ play: noop, tap: noop, good: noop, bad: noop, win: noop, tick: noop, scare: noop, ghost: noop });
export const useFx = () => useContext(FxCtx);

const isWeb = Platform.OS === 'web';
/** Getar di browser HP (Android Chrome) lewat navigator.vibrate. */
const webBuzz = (ms: number | number[]) => { try { (globalThis as { navigator?: { vibrate?: (p: number | number[]) => boolean } }).navigator?.vibrate?.(ms); } catch { /* tidak didukung */ } };
const safe = (p: Promise<unknown> | undefined) => { p?.catch(() => {}); };

export function FxProvider({ sound, vibrate, children }: { sound: boolean; vibrate: boolean; children: React.ReactNode }) {
  const players = {
    tap: useAudioPlayer(require('../../assets/sfx/tap.wav')),
    ok: useAudioPlayer(require('../../assets/sfx/ok.wav')),
    err: useAudioPlayer(require('../../assets/sfx/err.wav')),
    win: useAudioPlayer(require('../../assets/sfx/win.wav')),
    type: useAudioPlayer(require('../../assets/sfx/type.wav')),
    ghost: useAudioPlayer(require('../../assets/sfx/ghost.wav')),
    scare: useAudioPlayer(require('../../assets/sfx/scare.wav')),
  };
  const ref = useRef(players);
  const opts = useRef({ sound, vibrate });
  useEffect(() => { ref.current = players; opts.current = { sound, vibrate }; });

  const play = useCallback((n: Sfx) => {
    if (!opts.current.sound) return;
    try { const p = ref.current[n]; safe(p.seekTo(0) as unknown as Promise<void>); p.play(); } catch { /* audio belum siap: abaikan */ }
  }, []);
  const buzz = useCallback((f: () => Promise<void>, web: number | number[] = 12) => {
    if (!opts.current.vibrate) return;
    if (isWeb) webBuzz(web); else safe(f());
  }, []);

  const value = useMemo<Fx>(() => ({
    play,
    tap: () => { play('tap'); buzz(() => Haptics.selectionAsync(), 8); },
    tick: () => play('type'),
    good: () => { play('ok'); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), [15, 40, 15]); },
    bad: () => { play('err'); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error), [60, 50, 60]); },
    win: () => { play('win'); buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), [30, 60, 30, 60, 120]); },
    scare: () => { play('scare'); buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), [180, 60, 260]); },
    ghost: () => play('ghost'),
  }), [play, buzz]);
  return <FxCtx.Provider value={value}>{children}</FxCtx.Provider>;
}

const s = StyleSheet.create({
  btn: { backgroundColor: C.green, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center' },
  btnSm: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 10 },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  btnT: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
