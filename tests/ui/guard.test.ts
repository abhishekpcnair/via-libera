// @vitest-environment happy-dom
// The first-run route rule (D-03, D-69): until the check starts, the language and Setup stay open.
import { describe, expect, it } from 'vitest';
import type { Prefs } from '../../src/app/api';
import { guard } from '../../src/app/App';
import type { RouteName } from '../../src/app/router';

const base: Prefs = { lang: 'en', minutes: 30, examDate: null, theme: 'system', textSize: 0, keys: true, setupDone: false, checkState: 'none', hintsSeen: false };
const p = (patch: Partial<Prefs>): Prefs => ({ ...base, ...patch });

describe('guard', () => {
  it('sends a learner with no language to Welcome', () => {
    expect(guard('setup', p({ lang: null }))).toBe('welcome');
    expect(guard('welcome', p({ lang: null }))).toBeNull();
  });

  it('keeps Welcome and Setup open before the check starts, with or without setup done', () => {
    for (const setupDone of [false, true])
      for (const route of ['welcome', 'setup', 'check'] as RouteName[]) expect(guard(route, p({ setupDone }))).toBeNull();
  });

  it('sends other routes to Setup, or to the check once setup is done', () => {
    expect(guard('today', p({}))).toBe('setup');
    expect(guard('progress', p({ setupDone: true }))).toBe('check');
  });

  it('once the check has started, Welcome and Setup go to Today', () => {
    for (const checkState of ['partial', 'done'] as const) {
      expect(guard('welcome', p({ setupDone: true, checkState }))).toBe('today');
      expect(guard('setup', p({ setupDone: true, checkState }))).toBe('today');
      expect(guard('today', p({ setupDone: true, checkState }))).toBeNull();
    }
  });
});
