// The mocks behind M5 "Book the exam" (D-05, D-34, D-55). Pure: api.ts passes its rows in, the parity test passes
// random ones. The rule itself is goals.bookingMocks and goals.bookTheExam, which the simulator calls too.
import { type BookingMock, bookingMocks } from '../model/engine';
import type { SessionRow, TestRow } from '../store/db';

/** Statements in a full mock. */
export const MOCK_STATEMENTS = 30;

/**
 * Every stored test as a booking mock: its day, its errors (blanks included), and n, the statements drawn. n is the
 * length of the session's list (30 for every mock the app draws; an old row may hold fewer, and bookTheExam then
 * leaves it out). A test whose session is marked abandoned is left out (D-34).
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
        abandoned: !!s?.abandoned,
      };
    }),
  );
}
