/* eslint-disable @typescript-eslint/no-explicit-any */
// v0.2 learning engine facade (pure TS, no DOM). The store calls these; the UI reads views, never replay or buildPlan.
import { applyEvent, DEFAULT_OPTS, replay, type EngineOpts, type EngineState, type PredictHook } from './ability';
import { nextCheckItem } from './checkdraw';
import { expected, expectedMid, type ERange } from './expected';
import {
  dailyTarget, effectiveMinutes, hoursNeeded, learningCurve, paceLow, planGoal, studyDays, type GoalStatus, type HoursRange,
} from './goals';
import { engineBank, type EngineBank, type Priors } from './priors';
import { buildPlan, meanSeconds, type Plan, type PlanCtx } from './select';
import { dayOf, type Clock, type Ev, type Qid, type Rng } from './types';

export * from './types';
export * from './priors';
export * from './ability';
export * from './fsrs';
export * from './expected';
export * from './select';
export * from './goals';
export * from './checkdraw';

/** The engine that built a stored plan; a plan from another version is rebuilt on the day of the update (D-21, D-55;
 *  v0.9.0: the repeated-rules step and block of ruling #7; v0.9.1: imported paper answers, the learner's recall
 *  weight, imported answers toward the first mock). */
export const ENGINE_VERSION = 'v0.9.1';

export interface GoalPrefs {
  minutes: number;
  examDate?: string | null;
}
export interface Engine {
  eb: EngineBank;
  opts: EngineOpts;
  /** `onPredict` (Stats, D-72): the engine's guess before each answer; it changes nothing in the state. */
  replay(evs: Ev[], clock: Pick<Clock, 'tzOffsetMin'>, onPredict?: PredictHook): EngineState;
  answer(st: EngineState, ev: Ev, clock: Pick<Clock, 'tzOffsetMin'>): EngineState;
  plan(st: EngineState, ctx: PlanCtx, clock: Clock, rng?: Rng): Plan;
  expected(st: EngineState, clock: Clock, rng: Rng, n?: number): ERange;
  goal(st: EngineState, prefs: GoalPrefs, clock: Clock, rng: Rng): { status: GoalStatus; hours: HoursRange; E: ERange; effective: number; paceLow: number; target: { answers: number; minutes: number } };
  nextCheckItem(st: EngineState, asked: Qid[], rng: Rng, available?: (q: Qid) => boolean): Qid | null;
}

export function createEngine(bank: any, priors: Priors | null, opts: EngineOpts = DEFAULT_OPTS): Engine {
  const eb = engineBank(bank, priors),
    hook = (st: EngineState, now: number) => expectedMid(eb, st, now);
  return {
    eb,
    opts,
    replay: (evs, clock, onPredict) => replay(eb, evs, clock, opts, hook, onPredict),
    answer: (st, ev, clock) => applyEvent(st, eb, ev, clock, hook),
    // The fitted learning-rate scale (goals.rateScale) is not passed here. The gates ran on buildPlan with rate 1; with
    // the scale on, the gain over the ported planner fell from 0.41 to 0.23 errors on the held-out learners
    // (docs/test-reports/engine-audit.md). A caller can still pass ctx.rate for the ablation.
    plan: (st, ctx, clock, rng) => buildPlan(eb, st, ctx, clock, rng),
    expected: (st, clock, rng, n) => expected(eb, st, clock, rng, n),
    goal: (st, prefs, clock, rng) => {
      const minutes = Number.isFinite(prefs.minutes) ? Math.max(0, prefs.minutes) : 0,
        today = dayOf(clock.now, clock),
        E = expected(eb, st, clock, rng),
        curve = learningCurve(st.series, studyDays(st.days).length),
        secs = meanSeconds(eb, st),
        hours = hoursNeeded(E, curve, secs),
        effective = effectiveMinutes(st.days, today, minutes),
        low = paceLow(st.days, today, minutes);
      const act = Object.keys(st.days)
        .filter((d) => d < today)
        .sort()
        .map((d) => st.days[d]!.ms / 60000);
      return {
        status: planGoal({ today, examDate: prefs.examDate ?? null, minutes, effective, paceLow: low, hours }),
        hours, E, effective, paceLow: low, target: dailyTarget(act, minutes, secs),
      };
    },
    nextCheckItem: (st, asked, rng, available) => nextCheckItem(eb, st.a, asked, rng, available),
  };
}
