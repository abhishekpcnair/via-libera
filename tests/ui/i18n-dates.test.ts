// w4-r2 B1 (UI-SPEC 7, D-51): Italian dates carry the right article. "l'8", "l'11" (elided), "il 1°", "il 12";
// "dell'8", "dell'11", "del 1°", "del 12". Every Italian string that puts an article before a date uses the helper.
import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import itDict from '../../src/i18n/it.json';
import { fmtDate, itDateWithArticle, tIn } from '../../src/i18n/t';

const d = (day: number, month = 3) => `2027-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

describe('Italian dates with their article', () => {
  it('writes the first of the month as 1°, other days as numbers', () => {
    expect(fmtDate(d(1), 'it')).toBe('1° marzo');
    expect(fmtDate(d(8), 'it')).toBe('8 marzo');
    expect(fmtDate(d(11), 'it')).toBe('11 marzo');
    expect(fmtDate(d(12), 'it')).toBe('12 marzo');
    expect(fmtDate(d(1), 'en')).toBe('1 March');
    expect(fmtDate(d(10), 'it')).toBe('10 marzo');
    expect(fmtDate(d(21), 'it')).toBe('21 marzo');
  });

  it('elides the article before 8 and 11 only (days 1, 8, 11, 12)', () => {
    const cases: [number, string, string, string][] = [
      [1, 'il 1° marzo', 'del 1° marzo', 'dal 1° marzo'],
      [8, "l'8 marzo", "dell'8 marzo", "dall'8 marzo"],
      [11, "l'11 marzo", "dell'11 marzo", "dall'11 marzo"],
      [12, 'il 12 marzo', 'del 12 marzo', 'dal 12 marzo'],
      [18, 'il 18 marzo', 'del 18 marzo', 'dal 18 marzo'],
      [28, 'il 28 marzo', 'del 28 marzo', 'dal 28 marzo'],
    ];
    for (const [day, il, del, dal] of cases) {
      expect(itDateWithArticle('il', fmtDate(d(day), 'it'))).toBe(il);
      expect(itDateWithArticle('del', fmtDate(d(day), 'it'))).toBe(del);
      expect(itDateWithArticle('dal', fmtDate(d(day), 'it'))).toBe(dal);
    }
    // a date that may not break across lines keeps its no-break space
    expect(itDateWithArticle('il', '11 marzo')).toBe("l'11 marzo");
  });

  it('every goal, pace and restore string uses it', () => {
    const at = (day: number) => fmtDate(d(day), 'it');
    expect(tIn('it', 'review.goal.behind', { minutes: 30, date: at(11) })).toBe("Con 30 minuti al giorno probabilmente non avrai il tempo di prepararti entro l'11 marzo.");
    expect(tIn('it', 'review.goal.behind', { minutes: 30, date: at(1) })).toBe('Con 30 minuti al giorno probabilmente non avrai il tempo di prepararti entro il 1° marzo.');
    expect(tIn('it', 'review.goal.tight', { minutes: 60, date: at(8) })).toMatch(/^Per l'8 marzo i tempi sono stretti\./);
    expect(tIn('it', 'review.goal.onTrack', { date: at(11) })).toBe("La tua data, l'11 marzo, sembra raggiungibile.");
    expect(tIn('it', 'review.goal.noDate', { lo: fmtDate(d(31, 12), 'it'), hi: at(11) })).toBe("Con questo ritmo l'esame sarà alla tua portata tra il 31 dicembre e l'11 marzo.");
    expect(tIn('it', 'review.goal.noDateGuess', { minutes: 30, hi: at(11) })).toBe(
      "Una data d'esame dall'11 marzo in poi sembra raggiungibile con 30 minuti al giorno. La stima si restringe man mano che studi.",
    );
    expect(tIn('it', 'review.goal.noDateGuessEarliest', { lo: at(8) })).toBe("Al più presto l'8 marzo.");
    expect(tIn('it', 'first-run.result.goalNoDate', { minutes: 30, to: at(12) })).toBe(
      "Una data d'esame dal 12 marzo in poi sembra raggiungibile con 30 minuti al giorno. La stima si restringe man mano che studi.",
    );
    expect(tIn('it', 'first-run.result.goalNoDateEarliest', { from: at(1) })).toBe('Al più presto il 1° marzo.');
    expect(tIn('it', 'review.goal.noDateBy', { hi: at(8) })).toBe("Con questo ritmo l'esame sarà alla tua portata verso l'8 marzo.");
    expect(tIn('it', 'review.goal.noDateByGuess', { hi: at(1) })).toBe("Con questo ritmo l'esame potrebbe essere alla tua portata verso il 1° marzo.");
    expect(tIn('it', 'review.goal.move', { date: at(11) })).toBe("Chiedi di spostare l'esame verso l'11 marzo");
    expect(tIn('it', 'daily.pace', { planned: 30, studied: 12, date: at(8) })).toMatch(/l'esame sarà alla tua portata verso l'8 marzo\.$/);
    expect(tIn('it', 'settings.restore.summary', { count: 412, date: at(11) })).toBe("Questa copia contiene 412 risposte, l'ultima dell'11 marzo.");
    expect(tIn('it', 'settings.restore.summary', { count: 1, date: at(8) })).toBe("Questa copia contiene 1 risposta, dell'8 marzo.");
    // English is untouched
    expect(tIn('en', 'review.goal.move', { date: fmtDate(d(11), 'en') })).toBe('Ask to move your exam to about 11 March');
  });

  it('no Italian string writes a bare article before a date placeholder', () => {
    const bare = Object.entries(itDict).filter(([, v]) => /\b(il|del|al|dal|nel|sul|entro il|verso il) \{\w+\}/.test(v));
    expect(bare).toEqual([]);
    // the article form is Italian only
    expect(Object.entries(en).filter(([, v]) => /\{\w+:\w+\}/.test(v))).toEqual([]);
  });
});
