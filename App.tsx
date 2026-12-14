// Sel Rahasia — game belajar Excel horor-komedi: 10 bab, 100 level, pemain Suci Maharani.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { FxProvider, C } from './src/ui/kit';
import { EMPTY, load, persist } from './src/store';
import type { Save } from './src/store';
import { BABS, ENDING, LEVELS, PROLOG } from './src/data/levels';
import type { Line } from './src/data/levels';
import Story from './src/screens/Story';
import Play from './src/screens/Play';
import { Home, Levels, TheEnd, unlockedCount } from './src/screens/Home';

type Screen =
  | { k: 'home' }
  | { k: 'levels' }
  | { k: 'story'; lines: Line[]; title: string; then: Screen }
  | { k: 'play'; i: number }
  | { k: 'end' };

const tag = (i: number) => `${LEVELS[i].bab}-${LEVELS[i].n} · ${LEVELS[i].title}`;
const introOf = (i: number): Screen => ({ k: 'story', lines: LEVELS[i].intro, title: LEVELS[i].n === 1 ? `BAB ${LEVELS[i].bab} · ${BABS[LEVELS[i].bab - 1].title.toUpperCase()}` : tag(i), then: { k: 'play', i } });

export default function App() {
  const [save, setSave] = useState<Save | null>(null);
  const [screen, setScreen] = useState<Screen>({ k: 'home' });

  useEffect(() => { load().then(setSave); }, []);
  const update = useCallback((f: (s: Save) => Save) => setSave((s) => { const n = f(s ?? EMPTY); persist(n); return n; }), []);

  // tombol/gesture "kembali" Android: mundur satu layar, bukan keluar aplikasi
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.k === 'home') return false;
      if (screen.k === 'play') setScreen({ k: 'levels' });
      else if (screen.k === 'story') setScreen(screen.then.k === 'play' ? { k: 'levels' } : screen.then);
      else setScreen({ k: 'home' });
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  if (!save) return <View style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center' }}><ActivityIndicator color={C.greenHi} /></View>;

  const play = () => {
    if (!save.prolog) { setScreen({ k: 'story', lines: PROLOG, title: 'Prolog', then: introOf(0) }); update((s) => ({ ...s, prolog: true })); return; }
    const n = unlockedCount(save);
    const allDone = Object.keys(save.stars).length >= LEVELS.length;
    setScreen(introOf(allDone ? 0 : n - 1));
  };
  const win = (i: number, stars: number) => {
    const l = LEVELS[i];
    update((s) => ({ ...s, stars: { ...s.stars, [l.id]: Math.max(stars, s.stars[l.id] ?? 0) } }));
    const after: Screen = i + 1 < LEVELS.length ? introOf(i + 1) : { k: 'story', lines: ENDING, title: 'EPILOG', then: { k: 'end' } };
    setScreen({ k: 'story', lines: l.win, title: `${l.bab}-${l.n} · selesai`, then: after });
  };

  let body: React.ReactNode;
  switch (screen.k) {
    case 'home': body = <Home save={save} onPlay={play} onLevels={() => setScreen({ k: 'levels' })} onToggle={(k) => update((s) => ({ ...s, [k]: !s[k] }))} />; break;
    case 'levels': body = <Levels save={save} onPick={(i) => setScreen(introOf(i))} onBack={() => setScreen({ k: 'home' })} />; break;
    case 'story': body = <Story key={`${screen.title}|${screen.lines.length}|${screen.lines[0] && 'text' in screen.lines[0] ? screen.lines[0].text : ''}`} lines={screen.lines} title={screen.title} onDone={() => setScreen(screen.then)} />; break;
    case 'play': {
      const i = screen.i;
      body = (
        <Play key={LEVELS[i].id} level={LEVELS[i]}
          onBack={() => setScreen({ k: 'levels' })}
          onWin={(st) => win(i, st)} />
      );
      break;
    }
    case 'end': body = <TheEnd save={save} onHome={() => setScreen({ k: 'home' })} />; break;
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <FxProvider sound={save.sound} vibrate={save.vibrate}>
        <View style={{ flex: 1, backgroundColor: C.bg }}>{body}</View>
        <StatusBar style="light" />
      </FxProvider>
    </SafeAreaProvider>
  );
}
