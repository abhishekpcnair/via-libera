/* eslint-disable @typescript-eslint/no-explicit-any */
// buildModel: everything the coach knows about the learner, from the log, the deck cards, the mock tests and the prefs.
// Plain statistics on one person's answers, not a trained model.
import { ABS_RE, NON_RE, PATTERNS, REVIEW_MODES, TARGET_E, type Bank } from './bank';
import { flatten } from './log';
import { milestones } from './milestones';
import { buildMistakes } from './mistakes';
import { chapterRates, passChance, theilSen } from './rates';
import { timeLeft } from './time';
import { addDays, daysBetween, isChapter, lday } from './util';

export type Model = any;

export function buildModel(B: Bank, docs: any[], outbox: any[], cards: any[], tests: any[], prefs: any): Model {
  const now = Date.now(),
    today_ = lday(now);
  const { ev, ses } = flatten(docs, outbox);
  const est = ev.filter((e) => !REVIEW_MODES.has(e[4]));
  const R = chapterRates(B, est, now);
  const pass = passChance(B, R.pc);
  const M = buildMistakes(B, ev, cards, prefs, now);
  // checks: old SIDA errors not yet re-tested
  const open = M.items.filter((it) => !it.closed && !it.check),
    checks = M.items.filter((it) => it.check);
  // seconds per answer: median of the last 200, 30 until there are 20
  const ms = ev
    .slice(-200)
    .map((e) => e[2])
    .filter((x) => x > 500 && x < 120000)
    .sort((a, b) => a - b);
  const secs = ms.length >= 20 ? Math.min(90, Math.max(8, ms[Math.floor(ms.length / 2)] / 1000)) : 30;
  // reading patterns on estimation answers of the last 60 days
  const recent = est.filter((e) => now - e[5] < 60 * 864e5);
  const pat = PATTERNS.map(([label, f]) => {
    let n = 0,
      w = 0;
    for (const e of recent) {
      const qi = B.byQid[e[0]];
      if (qi === undefined || !f(B.q[qi])) continue;
      n++;
      if (!e[1]) w++;
    }
    return { label, n, w, rate: n ? w / n : null };
  });
  let tn = 0,
    tw = 0,
    pn = 0,
    pw = 0;
  for (const e of recent) {
    const qi = B.byQid[e[0]];
    if (qi === undefined) continue;
    const t = B.q[qi][1];
    if (NON_RE.test(t) || ABS_RE.test(t)) {
      tn++;
      if (!e[1]) tw++;
    } else {
      pn++;
      if (!e[1]) pw++;
    }
  }
  const examEv = ev.filter((e) => e[4] === 'x').slice(-90);
  const hurt = examEv.filter((e) => e[3] === 1).length;
  const reading = {
    tn, tw, pn, pw,
    trapRate: tn ? tw / tn : null,
    plainRate: pn ? pw / pn : null,
    examN: examEv.length,
    hurtPer30: examEv.length ? (30 * hurt) / examEv.length : null,
  };
  // time
  const dayMs: Record<string, number> = {};
  ses.forEach((s) => {
    dayMs[s.day] = (dayMs[s.day] || 0) + (s.activeMs || 0);
  });
  const loggedIds = new Set(ses.map((s) => s.testId || s.id));
  const estTests = tests.filter((t) => !isChapter(t) && !loggedIds.has(t.id) && !loggedIds.has('mock-' + t.id));
  const spentH = Object.values(dayMs).reduce((a, b) => a + b, 0) / 36e5,
    estH = (estTests.length * 20) / 60;
  const studyDays = Object.keys(dayMs)
    .filter((d) => (dayMs[d] as number) > 60000)
    .sort();
  let last7 = 0;
  for (let i = 0; i < 7; i++) last7 += dayMs[addDays(today_, -i)] || 0;
  const pace7 = last7 / 7 / 60000; // minutes a day, days without study included
  // E at the end of each recent study day, against cumulative hours: is it going down, and how fast
  // only days with 10+ minutes; at least 6 of them over 3+ hours, or the slope is noise
  let H_emp: number | null = null,
    slope: number | null = null,
    trend = 'none';
  const series: any[] = [];
  {
    let cum = estH;
    const all = Object.keys(dayMs).sort();
    for (const d of all) {
      cum += (dayMs[d] as number) / 36e5;
      if ((dayMs[d] as number) < 600000 || daysBetween(d, today_) > 21) continue;
      const end = Date.parse(addDays(d, 1) + 'T00:00:00');
      series.push([
        cum,
        chapterRates(
          B,
          est.filter((e) => e[5] < end),
          end,
        ).E,
        d,
      ]);
    }
  }
  if (series.length >= 6 && series[series.length - 1][0] - series[0][0] >= 3) {
    slope = theilSen(series);
    if (slope !== null && slope < -0.01) {
      trend = 'improving';
      H_emp = Math.max(0, (R.E - TARGET_E) / -slope);
    } else trend = 'flat';
  }
  const mdl: any = {
    now, today: today_, ev, ses, est, R, E: R.E, pass, M, open, checks, secs, pat, reading, dayMs, spentH, estH, studyDays, pace7,
    H_emp, slope, trend, series, prefs, tests, cards,
  };
  mdl.miles = milestones(B, mdl);
  mdl.time = timeLeft(B, mdl);
  return mdl;
}
