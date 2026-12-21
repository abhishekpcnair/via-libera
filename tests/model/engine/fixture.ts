/// <reference types="node" />
/* eslint-disable @typescript-eslint/no-explicit-any */
// Shared fixture for the engine tests: the real bank and priors from content/, loaded once per test file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { engineBank, type EngineBank, type Ev, type Priors } from '../../../src/model/engine';

export const bank: any = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8'));
export const priors: Priors = JSON.parse(readFileSync(join(process.cwd(), 'content', 'priors.json'), 'utf8'));
let cached: EngineBank | null = null;
export function eb(): EngineBank {
  return cached || (cached = engineBank(bank, priors));
}

export const T0 = Date.UTC(2027, 0, 4, 9, 0, 0);
export const DAY = 864e5;
export const TZ = { tzOffsetMin: 0 };
export const clockAt = (now: number) => ({ now, tzOffsetMin: 0 });

let seqN = 0;
export function ev(qid: string, ok: 0 | 1, ts: number, mode = 'p', extra: Partial<Ev> = {}): Ev {
  return { sid: 's' + Math.floor((ts - T0) / DAY), seq: seqN++, qid, ok, ms: 20000, changed: 0, mode, ts, ...extra };
}
