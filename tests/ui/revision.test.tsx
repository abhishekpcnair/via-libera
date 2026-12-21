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
import { SafeHtml } from '../../src/ui/shared/SafeHtml';

beforeEach(() => {
  setLang('it');
  history.replaceState(null, '', '#/revision/4');
});
afterEach(cleanup);

describe('Rules for this topic', () => {
  it('shows one rule per card, "n di m", Avanti, then Fatto', async () => {
    h.getRules.mockResolvedValue([
      { title: 'Prima regola', html: '<p>Uno</p>' },
      { title: 'Seconda regola', html: '<ul><li>Due</li></ul>' },
    ]);
    render(<Revision />);
    expect(await screen.findByRole('heading', { level: 2, name: 'Prima regola' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Precedenza' })).toBeTruthy();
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

  it('offers no English rules while the English notes are one learner\'s own (D-18)', async () => {
    setLang('en');
    expect(await getNotes()).toBeNull();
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
