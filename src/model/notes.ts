/* eslint-disable @typescript-eslint/no-explicit-any */
// Rule notes: only the ones about this topic, not every note of the chapter.
// notes: the content file {rules:[{title, html, ch:[…]}], words, reading}. The app kept it in a global; here it is a parameter.

export const NOTE_STOP = new Set([
  'segna', 'strad', 'veico', 'condu', 'della', 'delle', 'degli', 'quand', 'sempr', 'senza', 'verso', 'dopo', 'prima', 'quest', 'quell',
  'their', 'about', 'there', 'which', 'before', 'sente', 'never', 'every', 'alway',
]);
/** Word stems (first 5 letters, accents dropped, 4+ letter words, stop stems out). */
export const stems = (t: any): string[] => [
  ...new Set(
    String(t || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4)
      .map((w) => w.slice(0, 5))
      .filter((w) => !NOTE_STOP.has(w)),
  ),
];

/** ch: chapter; subNames: the subtopics in question. Returns {hit, other}. */
export function notesFor(notes: any, ch: number, subNames: string[]): { hit: any[]; other: any[] } {
  const ks = stems(subNames.join(' ')),
    hit: { r: any; sc: number }[] = [],
    other: { r: any; sc: number }[] = [];
  ((notes && notes.rules) || []).forEach((r: any) => {
    const tt = new Set(stems(r.title)),
      bb = new Set(stems(r.html.replace(/<[^>]+>/g, ' ')));
    const t = ks.filter((k) => tt.has(k)).length,
      b = ks.filter((k) => bb.has(k)).length,
      inCh = r.ch.indexOf(ch) > -1;
    // a hit must share a word with the subtopic in its title, so "Your note: <title>" is always about the question;
    // notes that only mention it in the body stay with the chapter's other notes
    if (ks.length && t) hit.push({ r, sc: 3 * t + b });
    else if (inCh) other.push({ r, sc: 0 });
  });
  hit.sort((a, b) => b.sc - a.sc);
  return { hit: hit.map((x) => x.r), other: other.map((x) => x.r) };
}

/** Lines that quote an old mock question about a picture are dropped (the picture is not here); the mock code is cut. */
export const noteHtml = (html: string): string =>
  html
    .replace(/<(p|li)>((?:(?!<\/\1>).)*)<\/\1>/g, (all, _tag, inner) =>
      /raffigurat|figur|\bsign was\b/i.test(inner.replace(/<[^>]+>/g, '')) && /→\s*[A-Z]\d{1,2}\b/.test(inner) ? '' : all,
    )
    .replace(/→\s*([A-Z]\d{1,2}):\s*/g, 'Past mock: ')
    .replace(/\s*\((?:you missed this[^)]*?)\bin [A-Z]\d{1,2} alone\)/g, ' (you missed this often)');
