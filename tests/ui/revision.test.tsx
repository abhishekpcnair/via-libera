// @vitest-environment happy-dom
// Rules for this topic (UI-SPEC 5.13, US-22), the safe HTML of the notes, and the words of a statement (US-13).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ getRules: vi.fn() }));
vi.mock('../../src/app/api', async (orig) => {
  const real = await orig<typeof import('../../src/app/api')>();
  return {
    ...real,
    getRules: h.getRules,
    api: { subscribe: () => () => undefined, version: () => 0, topicName: () => 'Precedenza' },
  };
});

import { getNotes, wordUnits } from '../../src/app/api';
import { setLang } from '../../src/i18n/t';
import { Revision } from '../../src/ui/screens/Revision';
import { TopicName } from '../../src/ui/screens/reviewShared';
import { WordSheet } from '../../src/ui/session/WordSheet';
import { SafeHtml } from '../../src/ui/shared/SafeHtml';

beforeEach(() => {
  setLang('it');
  history.replaceState(null, '', '#/revision/4');
});
afterEach(cleanup);

describe('Rules for this topic', () => {
  it('marks the Italian part of an English chapter name (G5)', () => {
    setLang('en');
    const { container } = render(<TopicName name="Right-of-way signs (Segnali di precedenza)" />);
    expect(container.textContent).toBe('Right-of-way signs (Segnali di precedenza)');
    expect(screen.getByText('Segnali di precedenza').getAttribute('lang')).toBe('it');
    setLang('it');
  });

  it('shows one rule per card, "n di m", Avanti, then Fatto', async () => {
    h.getRules.mockResolvedValue([
      { title: 'Prima regola', html: '<p>Uno</p>' },
      { title: 'Seconda regola', html: '<ul><li>Due</li></ul>' },
    ]);
    render(<Revision />);
    expect(await screen.findByRole('heading', { level: 2, name: 'Prima regola' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Precedenza' })).toBeTruthy();
    // the chapter name is marked as Italian (G5)
    expect(screen.getByText('Precedenza').getAttribute('lang')).toBe('it');
    expect(screen.getByText('1 di 2')).toBeTruthy();
    expect(screen.getByText(/^Regola scritta per questa app\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Avanti' }));
    const second = screen.getByRole('heading', { level: 2, name: 'Seconda regola' });
    expect(document.activeElement).toBe(second);
    expect(screen.getByText('2 di 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Fatto' }));
    expect(location.hash).toBe('#/progress');
  });

  it('a chapter with no notes goes to Progress, never to an empty page', async () => {
    h.getRules.mockResolvedValue([]);
    render(<Revision />);
    await vi.waitFor(() => expect(location.hash).toBe('#/progress'));
  });

  it('loads the English notes in English (US-22, DEF-21)', async () => {
    const notes = { rules: [{ title: 'Right of way', html: '<p>Give way.</p>', ch: [4] }], words: [], reading: '' };
    const asked: string[] = [];
    const fetchMock = vi.fn(async (url: string) => {
      asked.push(url);
      const body = url.endsWith('lang/en/why.json') ? {} : url.endsWith('lang/en/notes.json') ? notes : null;
      return body ? new Response(JSON.stringify(body), { status: 200 }) : new Response('', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      setLang('en');
      expect(await getNotes()).toEqual(notes);
      expect(asked.some((u) => u.endsWith('lang/en/notes.json'))).toBe(true);
      // no Italian notes in English (the EN pack reads only lang/it/rules.json, for the rule names in brackets, D-84)
      expect(asked.some((u) => u.includes('lang/it/') && !u.endsWith('lang/it/rules.json'))).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('SafeHtml', () => {
  it('keeps the simple tags and drops scripts, attributes and unknown tags', () => {
    const { container } = render(<SafeHtml html={'<p onclick="x()">a <b>b</b><script>bad()</script><a href="http://x">c</a></p>'} />);
    expect(container.innerHTML).toBe('<p>a <b>b</b>c</p>');
  });
});

describe('wordUnits', () => {
  it('gives the text back, marks trap words, and looks words up without the article', () => {
    const text = "E' sempre vietato superare l'incrocio a 50 km/h";
    const units = wordUnits(text);
    expect(units.map((u) => u.t).join('')).toBe(text);
    expect(units.filter((u) => u.mark).map((u) => u.key)).toEqual(['sempre']);
    expect(units.map((u) => u.key).filter(Boolean)).toEqual(['è', 'sempre', 'vietato', 'superare', 'incrocio', 'a', 'km', 'h']);
  });
});

describe('Trap-word help in the word sheet', () => {
  it('reads in the interface language; the examples stay Italian statements', () => {
    setLang('en');
    const help = {
      word: 'non',
      meaning: null,
      trap: { does: 'Not. It flips the meaning.', vero: 'La carreggiata non comprende i marciapiedi', falso: 'La strada non comprende i marciapiedi', rate: null, end: 'The word is not enough: read the whole statement.' },
      saved: false,
    };
    const { container } = render(<WordSheet help={help} qid="q1" onClose={() => undefined} />);
    const does = screen.getByText('Not. It flips the meaning.');
    expect(does.closest('[lang]')?.getAttribute('lang')).toBe('en');
    expect(screen.getByText('La strada non comprende i marciapiedi').getAttribute('lang')).toBe('it');
    expect(container.querySelector('h2')?.getAttribute('lang')).toBe('it');
  });
});
