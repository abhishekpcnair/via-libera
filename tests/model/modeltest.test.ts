/// <reference types="node" />
/* eslint-disable @typescript-eslint/no-explicit-any */
// Port of patente-src/tools/modeltest.js (44 checks): the model with synthetic logs, run against the real bank.
// Each `it` is one original check, with the same assertion. The road checks read roadStops(), the data ExamRoad drew.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DOUBLE, MILE_SHORT, addDays, buildModel, examDraw, indexBank, lday, mileChecks, passChance, revisionSuggestions, roadStops,
  scoredTests, todayPlan,
} from '../../src/model';

const bankFile = [join(process.cwd(), 'content', 'quiz.json'), join(homedir(), 'patente-src', 'bank', 'quiz.json')].find((p) => existsSync(p));
if (!bankFile) throw new Error('quiz.json not found in content/ or ~/patente-src/bank/');
const B: any = indexBank(JSON.parse(readFileSync(bankFile, 'utf8')), { words: [] });

const flat = (p: number) => B.chapters.map(() => p);
const now = Date.now(),
  day = 864e5;
const mkEv = (qi: number, ok: number, ago: number, mode?: string) => [B.q[qi][5], ok, 20000, 0, mode || 'p', now - ago * day, 'x'];
const doc = (ev: any[]) => [{ day: '2026-12-18', sessions: { x: { id: 'x', activeMs: 60000 } }, events: ev }];
const prefs: any = { revise: true, budget: 30, buffer: 7, hidden: {}, revised: {}, tags: {} };

describe('modeltest: exam draw and pass chance', () => {
  it('quota follows the ministry table (30, doubles on 5 chapters)', () => {
    const sum = B.quota.reduce((a: number, b: number) => a + b, 0);
    expect(sum === 30 && DOUBLE.every((c) => B.quota[c] === 2)).toBe(true);
  });
  it('200 mocks: exactly the ministry count per chapter', () => {
    let ok = true;
    for (let r = 0; r < 200; r++) {
      const d = examDraw(B),
        c = B.chapters.map(() => 0);
      d.forEach((i) => c[B.q[i][0]]++);
      if (d.length !== 30 || c.some((n: number, i: number) => n !== B.quota[i])) ok = false;
    }
    expect(ok).toBe(true);
  });
  it('E=6 (all 20%) gives about 12% pass', () => {
    expect(Math.abs(passChance(B, flat(0.2)) - 0.123)).toBeLessThan(0.02);
  });
  it('E=1.8 (all 6%) gives about 89% pass', () => {
    expect(Math.abs(passChance(B, flat(0.06)) - 0.89)).toBeLessThan(0.03);
  });
});

describe('modeltest: rates, mistakes, plan', () => {
  it('no answers: E is 6', () => {
    const m = buildModel(B, doc([]), [], [], [], prefs);
    expect(Math.abs(m.E - 6)).toBeLessThan(0.01);
  });
  // a chapter answered all wrong moves its rate up; an unseen subtopic follows its chapter
  const c0 = B.byCh[0].slice(0, 30).map((qi: number) => mkEv(qi, 0, 1));
  const m = buildModel(B, doc(c0), [], [], [], prefs);
  it('30 wrong in chapter 0: its rate rises above 60%', () => {
    expect(m.R.pc[0]).toBeGreaterThan(0.6);
  });
  it('a subtopic never answered follows its chapter', () => {
    const unseen = B.chapters[0].subs.findIndex((_: any, s: number) => !m.R.sub['0:' + s]);
    expect(unseen < 0 || Math.abs((m.R.sub['0:' + unseen] ? m.R.sub['0:' + unseen].p : m.R.pc[0]) - m.R.pc[0]) < 1e-9).toBe(true);
  });
  it('errors 63 days old weigh less', () => {
    // decay: the same errors 63 days ago weigh 1/8
    const old = B.byCh[0].slice(0, 30).map((qi: number) => mkEv(qi, 0, 63));
    const mo = buildModel(B, doc(old), [], [], [], prefs);
    expect(mo.R.pc[0]).toBeLessThan(m.R.pc[0]);
  });
  // review answers do not move the estimate
  const rv = B.byCh[0].slice(0, 30).map((qi: number) => mkEv(qi, 0, 1, 'r'));
  const mr = buildModel(B, doc(rv), [], [], [], prefs);
  it('review answers leave the estimate alone', () => {
    expect(Math.abs(mr.E - 6)).toBeLessThan(0.01);
  });
  it('…but they become mistakes', () => {
    expect(mr.M.items.length).toBe(30);
  });
  // plan: slots sum to about N and include reviews
  const pl = todayPlan(B, mr);
  it('plan fills the budget', () => {
    expect(Math.abs(pl.total - pl.N)).toBeLessThanOrEqual(2);
  });
  it('reviews at most 40%', () => {
    const n = pl.blocks.filter((b) => b.mode === 'r').reduce((a, b) => a + b.items.length, 0);
    expect(n).toBeLessThanOrEqual(Math.floor(pl.N * 0.4) + 2);
  });
  it('baseline before M0', () => {
    expect(pl.blocks.some((b) => b.mode === 'd')).toBe(true);
  });
});

// after baseline: weak blocks appear, mistakes closed after spaced right answers
const base: any[] = [];
B.chapters.forEach((_c: any, ci: number) =>
  B.byCh[ci].slice(0, 6).forEach((qi: number, k: number) => base.push(mkEv(qi, k === 0 && ci < 5 ? 0 : 1, 2))),
);
const mb = buildModel(B, doc(base), [], [], [], prefs);
const recentMock = [{ id: 'MOCK-1', date: addDays(lday(), -1), errors: 5, order: 1 }];

describe('modeltest: after the baseline', () => {
  it('M0 done after 150 answers', () => {
    expect(mb.miles[0].done).toBe(true);
  });
  it('no mock for 7 days after the baseline: a mock is planned', () => {
    expect(todayPlan(B, mb).blocks.some((b) => b.exam)).toBe(true);
  });
  it('mock yesterday: weak-spot blocks instead', () => {
    const mbm = buildModel(B, doc(base), [], [], recentMock, prefs);
    const pb = todayPlan(B, mbm);
    expect(pb.blocks.filter((b) => b.mode === 'w').length === 2 && !pb.blocks.some((b) => b.exam)).toBe(true);
  });
  it('3 answers barely move the estimate', () => {
    const e = buildModel(B, doc([mkEv(B.byCh[5][0], 0, 0), mkEv(B.byCh[6][0], 0, 0), mkEv(B.byCh[7][0], 1, 0)]), [], [], [], prefs).E;
    expect(e).toBeLessThan(7.5);
  });
  const qi = B.byCh[3][0];
  it('3 right on days 5+ apart closes a mistake', () => {
    const closing = [mkEv(qi, 0, 20), mkEv(qi, 1, 15), mkEv(qi, 1, 10), mkEv(qi, 1, 5)];
    const mc = buildModel(B, doc(closing), [], [], [], prefs);
    expect(mc.M.items[0].closed).toBe(true);
  });
  it('3 right within 2 days does not', () => {
    const notyet = [mkEv(qi, 0, 3), mkEv(qi, 1, 2), mkEv(qi, 1, 2), mkEv(qi, 1, 1)];
    expect(!buildModel(B, doc(notyet), [], [], [], prefs).M.items[0].closed).toBe(true);
  });
});

describe('modeltest: time', () => {
  // time: a faster pace gives an earlier exam date
  const t = mb.time;
  it('never 0 hours before the end', () => {
    expect(t.H).toBeGreaterThanOrEqual(1);
  });
  it('what-if dates move the right way', () => {
    expect(t.whatIf[0].exam >= t.whatIf[1].exam && t.whatIf[1].exam >= t.whatIf[2].exam).toBe(true);
  });
  it('booked date gives on track / behind', () => {
    const pBooked = Object.assign({}, prefs, { examDate: addDays(lday(), 10) });
    const mk = buildModel(B, doc(base), [], [], recentMock, pBooked);
    expect(!!(mk.time.booked && typeof mk.time.booked.onTrack === 'boolean' && mk.time.booked.daysLeft === 10)).toBe(true);
  });
  // trend: E falling over study days gives H_emp
  const days: any[] = [];
  for (let d = 6; d >= 0; d--) {
    B.chapters.forEach((_c: any, ci: number) =>
      B.byCh[ci].slice(d * 8, d * 8 + 8).forEach((qi: number, k: number) =>
        days.push([B.q[qi][5], k < Math.max(0, d - 2) ? 0 : 1, 20000, 0, 'p', now - d * day - 3600e3, 's' + d]),
      ),
    );
  }
  const dd: any[] = [];
  for (let d = 6; d >= 0; d--)
    dd.push({
      day: lday(now - d * day - 3600e3),
      sessions: { ['s' + d]: { id: 's' + d, activeMs: 3600e3 } },
      events: days.filter((e) => e[6] === 's' + d),
    });
  const mt = buildModel(B, dd, [], [], [], prefs);
  it('7 study days with errors falling: trend estimate exists', () => {
    expect(mt.trend === 'improving' && mt.H_emp !== null).toBe(true);
  });
  it('real pace used after 3 study days', () => {
    expect(!mt.time.planned).toBe(true);
  });
  it('study days 3 months old: plan pace, not 0 min', () => {
    const old = dd.map((x) =>
      Object.assign({}, x, { day: addDays(x.day, -90), events: x.events.map((e: any) => e.slice(0, 5).concat([e[5] - 90 * day, e[6]])) }),
    );
    const mo = buildModel(B, old, [], [], [], prefs);
    expect(mo.time.planned && mo.time.pace === (+prefs.budget || 25)).toBe(true);
  });
});

describe('modeltest: revision suggestions', () => {
  // 2 open mistakes in one subtopic -> suggestion; hidden -> gone; off -> none
  const sub = B.bySub[Object.keys(B.bySub).find((k) => B.bySub[k].length > 5 && k.startsWith('11:')) as string];
  const two = [mkEv(sub[0], 0, 1), mkEv(sub[1], 0, 1)];
  const ms = buildModel(B, doc(two), [], [], [], prefs);
  const sg = revisionSuggestions(B, ms).filter((x) => x.kind === 'errors');
  it('2 open mistakes in a subtopic suggest revising it', () => {
    expect(sg.length).toBeGreaterThanOrEqual(1);
  });
  it("don't suggest removes it", () => {
    const ph = Object.assign({}, prefs, { hidden: { [sg[0].key]: 'never' } });
    expect(!revisionSuggestions(B, buildModel(B, doc(two), [], [], [], ph)).some((x) => x.key === sg[0].key)).toBe(true);
  });
  it('revision off: no suggestions', () => {
    expect(revisionSuggestions(B, buildModel(B, doc(two), [], [], [], Object.assign({}, prefs, { revise: false }))).length).toBe(0);
  });
});

describe('modeltest: SIDA import is a hint, not a backlog', () => {
  const sd: any[] = [];
  const qs = B.byCh[2].filter((i: number) => B.q[i][6]).slice(0, 40);
  const tsS = now - 100 * day;
  qs.forEach((qi: number, k: number) => sd.push([B.q[qi][5], k < 20 ? 0 : 1, 0, 0, 'sd', tsS + k, 'SIDA-X']));
  const sdoc = [{ day: lday(tsS), sessions: { 'SIDA-X': { id: 'SIDA-X', activeMs: 0 } }, events: sd }];
  const m0 = buildModel(B, sdoc, [], [], [], prefs);
  it('SIDA mistakes are checks, not open reviews', () => {
    expect(m0.checks.length === 20 && m0.open.length === 0).toBe(true);
  });
  it('SIDA answers do not count for the baseline', () => {
    expect(m0.R.raw === 0 && m0.miles[0].progress === 0).toBe(true);
  });
  it('baseline first: no SIDA check block before 120 fresh answers', () => {
    expect(!todayPlan(B, m0).blocks.some((b) => b.id === 'sida')).toBe(true);
  });
  const fr: any[] = [];
  const q0 = qs[0],
    q1 = qs[1];
  fr.push([B.q[q0][5], 1, 5000, 0, 'p', now - 3 * 3600e3, 'f1']);
  fr.push([B.q[q1][5], 0, 5000, 0, 'p', now - 3 * 3600e3 + 1, 'f1']);
  const fdoc = sdoc.concat([{ day: lday(now - 3 * 3600e3), sessions: { f1: { id: 'f1', activeMs: 6e5 } } as any, events: fr }]);
  const m1 = buildModel(B, fdoc, [], [], [], prefs);
  const it0 = m1.M.byQi[q0],
    it1 = m1.M.byQi[q1];
  it('right once in the coach closes a SIDA mistake', () => {
    expect(it0.closed && !it0.check).toBe(true);
  });
  it('wrong again makes it a normal mistake', () => {
    expect(!it1.closed && !it1.check && m1.open.indexOf(it1) > -1).toBe(true);
  });
  it('after the baseline: SIDA checks come 8 a session', () => {
    // after a baseline of 120 fresh answers, at most 8 checks in the plan
    const bl: any[] = [];
    let k = 0;
    B.chapters.forEach((_c: any, ci: number) =>
      B.byCh[ci]
        .filter((i: number) => B.q[i][6] && qs.indexOf(i) < 0)
        .slice(0, 5)
        .forEach((qi: number) => bl.push([B.q[qi][5], 1, 20000, 0, 'p', now - 5 * 3600e3 + k++, 'b1'])),
    );
    const bdoc = sdoc.concat([{ day: lday(now - 5 * 3600e3), sessions: { b1: { id: 'b1', activeMs: 36e5 } } as any, events: bl }]);
    const m2 = buildModel(B, bdoc, [], [], [], prefs),
      pl = todayPlan(B, m2),
      sb = pl.blocks.find((b) => b.id === 'sida');
    expect(!!(m2.R.raw >= 120 && sb && sb.items.length > 0 && sb.items.length <= 8)).toBe(true);
  });
});

describe('modeltest: aided mocks and the road to the exam', () => {
  // release 3: a mock where English was opened ("aided") is practice: not in the last 3, not in M4 / M5, still a mock for the gap
  const d = (k: number) => addDays(lday(), -k);
  const five = [1, 2, 3, 4, 5].map((i) => ({ id: 'MOCK-' + i, date: d(12 - 2 * i), errors: 1, order: i, secs: 900 }));
  const aided: any = { id: 'MOCK-6', date: d(1), errors: 8, order: 6, secs: 900, aided: true };
  const plain: any = Object.assign({}, aided, { aided: undefined });
  delete plain.aided;
  it('scoredTests leaves out aided mocks', () => {
    expect(scoredTests(five.concat([aided])).length === 5 && scoredTests(five.concat([plain])).length === 6).toBe(true);
  });
  const base2: any[] = [];
  B.chapters.forEach((_c: any, ci: number) => B.byCh[ci].slice(0, 6).forEach((qi: number) => base2.push(mkEv(qi, 1, 2))));
  const ma = buildModel(B, doc(base2), [], [], five.concat([aided]), prefs),
    mp = buildModel(B, doc(base2), [], [], five.concat([plain]), prefs);
  it('an aided 8-error mock does not undo M4 Mock form', () => {
    expect(ma.miles[4].done).toBe(true);
  });
  it('the same mock without English does', () => {
    expect(!mp.miles[4].done).toBe(true);
  });
  it('M5 reads the last 3 scored mocks only', () => {
    expect(ma.miles[5].detail).toBe(buildModel(B, doc(base2), [], [], five, prefs).miles[5].detail);
  });
  it('an aided mock yesterday still counts as a mock for the gap (no mock planned)', () => {
    expect(!todayPlan(B, ma).blocks.some((b) => b.exam)).toBe(true);
  });
  // the road to the exam is drawn from m.miles: six stops, the labels and the current fill come from it
  const mm = buildModel(B, doc(base), [], [], [], prefs),
    road = roadStops(mm);
  it('the road has one stop per milestone in m.miles', () => {
    expect(
      road.stops.length === mm.miles.length && mm.miles.every((x: any, i: number) => road.stops[i]!.ariaLabel.indexOf(x.id + ' ' + x.name) === 0),
    ).toBe(true);
  });
  const ci = mm.miles.findIndex((x: any) => !x.done),
    fills = road.stops.map((s) => s.width);
  it('stops before the current one are full, the current one shows its progress', () => {
    expect(
      fills.slice(0, ci).every((w) => w === '100%') &&
        fills[ci] === Math.round(100 * mm.miles[ci].progress) + '%' &&
        road.stops[ci]!.ariaCurrent === 'step',
    ).toBe(true);
  });
  it('change m.miles and the road follows', () => {
    const mm2 = Object.assign({}, mm, { miles: mm.miles.map((x: any, i: number) => (i < 3 ? Object.assign({}, x, { done: true, progress: 1 }) : x)) });
    const cur2 = roadStops(mm2).stops.findIndex((s) => s.ariaCurrent === 'step');
    expect(cur2 === mm2.miles.findIndex((x: any) => !x.done) && cur2 !== ci).toBe(true);
  });
  it('every milestone has its conditions with your numbers', () => {
    expect(mm.miles.every((x: any) => mileChecks(B, mm, x.id).length > 0 && !!MILE_SHORT[x.id])).toBe(true);
  });
  it('the M4 conditions read scored mocks only', () => {
    expect(mileChecks(B, ma, 'M4')[0]!.v === '5 of 5' && mileChecks(B, ma, 'M4')[2]!.ok).toBe(true);
  });
});
