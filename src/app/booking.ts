// The mocks behind M5 "Book the exam" (D-05, D-34, D-55). Pure: api.ts passes its rows in, the parity test passes
// random ones. The rule itself is goals.bookingMocks and goals.bookTheExam, which the simulator calls too.
import {
  BOOK_E_HI,
  BOOK_LAST,
  BOOK_MAX_ERRORS,
  BOOK_MOCK_ERRORS,
  BOOK_RULE,
  type BookingMock,
  FRESH_DAYS,
  FRESH_SHARE,
  MOCKS_PER_DAY,
  TARGET_E,
  bookingMocks,
} from '../model/engine';
import type { SessionRow, TestRow } from '../store/db';

/** Statements in a full mock. */
export const MOCK_STATEMENTS = 30;

/**
 * Every stored test as a booking mock: its day, its errors (blanks included), and n, the statements drawn. n is the
 * length of the session's list (30 for every mock the app draws; an old row may hold fewer, and bookTheExam then
 * leaves it out). A test whose session is marked abandoned is left out (D-34). `fresh` and `missedSubs` come along
 * (ruling #9).
 */
export function appBookingMocks(tests: TestRow[], sessions: SessionRow[], dayAt: (ts: number) => string): BookingMock[] {
  const byId = new Map(sessions.map((s) => [s.id, s]));
  return bookingMocks(
    tests.map((t) => {
      const s = byId.get(t.id);
      const qids = s && Array.isArray(s.qids) ? (s.qids as unknown[]) : null;
      return {
        day: typeof t.date === 'number' ? dayAt(t.date) : String(t.date),
        n: qids ? qids.length : MOCK_STATEMENTS,
        errors: t.errors,
        // ruling #9: a row without `fresh` (before v0.6.0) counts as fresh; missedSubs feed the repeated-rule advice
        ...(typeof t.fresh === 'boolean' ? { fresh: t.fresh } : {}),
        ...(Array.isArray(t.missedSubs) ? { missedSubs: t.missedSubs as string[] } : {}),
        // a paper sheet imported from the old app (legacy.ts) is history, not a mock taken here: never a booking mock (V5)
        abandoned: !!s?.abandoned || t.imported === true,
      };
    }),
  );
}

/** What a handed-in mock stores besides its errors (D-56): whether it was fresh, and the subtopics it missed. */
export interface MockFacts {
  /** At least FRESH_SHARE of its statements were not answered in the FRESH_DAYS before it. Rows without it count as fresh. */
  fresh: boolean;
  /** The `chapter:subtopic` keys of its wrong and blank statements, each once, in exam order. */
  missedSubs: string[];
}

/**
 * The facts of one mock. right[i]: 1 right, 0 wrong, null blank. answeredBefore(q): answered in the FRESH_DAYS before the
 * mock started. keyOf(q): the statement's subtopic key, or undefined for a statement the engine does not know.
 */
export function mockFacts(qids: string[], right: (0 | 1 | null)[], answeredBefore: (q: string) => boolean, keyOf: (q: string) => string | undefined): MockFacts {
  const unseen = qids.filter((q) => !answeredBefore(q)).length;
  const missed: string[] = [];
  qids.forEach((q, i) => {
    if (right[i] === 1) return;
    const k = keyOf(q);
    if (k !== undefined && !missed.includes(k)) missed.push(k);
  });
  return { fresh: qids.length > 0 && unseen / qids.length >= FRESH_SHARE, missedSubs: missed };
}

/**
 * U-12: the numbers of the M5 "Book the exam" rule (D-05, ruling #9), from the constants bookTheExam itself reads, so
 * the milestone line ("Next: 3 mocks in a row, on 3 different days, with 2 errors or fewer, and none of your last 5
 * above 5 errors.") is filled from the rule and never drifts from it. Render with t('review.move.book', BOOK_RULE_TEXT)
 * or its own key; `fresh` and `repeatAdvice` say which parts of ruling #9 apply.
 */
export interface BookRuleText {
  /** the last N full mocks that must each pass */
  mocks: number;
  /** errors at most in each of them */
  maxErrors: number;
  /** on this many different days */
  days: number;
  /** each of them fresh (FRESH_SHARE unseen in the FRESH_DAYS before) */
  fresh: boolean;
  freshShare: number;
  freshDays: number;
  /** none of the last `lastN` full mocks above `worstMax` errors */
  lastN: number;
  worstMax: number;
  /** expected errors at most, and the top of their range at most */
  eMax: number;
  eHiMax: number;
  /** mocks a day that count (ruling #10) */
  perDay: number;
  /** "no rule missed in 2 of the last 5 mocks" is advice on M5, not a condition (D-66) */
  repeatAdvice: boolean;
}
export const BOOK_RULE_TEXT: BookRuleText = {
  mocks: 3,
  maxErrors: BOOK_MOCK_ERRORS,
  days: 3,
  fresh: BOOK_RULE.fresh,
  freshShare: FRESH_SHARE,
  freshDays: FRESH_DAYS,
  lastN: BOOK_LAST,
  worstMax: BOOK_MAX_ERRORS,
  eMax: TARGET_E,
  eHiMax: BOOK_E_HI,
  perDay: MOCKS_PER_DAY,
  repeatAdvice: !BOOK_RULE.repeat,
};
