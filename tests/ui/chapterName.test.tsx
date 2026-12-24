// @vitest-environment happy-dom
// ChapterName (WCAG 3.1.2, UI-SPEC 7): EN "English (Italiano)" with the Italian part in lang="it"; IT the name alone.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../../src/i18n/t';
import { ChapterName, splitChapterName } from '../../src/ui/shared/ChapterName';

afterEach(() => {
  cleanup();
  setLang('en');
});

describe('ChapterName', () => {
  it('splits the facade name into its English and Italian parts', () => {
    expect(splitChapterName('Right of way (Precedenza e incroci)')).toEqual({ en: 'Right of way', it: 'Precedenza e incroci' });
    expect(splitChapterName('Segnali di pericolo')).toEqual({ en: null, it: 'Segnali di pericolo' });
  });

  it('EN: the Italian part is marked lang="it", the English part is not', () => {
    setLang('en');
    const { container } = render(<ChapterName name="Right of way (Precedenza e incroci)" />);
    expect(container.innerHTML).toBe('Right of way (<span lang="it">Precedenza e incroci</span>)');
  });

  it('EN with no English name yet: the Italian name whole, marked', () => {
    setLang('en');
    const { container } = render(<ChapterName name="Segnali di pericolo" />);
    expect(container.innerHTML).toBe('<span lang="it">Segnali di pericolo</span>');
  });

  it('IT: the Italian name as given, with no mark (it is the page language)', () => {
    setLang('it');
    const { container } = render(<ChapterName name="Pannelli integrativi (sotto i segnali)" />);
    expect(container.innerHTML).toBe('Pannelli integrativi (sotto i segnali)');
  });

  it('takes the two parts too', () => {
    setLang('en');
    const { container } = render(<ChapterName en="Signs" it="Segnali" />);
    expect(container.innerHTML).toBe('Signs (<span lang="it">Segnali</span>)');
  });
});
