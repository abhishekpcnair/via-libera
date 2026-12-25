/// <reference types="node" />
/* eslint-disable @typescript-eslint/no-explicit-any */
// M5 parity (D-55, ruling #1): the app's "Book the exam" is the gated bookTheExam over the same booking mocks the
// simulator uses, and the simulator's LegacyRates is the ported chapterRates.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { appBookingMocks, MOCK_STATEMENTS } from '../../../src/app/booking';
import { addDay, bookingMocks, bookTheExam, countedPerDay, MOCKS_PER_DAY, seededRng, type Rng } from '../../../src/model/engine';
import { indexBank, REVIEW_MODES } from '../../../src/model/bank';
import { chapterRates } from '../../../src/model/rates';
import type { SessionRow, TestRow } from '../../../src/store/db';
import { LegacyRates } from '../../calibration/sim';
import { bank, eb } from './fixture';

const dayAt = (ts: number) => new Date(ts).toISOString().slice(0, 10);

interface Made {
  tests: TestRow[];
  sessions: SessionRow[];
  /** what the generator knows: every mock with its own flags */
  truth: { day: string; n: number; errors: number; abandoned: boolean; fresh?: boolean; missedSubs?: string[] }[];
}

/** A random mock history: abandoned, short (old rows), same-day mocks and 0 to 6 errors. */
function randomHistory(r: Rng): Made {
  const k = Math.floor(r() * 9);
  const out: Made = { tests: [], sessions: [], truth: [] };
  let day = '2027-03-01';
  for (let j = 0; j < k; j++) {
    if (r() > 0.25) day = addDay(day, 1 + Math.floor(r() * 3)); // a quarter of the mocks share a day with the one before
    const id = `mock-${j}`;
    const abandoned = r() < 0.15;
    const n = r() < 0.1 ? 20 + Math.floor(r() * 10) : MOCK_STATEMENTS;
    const errors = Math.floor(r() * 7);
    // ruling #9: a tenth of the mocks are not fresh, a tenth are old rows without the field (fresh)
    const fr = r();
    const fresh = fr < 0.1 ? false : fr < 0.2 ? undefined : true;
    const missedSubs = r() < 0.5 ? Array.from({ length: Math.min(errors, 3) }, (_, i) => `0:${(j + i) % 4}`) : undefined;
    const noSession = r() < 0.05; // a test row with no session row: n is 30
    if (!noSession) out.sessions.push({ id, day, start: j, activeMs: 0, n, kind: 'mock', qids: Array.from({ length: n }, (_, i) => `q${i}`), ...(abandoned ? { abandoned: true } : {}) });
    // an abandoned mock has no test row in the app; old or restored data may still hold one
    const hasTest = !abandoned || r() < 0.5;
    const facts = { ...(fresh !== undefined ? { fresh } : {}), ...(missedSubs ? { missedSubs } : {}) };
    if (hasTest) out.tests.push({ id, date: r() < 0.2 ? Date.parse(day + 'T12:00:00Z') : day, errors, ...facts });
    if (hasTest && (!abandoned || noSession)) out.truth.push({ day, n: noSession ? MOCK_STATEMENTS : n, errors, abandoned: abandoned && !noSession, ...facts });
  }
  return out;
}

/** The copy the app used before D-55: last 3 counted mocks, any length, on 3 days with 2 errors or fewer. */
function oldM5(E: { mid: number; hi: number }, m: Made): boolean {
  const abandoned = new Set(m.sessions.filter((s) => s.abandoned).map((s) => s.id));
  const last3 = m.tests
    .filter((t) => !abandoned.has(t.id))
    .map((t) => ({ day: typeof t.date === 'number' ? dayAt(t.date) : String(t.date), errors: t.errors }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-3);
  return last3.length === 3 && last3.every((t) => t.errors <= 2) && new Set(last3.map((t) => t.day)).size === 3 && E.mid <= 1.8 && E.hi <= 3.0;
}

describe('M5 parity (D-55)', () => {
  it('over 4,000 random mock lists the app M5 equals bookTheExam on the counted mocks', () => {
    const r = seededRng(55);
    let differ = 0;
    let ready = 0;
    for (let k = 0; k < 4000; k++) {
      const m = randomHistory(r);
      const E = { mid: r() < 0.7 ? 1.2 + r() * 0.8 : 3, hi: r() < 0.8 ? 2 + r() * 1.2 : 4 };
      const reference = bookTheExam(E, countedPerDay(m.truth.filter((x) => !x.abandoned)));
      const app = bookTheExam(E, appBookingMocks(m.tests, m.sessions, dayAt));
      expect(app, `history ${k}`).toBe(reference);
      if (app) ready++;
      if (oldM5(E, m) !== app) differ++;
    }
    // both outcomes occur, and the old copy really differed on some of these histories (short and abandoned mocks)
    expect(ready).toBeGreaterThan(10);
    expect(differ).toBeGreaterThan(0);
  });

  it('a short mock (n < 30, from old rows) never counts toward M5, in the app or in the simulator', () => {
    const E = { mid: 1, hi: 2 };
    const sessions: SessionRow[] = ['a', 'b', 'c'].map((id, k) => ({ id, day: `2027-03-0${k + 1}`, start: k, activeMs: 0, n: 30, kind: 'mock', qids: Array.from({ length: k === 2 ? 29 : 30 }, (_, i) => `q${i}`) }));
    const tests: TestRow[] = sessions.map((s) => ({ id: s.id, date: s.day, errors: 1 }));
    expect(bookTheExam(E, appBookingMocks(tests, sessions, dayAt))).toBe(false);
    // the simulator's list: the engine's mock stats (n = answers given in the mock)
    const sim = [{ day: '2027-03-01', n: 30, errors: 1 }, { day: '2027-03-02', n: 30, errors: 1 }, { day: '2027-03-03', n: 29, errors: 1 }];
    expect(bookTheExam(E, bookingMocks(sim))).toBe(false);
    sim[2]!.n = 30;
    expect(bookTheExam(E, bookingMocks(sim))).toBe(true);
  });

  it('a paper test imported from the old app (imported: true) never counts toward M5 (V5)', () => {
    const E = { mid: 1, hi: 2 };
    const days = ['2027-03-01', '2027-03-02', '2027-03-03'];
    const sessions: SessionRow[] = days.map((day, k) => ({ id: `m${k}`, day, start: k, activeMs: 0, n: 30, kind: 'mock', qids: Array.from({ length: 30 }, (_, i) => `q${i}`) }));
    const tests: TestRow[] = sessions.map((s) => ({ id: s.id, date: s.day, errors: 1 }));
    expect(bookTheExam(E, appBookingMocks(tests, sessions, dayAt))).toBe(true);
    tests[0] = { ...tests[0]!, imported: true, fresh: false };
    expect(appBookingMocks(tests, sessions, dayAt).map((m) => m.day)).toEqual(days.slice(1));
    expect(bookTheExam(E, appBookingMocks(tests, sessions, dayAt))).toBe(false);
  });

  it('at most 2 mocks a day count (ruling #10): a third one that day is left out, in the app and in the simulator', () => {
    expect(MOCKS_PER_DAY).toBe(2);
    const days = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-03', '2027-03-03'];
    const sessions: SessionRow[] = days.map((day, k) => ({ id: `m${k}`, day, start: k, activeMs: 0, n: 30, kind: 'mock', qids: Array.from({ length: 30 }, (_, i) => `q${i}`) }));
    const tests: TestRow[] = sessions.map((s, k) => ({ id: s.id, date: Date.parse(s.day + 'T09:00:00Z') + k * 3600000, errors: k === 4 ? 0 : 1 }));
    const app = appBookingMocks(tests, sessions, dayAt);
    expect(app.map((m) => m.day)).toEqual(days.slice(0, 4));
    expect(bookingMocks(days.map((day) => ({ day, n: 30, errors: 1 }))).length).toBe(4);
    // the third mock of a day never turns M5 on: here the counted last 3 are on 2 days
    expect(bookTheExam({ mid: 1, hi: 2 }, app)).toBe(false);
  });

  it('an abandoned mock never counts, also when a test row exists for it', () => {
    const E = { mid: 1, hi: 2 };
    const sessions: SessionRow[] = ['a', 'b', 'c'].map((id, k) => ({ id, day: `2027-03-0${k + 1}`, start: k, activeMs: 0, n: 30, kind: 'mock', qids: Array.from({ length: 30 }, (_, i) => `q${i}`), ...(k === 1 ? { abandoned: true } : {}) }));
    const tests: TestRow[] = sessions.map((s) => ({ id: s.id, date: s.day, errors: 0 }));
    expect(appBookingMocks(tests, sessions, dayAt).map((m) => m.day)).toEqual(['2027-03-01', '2027-03-03']);
    expect(bookTheExam(E, appBookingMocks(tests, sessions, dayAt))).toBe(false);
  });
});

const GOLDEN = join(process.cwd(), 'tests', 'model', 'golden');
const fixtures = readdirSync(GOLDEN)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ name: f.replace(/\.json$/, ''), fx: JSON.parse(readFileSync(join(GOLDEN, f), 'utf8')) as any }));

describe('LegacyRates matches chapterRates (D-55)', () => {
  const B: any = indexBank(bank, { words: [] });
  const e = eb();
  it.each(fixtures.map((x) => [x.name, x.fx]))('%s: every chapter and subtopic to 1e-9', (_name, fx: any) => {
    const evs: any[] = fx.docs.flatMap((d: any) => d.events).filter((x: any) => !REVIEW_MODES.has(x[4]) && x[5] <= fx.now && B.byQid[x[0]] !== undefined && e.idx.has(x[0]));
    const t0 = evs.length ? evs[0][5] : fx.now;
    const leg = new LegacyRates(e.chapters, t0);
    for (const x of evs) {
      const i = e.idx.get(x[0])!;
      leg.add(e.ch[i]!, e.key[i]!, x[1], x[5]);
    }
    const r = chapterRates(B, evs, fx.now);
    const cl = (p: number) => Math.min(0.98, Math.max(0.02, p));
    for (let c = 0; c < e.chapters; c++) expect(Math.abs(leg.p(c, 'none', fx.now) - cl(1 - r.pc[c]!))).toBeLessThan(1e-9);
    for (const [k, s] of Object.entries(r.sub)) expect(Math.abs(leg.p(+k.split(':')[0]!, k, fx.now) - cl(1 - s.p!))).toBeLessThan(1e-9);
  });
});

describe('golden histories whose M5 changed (a finding for the Tester, not a regression)', () => {
  it('lists them', () => {
    const changed: string[] = [];
    for (const { name, fx } of fixtures) {
      const tests: TestRow[] = (fx.tests ?? []).map((t: any) => ({ id: t.id, date: t.date, errors: t.errors }));
      const m: Made = { tests, sessions: [], truth: [] };
      // the mock part of M5 only (E passes): the two rules differ in which mocks they count, never in E
      const E = { mid: 0, hi: 0 };
      if (oldM5(E, m) !== bookTheExam(E, appBookingMocks(tests, [], dayAt))) changed.push(name);
    }
    console.log(`M5 parity: golden histories whose M5 changed: ${changed.length ? changed.join(', ') : 'none'} (of ${fixtures.length})`);
    expect(Array.isArray(changed)).toBe(true);
  });
});
