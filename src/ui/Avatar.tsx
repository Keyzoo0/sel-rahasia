// Avatar tokoh digambar dari View saja (tanpa gambar = ringan & tajam di semua layar).
// Animasi: berkedip, bernapas, mulut bergerak saat bicara, Zainul melayang & berkedip-kedip.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import type { Who } from '../data/kit';
import { ND } from './kit';

type Props = { who: Who; size?: number; talking?: boolean; angry?: boolean; scared?: boolean };

const SKIN: Record<Who, string> = { suci: '#F2C9A5', ratna: '#E6B48A', dimas: '#D9A57B', jaya: '#C08457', zainul: '#DFFFF8', narasi: '#000' };
const SHIRT: Record<Who, string> = { suci: '#1E9E5E', ratna: '#D46A2A', dimas: '#2B6CC4', jaya: '#26355A', zainul: 'rgba(30,52,52,0.85)', narasi: '#000' };

function useLoop(make: (v: Animated.Value) => Animated.CompositeAnimation, init = 0, on = true) {
  const [v] = useState(() => new Animated.Value(init));
  useEffect(() => {
    if (!on) { v.setValue(init); return; }
    const a = Animated.loop(make(v));
    a.start();
    return () => a.stop();
  // make sengaja tidak dimasukkan: animasi cukup dibuat sekali per status "on"
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, on]);
  return v;
}

export default function Avatar({ who, size = 96, talking = false, angry = false, scared = false }: Props) {
  const u = size / 100;
  const ghost = who === 'zainul';
  const blink = useLoop((v) => Animated.sequence([
    Animated.delay(1800 + Math.random() * 2200),
    Animated.timing(v, { toValue: 0.1, duration: 70, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 1, duration: 90, useNativeDriver: ND }),
  ]), 1);
  const breathe = useLoop((v) => Animated.sequence([
    Animated.timing(v, { toValue: 1, duration: ghost ? 1300 : 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    Animated.timing(v, { toValue: 0, duration: ghost ? 1300 : 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
  ]));
  const mouth = useLoop((v) => Animated.sequence([
    Animated.timing(v, { toValue: 2.6, duration: 90, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 0.8, duration: 110, useNativeDriver: ND }),
  ]), 1, talking);
  const flick = useLoop((v) => Animated.sequence([
    Animated.delay(900 + Math.random() * 1500),
    Animated.timing(v, { toValue: 0.45, duration: 50, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 1, duration: 60, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 0.7, duration: 40, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 1, duration: 80, useNativeDriver: ND }),
  ]), 1, ghost);
  const sweat = useLoop((v) => Animated.sequence([
    Animated.timing(v, { toValue: 1, duration: 1100, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 0, duration: 10, useNativeDriver: ND }),
    Animated.delay(900),
  ]), 0, who === 'dimas' || scared);
  const tremble = useLoop((v) => Animated.sequence([
    Animated.timing(v, { toValue: 1, duration: 45, useNativeDriver: ND }),
    Animated.timing(v, { toValue: -1, duration: 45, useNativeDriver: ND }),
  ]), 0, scared);

  if (who === 'narasi') return null;

  const bob = breathe.interpolate({ inputRange: [0, 1], outputRange: ghost ? [-5 * u, 5 * u] : [0, -1.6 * u] });
  const at = (l: number, t: number, w: number, h: number, extra?: ViewStyle): ViewStyle => ({ position: 'absolute', left: l * u, top: t * u, width: w * u, height: h * u, ...extra });
  const r = (n: number) => n * u;
  const eyeColor = ghost ? '#0B1A18' : '#231815';

  return (
    <Animated.View style={{ width: size, height: size, opacity: ghost ? flick : 1, transform: [{ translateY: bob }, { translateX: tremble.interpolate({ inputRange: [-1, 1], outputRange: [-1.8 * u, 1.8 * u] }) }, { scale: angry ? 1.08 : 1 }] }}>
      {ghost && <View style={at(4, 6, 92, 92, { borderRadius: r(46), backgroundColor: 'rgba(127,227,212,0.13)' })} />}

      {/* rambut belakang */}
      {who === 'suci' && <View style={at(16, 12, 68, 74, { borderRadius: r(32), backgroundColor: '#2A1A14' })} />}
      {who === 'ratna' && <View style={at(40, 2, 20, 20, { borderRadius: r(10), backgroundColor: '#3B2A20' })} />}

      {/* badan */}
      {ghost ? (
        <>
          <View style={at(22, 62, 56, 34, { backgroundColor: 'rgba(170,255,240,0.28)', borderTopLeftRadius: r(20), borderTopRightRadius: r(20) })} />
          {[0, 1, 2, 3].map((k) => <View key={k} style={at(22 + k * 14, 88, 14, 14, { borderRadius: r(7), backgroundColor: 'rgba(170,255,240,0.28)' })} />)}
          <View style={at(30, 64, 40, 24, { backgroundColor: SHIRT.zainul, borderTopLeftRadius: r(14), borderTopRightRadius: r(14) })} />
          <View style={at(46, 64, 8, 20, { backgroundColor: '#C0172A', borderBottomLeftRadius: r(4), borderBottomRightRadius: r(4) })} />
        </>
      ) : (
        <>
          <View style={at(44, 62, 12, 10, { backgroundColor: SKIN[who] })} />
          <View style={at(14, 70, 72, 34, { backgroundColor: SHIRT[who], borderTopLeftRadius: r(26), borderTopRightRadius: r(26) })} />
          {who === 'suci' && <View style={at(40, 70, 20, 8, { backgroundColor: '#F3F3EE', borderBottomLeftRadius: r(10), borderBottomRightRadius: r(10) })} />}
          {who === 'jaya' && <View style={at(60, 78, 9, 9, { backgroundColor: '#E8C547', borderRadius: r(2) })} />}
          {who === 'dimas' && <View style={at(30, 70, 40, 7, { backgroundColor: '#1F57A6', borderBottomLeftRadius: r(12), borderBottomRightRadius: r(12) })} />}
        </>
      )}

      {/* kepala */}
      <View style={at(22, 14, 56, 54, { borderRadius: r(27), backgroundColor: SKIN[who] })} />

      {/* rambut depan / topi */}
      {who === 'suci' && <View style={at(21, 12, 58, 22, { backgroundColor: '#2A1A14', borderTopLeftRadius: r(29), borderTopRightRadius: r(29), borderBottomLeftRadius: r(16), borderBottomRightRadius: r(4) })} />}
      {who === 'suci' && <View style={at(66, 20, 7, 7, { borderRadius: r(4), backgroundColor: '#FF7AA8' })} />}
      {who === 'ratna' && <View style={at(22, 13, 56, 17, { backgroundColor: '#3B2A20', borderTopLeftRadius: r(28), borderTopRightRadius: r(28) })} />}
      {who === 'dimas' && [0, 1, 2, 3, 4].map((k) => <View key={k} style={at(24 + k * 10, 9 + (k % 2) * 3, 12, 12, { backgroundColor: '#1D1410', transform: [{ rotate: '45deg' }] })} />)}
      {who === 'dimas' && <View style={at(22, 15, 56, 12, { backgroundColor: '#1D1410', borderTopLeftRadius: r(28), borderTopRightRadius: r(28) })} />}
      {who === 'jaya' && <>
        <View style={at(21, 10, 58, 18, { backgroundColor: '#1E2A4A', borderTopLeftRadius: r(22), borderTopRightRadius: r(22) })} />
        <View style={at(18, 25, 50, 6, { backgroundColor: '#141C33', borderRadius: r(3) })} />
        <View style={at(46, 13, 8, 8, { backgroundColor: '#E8C547', borderRadius: r(4) })} />
      </>}
      {ghost && <View style={at(22, 12, 56, 15, { backgroundColor: '#1F2A2E', borderTopLeftRadius: r(28), borderTopRightRadius: r(28), borderBottomRightRadius: r(20) })} />}

      {/* mata */}
      {ghost ? (
        <>
          <View style={at(32, 32, 13, 15, { borderRadius: r(7), backgroundColor: eyeColor })} />
          <View style={at(55, 32, 13, 15, { borderRadius: r(7), backgroundColor: eyeColor })} />
          <Animated.View style={[at(36, 37, angry ? 7 : 5, angry ? 7 : 5, { borderRadius: r(4), backgroundColor: '#FF2B2B' }), { transform: [{ scaleY: blink }] }]} />
          <Animated.View style={[at(59, 37, angry ? 7 : 5, angry ? 7 : 5, { borderRadius: r(4), backgroundColor: '#FF2B2B' }), { transform: [{ scaleY: blink }] }]} />
        </>
      ) : (
        <>
          {scared && <View style={at(31, 33, 14, 14, { borderRadius: r(7), backgroundColor: '#fff' })} />}
          {scared && <View style={at(55, 33, 14, 14, { borderRadius: r(7), backgroundColor: '#fff' })} />}
          <Animated.View style={[at(scared ? 35.5 : 35, scared ? 37 : 37, scared ? 5 : 6, scared ? 6 : 8, { borderRadius: r(3), backgroundColor: eyeColor }), { transform: [{ scaleY: blink }] }]} />
          <Animated.View style={[at(scared ? 59.5 : 59, 37, scared ? 5 : 6, scared ? 6 : 8, { borderRadius: r(3), backgroundColor: eyeColor }), { transform: [{ scaleY: blink }] }]} />
        </>
      )}

      {/* alis & kacamata */}
      {who === 'ratna' && <>
        <View style={at(31, 31, 13, 2.5, { backgroundColor: '#3B2A20', transform: [{ rotate: '12deg' }] })} />
        <View style={at(56, 31, 13, 2.5, { backgroundColor: '#3B2A20', transform: [{ rotate: '-12deg' }] })} />
        <View style={at(29, 34, 16, 14, { borderRadius: r(8), borderWidth: r(2), borderColor: '#5A3A22' })} />
        <View style={at(55, 34, 16, 14, { borderRadius: r(8), borderWidth: r(2), borderColor: '#5A3A22' })} />
        <View style={at(45, 40, 10, 2, { backgroundColor: '#5A3A22' })} />
      </>}
      {who === 'dimas' && <>
        <View style={at(29, 33, 17, 15, { borderRadius: r(3), borderWidth: r(2), borderColor: '#111' })} />
        <View style={at(54, 33, 17, 15, { borderRadius: r(3), borderWidth: r(2), borderColor: '#111' })} />
        <View style={at(46, 39, 8, 2, { backgroundColor: '#111' })} />
      </>}
      {who === 'jaya' && <View style={at(38, 52, 24, 5, { backgroundColor: '#2B1B12', borderRadius: r(3) })} />}

      {/* pipi */}
      {(who === 'suci' || who === 'ratna') && <>
        <View style={at(28, 49, 9, 5, { borderRadius: r(3), backgroundColor: 'rgba(255,110,120,0.35)' })} />
        <View style={at(63, 49, 9, 5, { borderRadius: r(3), backgroundColor: 'rgba(255,110,120,0.35)' })} />
      </>}

      {/* mulut */}
      <Animated.View style={[
        ghost ? at(43, 53, 14, angry ? 10 : 6, { borderRadius: r(6), backgroundColor: '#0B1A18' })
          : scared ? at(45, 54, 10, 9, { borderRadius: r(5), backgroundColor: '#5A1E1A' })
          : at(44, who === 'jaya' ? 58 : 56, 12, 3.5, { borderRadius: r(2), backgroundColor: '#7A2E2A' }),
        { transform: [{ scaleY: mouth }] },
      ]} />
      {(who === 'dimas' || scared) && (
        <Animated.View style={[at(scared ? 74 : 73, 24, 6, 9, { borderRadius: r(3), backgroundColor: '#8FD3FF' }), { opacity: sweat.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }), transform: [{ translateY: sweat.interpolate({ inputRange: [0, 1], outputRange: [0, 14 * u] }) }] }]} />
      )}
    </Animated.View>
  );
}

export const avatarStyles = StyleSheet.create({ ring: { borderRadius: 999, overflow: 'hidden' } });
