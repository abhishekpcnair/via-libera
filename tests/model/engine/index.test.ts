import { describe, expect, it } from 'vitest';
import { createEngine, ENGINE_VERSION, seededRng, type Ev } from '../../../src/model/engine';
import { bank, clockAt, DAY, ev, priors, T0, TZ } from './fixture';

describe('engine facade', () => {
  const eng = createEngine(bank, priors);
  it('answer() one at a time equals replay()', () => {
    const r = seededRng(7),
      evs: Ev[] = [];
    let t = T0;
    for (let k = 0; k < 150; k++) evs.push(ev(eng.eb.qid[Math.floor(r() * eng.eb.n)]!, r() < 0.7 ? 1 : 0, (t += 0.05 * DAY), k < 60 ? 'c' : 'w'));
    let st = eng.replay([], TZ);
    for (const e of evs) st = eng.answer(st, e, TZ);
    const rep = eng.replay(evs, TZ);
    expect(rep.a).toEqual(st.a);
    expect(rep.series).toEqual(st.series);
  });
  it('goal() returns a status, hours, E and a daily target; plan() returns blocks', () => {
    const st = eng.replay([], TZ),
      c = clockAt(T0),
      g = eng.goal(st, { minutes: 30, examDate: '2027-01-20' }, c, seededRng(1));
    expect(['unreachable', 'onTrack']).toContain(g.status.kind);
    expect(g.E.mid).toBeGreaterThan(0);
    expect(g.target.minutes).toBeLessThanOrEqual(30);
    expect(eng.plan(st, { minutes: 30, checkState: 'none' }, c).blocks[0]!.reason).toBe('check');
    expect(ENGINE_VERSION).toMatch(/^v\d/);
  });
});
