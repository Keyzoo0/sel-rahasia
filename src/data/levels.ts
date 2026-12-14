// Semua level: 10 bab × 10 level. Data level ada di bab1.ts … bab10.ts.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { build } from './kit';
import type { Level } from './kit';
import { BAB1 } from './bab1';
import { BAB2 } from './bab2';
import { BAB3 } from './bab3';
import { BAB4 } from './bab4';
import { BAB5 } from './bab5';
import { BAB6 } from './bab6';
import { BAB7 } from './bab7';
import { BAB8 } from './bab8';
import { BAB9 } from './bab9';
import { BAB10 } from './bab10';

export type { Level, Line, Who } from './kit';
export { CAST, PROLOG, BABS, ENDING, PLAYER } from './story';
export const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const LEVELS: Level[] = [BAB1, BAB2, BAB3, BAB4, BAB5, BAB6, BAB7, BAB8, BAB9, BAB10].flatMap((b, i) => build(i + 1, b));
