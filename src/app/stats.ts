// Stats facade (D-72, docs/stories/stats-and-back.md section 5): getStats() for the Stats screen. It reads the same
// facade views as Today, Mistakes and Progress (so the counts are the same), plus statsSource() for the engine state,
// E of the day, the answer log and the engine's guesses before each answer. Nothing here is stored but the daily
// snapshot, which api.ts writes when E of a day is first worked out.
import { STUDY_DAY_MS, addDay, daysFrom, errorDist, subSkill } from '../model/engine';
import {
  CALIBRATION_GATE,
  FEW_ANSWERS,
  calibration,
  dayRows,
  errorsRange,
  howSure,
  lastDays,
  medianOf,
  of10,
  passOf10,
  readSnapshots,
  seriesRows,
  weekRows,
} from '../model/stats';
import { api, statsSource } from './api';
import { type StatsChapter, type StatsPlanRow, type StatsView, plannedReviews } from './statsView';

export type * from './statsView';

/** Check answers before the page shows anything but its one card (as the Result, D-04). */
export const STATS_CHECK_MIN = 25;
/** M-09 (UX, D-82): a topic shows its estimate only from this many of the learner's own answers (outside the reviews).
 *  Under it the estimate is mostly the prior, so the row says "Too few answers yet". The same 20 answers a topic
 *  needs for the "All topics" stop. */
export const TOPIC_OWN_MIN = 20;
const REVIEW = new Set(['r', 's', 'k']);

export async function getStats(): Promise<StatsView> {
  const [today, mistakes] = await Promise.all([api.getToday(), api.getMistakes()]);
  const src = statsSource();
  const { eb, st, E, prefs } = src;
  const day = src.day;
  const ready = st.checkN >= STATS_CHECK_MIN || prefs.checkState === 'done';

  // (S2) the value of the day, as Result and Progress read it
  const er = errorsRange(E.mid, errorDist(E.pw, eb.quota));
  const pass = passOf10(E.pass, E.passLo ?? E.pass, E.passHi ?? E.pass);
  const active = Object.keys(st.days).sort();
  const firstEstimate = active.length > 0 && active.every((d) => d >= day);
  const snaps = readSnapshots(src.snapshots);
  const snapDays = Object.keys(snaps).sort();
  const series = seriesRows(active, st.series, { day, mid: E.mid, lo: er.lo, hi: er.hi }, snaps, src.mocks);

  // (S3) practice
  // m-10: the axes start at the first answer day, not weeks before it
  let firstTs = Infinity;
  for (const e of src.events) if (e.ts < firstTs) firstTs = e.ts;
  const firstDay = Number.isFinite(firstTs) ? src.dayAt(firstTs) : day;
  const days56 = dayRows(src.events as never, lastDays(day, 56, addDay), src.dayAt).filter((d) => d.day >= firstDay);
  const days28 = days56.slice(-28);
  const study = days28.filter((d) => (st.days[d.day]?.ms ?? 0) >= STUDY_DAY_MS);
  const weeks = weekRows(days56, 8);

  // (S4) topics and rules: answers outside the reviews, as Progress counts them
  const perCh = new Array<number>(eb.chapters).fill(0);
  const perSub = new Map<string, number>();
  for (const e of src.events) {
    if (REVIEW.has(e.mode)) continue;
    const i = eb.idx.get(e.qid);
    if (i === undefined) continue;
    perCh[eb.ch[i]!]!++;
    perSub.set(eb.key[i]!, (perSub.get(eb.key[i]!) ?? 0) + 1);
  }
  const subsOf = new Map<number, string[]>();
  for (const key of eb.bySub.keys()) {
    const c = eb.ch[eb.bySub.get(key)![0]!]!;
    subsOf.set(c, [...(subsOf.get(c) ?? []), key]);
  }
  const chapters: StatsChapter[] = Array.from({ length: eb.chapters }, (_, c) => {
    const pw = E.pw[c] ?? 0.5;
    const r = of10(1 - pw, 1 - (E.pwHi?.[c] ?? pw), 1 - (E.pwLo?.[c] ?? pw));
    const answers = perCh[c] ?? 0;
    const rules = (subsOf.get(c) ?? []).map((key) => {
      // held with E for the day (D-78), so a rule's range never moves under its topic's; live before the check
      const h = src.subs?.[key];
      const k = h ? { p: h[0], lo: h[1], hi: h[2] } : subSkill(st.a, eb, key, st.opts);
      const n = perSub.get(key) ?? 0;
      const rr = of10(k.p, k.lo, k.hi);
      return { key, name: src.ruleName(key).name, answers: n, of10: rr, sure: howSure(rr, n), wrong: 1 - k.p };
    });
    const own = answers >= TOPIC_OWN_MIN;
    // a topic with too few own answers shows no estimate, and nor do its rules (M-09)
    const judged = rules.filter((x) => own && x.answers >= FEW_ANSWERS).sort((a, b) => b.wrong - a.wrong || b.answers - a.answers);
    return {
      chapter: c,
      name: src.topicName(c),
      weight: Math.round(eb.quota[c] ?? 0),
      answers,
      of10: r,
      sure: own ? howSure(r, answers) : ('few' as const),
      rules: judged.map(({ wrong: _w, ...x }) => x),
      fewRules: rules.length - judged.length,
      cost: (eb.quota[c] ?? 0) * pw,
    };
  })
    .sort((a, b) => b.cost - a.cost || a.chapter - b.chapter)
    .map(({ cost: _c, ...x }) => x);

  // (S5) mistakes, from the Mistakes view
  const rows = mistakes.groups.flatMap((g) => g.rows);
  const next = lastDays(addDay(day, 6), 7, addDay);
  const dueNext7 = next.map((d, k) => rows.filter((r) => (k === 0 ? r.due <= d : r.due === d)).length);
  const openSeries = snapDays.map((d) => ({ day: d, open: snaps[d]!.open }));

  // (S6) mocks, newest first, with what the app expected that day
  const mocks = src.mocks
    .slice()
    .reverse()
    .map((m) => ({ id: m.id, day: m.day, errors: m.errors, expected: snaps[m.day] ? Math.round(snaps[m.day]!.mid) : null }));
  const last5 = src.mocks.slice(-5);

  // (S7) how today's plan was picked
  const lastMock = src.mocks[src.mocks.length - 1];
  const daysSinceMock = lastMock ? daysFrom(lastMock.day, day) : null;
  const missK = new Map<string, number>();
  for (const m of src.counted.slice(-5)) for (const k of new Set(m.missedSubs)) missK.set(k, (missK.get(k) ?? 0) + 1);
  const repeatK = missK.size ? Math.max(...missK.values()) : null;
  const byCh = new Map(chapters.map((c) => [c.chapter, c]));
  const plan: StatsPlanRow[] = today.steps.map((s) => {
    const ch = s.chapter !== null ? byCh.get(s.chapter) : undefined;
    const share = s.reason === 'shareTop' || s.reason === 'shareRank' || s.reason === 'share';
    return {
      step: s,
      reason: s.reason,
      weight: share && ch ? ch.weight : null,
      miss: share && ch ? 10 - ch.of10.mid : null,
      answersHere: s.reason === 'explore' && s.chapter !== null ? (perCh[s.chapter] ?? 0) : null,
      dueCount: s.reason === 'due' ? mistakes.dueToday : null,
      daysSinceMock: s.reason === 'mock' ? daysSinceMock : null,
      repeatK: s.reason === 'repeat' ? repeatK : null,
    };
  });

  return {
    ready,
    checkAnswers: st.checkN,
    answers: src.predN,
    firstEstimate,
    firstAnswers: st.n,
    today: { mid: er.mid, lo: er.lo, hi: er.hi, pass: pass.n, passLo: pass.lo, passHi: pass.hi, passTop: pass.top, passBottom: pass.bottom },
    series,
    bandSince: snapDays[0] ?? null,
    days: days28,
    studyDays28: study.length,
    medianMinutes: medianOf(study.map((d) => Math.max(1, Math.round((st.days[d.day]?.ms ?? 0) / 60000)))),
    weeks,
    chapters,
    mistakes: {
      open: rows.length,
      closed: mistakes.learned,
      dueToday: mistakes.dueToday,
      planned: plannedReviews(today.steps),
      days: next,
      dueNext7,
      week: dueNext7.slice(1).reduce((a, b) => a + b, 0),
      openSeries,
    },
    mocks,
    mocksPassed5: last5.filter((m) => m.errors <= 3).length,
    mocksLast5: last5.length,
    plan,
    planDone: today.done,
    minutes: prefs.minutes,
    calibration: calibration(src.preds as { p: number; ok: boolean }[], src.predN),
    calibrationGate: CALIBRATION_GATE,
  };
}
