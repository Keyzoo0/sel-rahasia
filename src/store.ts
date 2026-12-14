// Simpan progres di HP (tanpa internet, tanpa akun).
// Author : Zainul - Engineer PT. Elmecon Multikencana
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Save = { stars: Record<string, number>; sound: boolean; vibrate: boolean; prolog: boolean };
const KEY = 'selrahasia.v1';
export const EMPTY: Save = { stars: {}, sound: true, vibrate: true, prolog: false };

export async function load(): Promise<Save> {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; }
  catch { return EMPTY; }
}
export function persist(s: Save) { AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }
