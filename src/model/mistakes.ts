/* eslint-disable @typescript-eslint/no-explicit-any */
// Mistakes: every question ever answered wrong, plus every card of the deck, with its place on the review ladder.
import { LADDER, SOURCE_W, TAG_SOURCE, subKey, type Bank } from './bank';
import { daysBetween, lday } from './util';

export function buildMistakes(B: Bank, ev: any[], cards: any[], prefs: any, now: number): { items: any[]; byQi: Record<string, any> } {
  const per: Record<string, any[]> = {}; // qi -> log answers
  for (const e of ev) {
    const qi = B.byQid[e[0]];
    if (qi === undefined) continue;
    (per[qi] || (per[qi] = [])).push(e);
  }
  const noon = (d: string) => Date.parse(d + 'T12:00:00');
  // last 3 fresh answers per subtopic: all right means an old SIDA error there is fixed
  const subLast: Record<string, any[]> = {};
  ev.filter((e) => e[4] !== 'sd')
    .sort((a, b) => a[5] - b[5])
    .forEach((e) => {
      const qi = B.byQid[e[0]];
      if (qi === undefined) return;
      const k = subKey(B.q[qi][0], B.q[qi][4]);
      (subLast[k] || (subLast[k] = [])).push(e);
    });
  // a card's own history: wrong on the day it was added, right on each of its correctDays
  const cardHist = (cs: any[]) => {
    const out: any[] = [];
    cs.forEach((c) => {
      const d0 = c.added || '2026-09-01';
      out.push([null, 0, 0, 0, 'c', noon(d0) - 1]);
      (c.correctDays || []).forEach((d: string) => {
        if (d >= d0) out.push([null, 1, 0, 0, 'c', noon(d)]);
      });
    });
    return out;
  };
  const mk = (qi: number, cs: any[]): any => {
    const h: any[] = ((qi >= 0 && per[qi]) || []).concat(cardHist(cs)).sort((a: any, b: any) => a[5] - b[5]);
    const wrongs = h.filter((e) => !e[1]);
    if (!wrongs.length) return null;
    let streak = 0;
    const okDays = new Set<string>();
    for (let i = h.length - 1; i >= 0; i--) {
      if (!h[i][1]) break;
      streak++;
      okDays.add(lday(h[i][5]));
    }
    const days = Array.from(okDays).sort(),
      lastTs = h[h.length - 1][5];
    const span = days.length ? daysBetween(days[0] as string, days[days.length - 1] as string) : 0;
    let learned = days.length >= 2 && span >= 3; // right on two days at least 3 days apart, nothing wrong since
    // a mistake known only from the SIDA import is checked once: right once here, or the last 3 answers on its rule right, closes it
    const sidaOnly = !cs.length && wrongs.every((e) => e[4] === 'sd');
    let check = false;
    if (sidaOnly && qi >= 0) {
      const lw = wrongs[wrongs.length - 1][5],
        sl = (subLast[subKey(B.q[qi][0], B.q[qi][4])] || []).filter((e) => e[5] > lw).slice(-3);
      if (h.some((e) => e[5] > lw && e[1] && e[4] !== 'sd') || (sl.length >= 3 && sl.every((e) => e[1]))) learned = true;
      else check = true;
    }
    const due = lday(lastTs + (learned ? 30 : (LADDER[Math.min(days.length, 3)] as number)) * 864e5);
    const lastWrong = wrongs[wrongs.length - 1],
      card = cs[0] || null;
    const fromLog = wrongs.filter((e) => e[0]);
    // "sd": imported SIDA mocks
    const source = card
      ? TAG_SOURCE(card.test)
      : fromLog.some((e) => e[4] === 'sd')
        ? 'SIDA'
        : fromLog.some((e) => e[4] === 'x')
          ? 'mock'
          : 'practice';
    const qid = qi >= 0 ? B.q[qi][5] : null;
    const tags = (
      (card && card.tag && card.tag !== '?' ? card.tag : '') ||
      (qid && prefs.tags ? prefs.tags[qid] : '') ||
      (lastWrong[3] === 1 ? 'D' : '') ||
      ''
    )
      .split(',')
      .filter(Boolean);
    let pAgain = [0.6, 0.35, 0.2, 0.1][Math.min(days.length, 3)] as number;
    if (days.length && daysBetween(days[days.length - 1] as string, lday(now)) > 14) pAgain += 0.1;
    const risk = pAgain * (SOURCE_W[source] || 1) * (tags.some((t: string) => t === 'L' || t === 'D') ? 1.2 : 1);
    return {
      qi, card, cards: cs, times: wrongs.length, streak, okDays: days.length, closed: learned, check, due, lastTs, lastWrong, source, tags, risk,
      ch: qi >= 0 ? B.q[qi][0] : card && card.ch >= 0 ? card.ch : -1,
      sub: qi >= 0 ? B.q[qi][4] : card && card.sub >= 0 ? card.sub : -1,
    };
  };
  const items: any[] = [],
    byQi: Record<string, any> = {},
    linked: Record<string, any[]> = {};
  cards.forEach((c) => {
    if (c.answer === '?') return;
    const qi = c.qid && B.byQid[c.qid] !== undefined ? B.byQid[c.qid] : -1;
    if (qi >= 0) (linked[qi] || (linked[qi] = [])).push(c);
    else {
      const it = mk(-1, [c]);
      if (it) items.push(it);
    }
  });
  for (const qi in linked) {
    const it = mk(+qi, linked[qi]!);
    if (it) {
      items.push(it);
      byQi[qi] = it;
    }
  }
  for (const qi in per) {
    if (byQi[qi]) continue;
    const it = mk(+qi, []);
    if (it) {
      items.push(it);
      byQi[qi] = it;
    }
  }
  return { items, byQi };
}
