/* eslint-disable @typescript-eslint/no-explicit-any */
// Today's plan (reviews, SIDA checks, baseline or mock or weak spots + reading set, then fresh questions) and the day state.
import { EXAM_N, PATTERNS, subKey, type Bank } from './bank';
import { pickFrom, recentlyAnswered, siblings, weakSubs } from './draw';
import { currentMile } from './milestones';
import { subRate } from './rates';
import { needsFirstRevision } from './revision';
import { daysBetween, examTests, pct, shuffle } from './util';

export interface PlanItem {
  qi?: number;
  card?: string;
  mode: string;
}
export interface PlanBlock {
  id: string;
  label: string;
  mode: string;
  items: PlanItem[];
  why: string;
  exam?: boolean;
  ch?: number;
  sub?: number;
  stopAfter?: number;
  revise?: any;
  lock?: number;
}
export interface Plan {
  blocks: PlanBlock[];
  N: number;
  total: number;
  mins: number;
  budget: number;
}

export function todayPlan(B: Bank, m: any): Plan {
  const pr = m.prefs,
    budget = +pr.budget || 25,
    N = Math.max(10, Math.round((budget * 60) / m.secs));
  const avoid = recentlyAnswered(m, 1),
    known = new Set<string>(m.ev.map((e: any) => e[0])),
    used = new Set<string>();
  const take = (list: number[]) => {
    const out: number[] = [];
    for (const i of list) {
      const k = B.q[i][5];
      if (used.has(k)) continue;
      used.add(k);
      out.push(i);
    }
    return out;
  };
  const blocks: PlanBlock[] = [];
  // 1. reviews due, highest risk first, each with related questions
  const due = m.M.items
    .filter((it: any) => !it.check && it.due <= m.today && (!it.closed || it.due <= m.today))
    .sort((a: any, b: any) => b.risk - a.risk);
  const revCap = Math.floor(N * 0.4),
    items: PlanItem[] = [];
  let nrev = 0;
  for (const it of due) {
    if (nrev >= revCap) break;
    if (it.qi >= 0) {
      if (used.has(B.q[it.qi][5])) continue;
      used.add(B.q[it.qi][5]);
      items.push({ qi: it.qi, mode: 'r' });
      nrev++;
      for (const s of take(siblings(B, it.qi, it.closed ? 1 : 2, avoid, known))) {
        items.push({ qi: s, mode: 's' });
        nrev++;
      }
    } else if (it.card && it.card.answer !== '?') {
      items.push({ card: it.card.id, mode: 'k' });
      nrev++;
    }
  }
  if (items.length)
    blocks.push({
      id: 'rev', label: 'Review your mistakes', mode: 'r', items,
      why:
        due.length + ' mistake' + (due.length > 1 ? 's' : '') + ' due' +
        (due.length > items.filter((x) => x.mode !== 's').length ? ', the riskiest first' : '') +
        ' · each with related questions so you learn the rule, not the sentence',
    });
  const left = () => N - blocks.reduce((a, b) => a + b.items.length, 0);
  // 1b. old SIDA mistakes: after the baseline, 8 a session, each asked once (right closes it, wrong makes it a normal mistake)
  if (m.checks.length && m.R.raw >= 120) {
    const R = m.R,
      ck = m.checks
        .filter((it: any) => it.qi >= 0 && !used.has(B.q[it.qi][5]))
        .map((it: any) => ({ it, v: B.quota[it.ch] * R.pc[it.ch] * (0.7 + 0.6 * Math.random()) }))
        .sort((a: any, b: any) => b.v - a.v)
        .slice(0, Math.min(8, Math.max(0, left() - 6)));
    const its: PlanItem[] = ck.map((x: any) => {
      used.add(B.q[x.it.qi][5]);
      return { qi: x.it.qi, mode: 'r' };
    });
    if (its.length)
      blocks.push({
        id: 'sida', label: 'Check old SIDA mistakes', mode: 'r', items: its,
        why: m.checks.length + ' errors from your imported mocks, not yet re-tested · right once closes one, wrong puts it in your reviews · the chapters that cost most in the exam first',
      });
  }
  const ex = examTests(m.tests),
    lastMock = ex.length
      ? ex
          .slice()
          .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
          .pop()
      : null;
  // timed mocks: weekly after the baseline, twice a week after coverage, every other day for the final form
  const cm = currentMile(m.miles),
    gap = lastMock && lastMock.date ? daysBetween(lastMock.date, m.today) : 99;
  const every = !cm || cm.id === 'M4' || cm.id === 'M5' ? 2 : m.miles[2].done ? 3 : 7;
  const mockDue = m.miles[0].done && gap >= every;
  if (!m.miles[0].done) {
    // baseline: spread by exam weight, the chapters furthest from their share first
    const need = Math.min(left(), 120 - m.R.raw),
      out: number[] = [];
    const target: number[] = B.chapters.map((_: any, c: number) => (120 * B.quota[c]) / EXAM_N);
    const got: number[] = m.R.rawC.slice();
    for (let k = 0; k < need; k++) {
      let best = -1,
        bv = -1e9;
      B.chapters.forEach((_: any, c: number) => {
        const v = target[c]! - got[c]!;
        if (v > bv) {
          bv = v;
          best = c;
        }
      });
      const p = take(pickFrom(B, B.byCh[best].filter((i: number) => B.q[i][6]), 1, avoid, known));
      if (p.length) out.push(p[0] as number);
      got[best]!++;
    }
    if (out.length)
      blocks.push({
        id: 'base', label: 'Baseline', mode: 'd', items: shuffle(out).map((qi) => ({ qi, mode: 'd' })),
        why: 120 - m.R.raw + ' baseline answers to go · questions from every chapter in exam proportion, so the plan can find your weak spots',
      });
  } else if (mockDue) {
    blocks.push({
      id: 'mock', label: 'Timed mock exam', mode: 'x', exam: true, items: [],
      why: '30 questions in 20 minutes, like the real one · it measures whether you keep your right answers under time pressure' +
        (every > 2 ? ' · one every ' + every + ' days at this stage' : ''),
    });
  } else {
    // 2. two weak subtopics
    weakSubs(B, m, 2).forEach((x, j) => {
      const ch = B.chapters[x.c],
        pool = (B.bySub[x.k] || []).filter((i: number) => B.q[i][6]);
      let qs = take(pickFrom(B, pool, 8, avoid, known));
      if (qs.length < 8) {
        const more = B.chapters[x.c].subs
          .map((_: any, s: number) => s)
          .filter((s: number) => s !== x.s)
          .sort((a: number, b: number) => subRate(m.R, x.c, b) - subRate(m.R, x.c, a));
        for (const s of more) {
          if (qs.length >= 8) break;
          qs = qs.concat(take(pickFrom(B, (B.bySub[subKey(x.c, s)] || []).filter((i: number) => B.q[i][6]), 8 - qs.length, avoid, known)));
        }
      }
      const sx = m.R.sub[x.k],
        r = subRate(m.R, x.c, x.s);
      if (qs.length)
        blocks.push({
          id: 'w' + j, label: ch.subs[x.s] + ' · ' + ch.name, mode: 'w', ch: x.c, sub: x.s, stopAfter: 6,
          items: qs.map((qi) => ({ qi, mode: 'w' })),
          revise: needsFirstRevision(m, x.c) ? { kind: 'first', ch: x.c, subs: [], name: ch.name } : null,
          why: (sx && sx.raw ? sx.bad + ' of ' + sx.raw + ' wrong here, ' : 'new to you, ') + 'about ' + pct(r) + ' wrong · worth about ' +
            ((B.quota[x.c] * (B.bySub[x.k] || []).length) / ch.n * r).toFixed(2) + ' exam errors · stops early after 6 right in a row',
        });
    });
    // 3. reading set while M1 is open
    if (!m.miles[1].done && left() > 4) {
      const worst = m.reading.tn >= 10 && m.reading.trapRate !== null ? ((m.pat[0].rate || 0) >= (m.pat[1].rate || 0) ? 0 : 1) : 1;
      const f = PATTERNS[worst]![1];
      const pool = B.checked.filter((i: number) => f(B.q[i]));
      const qs = take(pickFrom(B, pool, Math.min(6, left()), avoid, known));
      if (qs.length)
        blocks.push({
          id: 'read', label: 'Reading set · ' + PATTERNS[worst]![0], mode: 'g', lock: 3, items: qs.map((qi) => ({ qi, mode: 'g' })),
          why: 'the buttons wait 3 seconds: find the verb, the “non” and the absolute word before you answer' +
            (m.reading.tn ? ' · trap sentences: ' + pct(m.reading.trapRate) + ' wrong' : ''),
        });
    }
  }
  // 4. fill with new questions by exam weight
  const room = left();
  if (room > 0 && !blocks.some((b) => b.exam)) {
    const out: number[] = [];
    for (let k = 0; k < room; k++) {
      let c = 0,
        r = Math.random() * EXAM_N;
      for (; c < B.chapters.length - 1; c++) {
        r -= B.quota[c];
        if (r <= 0) break;
      }
      const p = take(pickFrom(B, B.byCh[c].filter((i: number) => B.q[i][6]), 1, avoid, known));
      if (p.length) out.push(p[0] as number);
    }
    if (out.length)
      blocks.push({ id: 'fresh', label: 'Mixed questions', mode: 'f', items: out.map((qi) => ({ qi, mode: 'f' })), why: 'spread like the exam, to keep every chapter warm' });
  }
  const total = blocks.reduce((a, b) => a + (b.exam ? EXAM_N : b.items.length), 0);
  return { blocks, N, total, mins: Math.round(blocks.reduce((a, b) => a + (b.exam ? 20 : (b.items.length * m.secs) / 60), 0)), budget };
}

/** The state of the day on Today, one at a time: resume > done > first > midday > fresh.
 *  "first" means no answer of your own yet (SIDA imports do not count), not "few answers". */
export type DayState = 'resume' | 'done' | 'first' | 'midday' | 'fresh';
export function dayState(m: any, _plan: any, live: any, gc: { mins: number; done: boolean }): DayState {
  if (live && live.ans && Object.keys(live.ans).length) return 'resume';
  if (gc.done) return 'done';
  if (!m.ev.some((e: any) => e[4] !== 'sd')) return 'first';
  if (gc.mins > 0) return 'midday';
  return 'fresh';
}
