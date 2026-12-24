// App shell: the road strip and the 56px top bar (wordmark, Today · Practice · Mistakes · Progress, gear).
// Under 720px: wordmark and the gear with its word on one row, the four tabs on the row under it (UI-SPEC 3).
// Session routes (check, session, mock) render their own SessionBar instead (src/ui/session/SessionBar).
import { useEffect, type ReactNode } from 'react';
import { type Key, useT } from '../i18n/t';
import { GearIcon } from '../ui/shared/Icons';
import type { RouteName } from './router';
import styles from './AppShell.module.css';

const TABS: ReadonlyArray<{ key: Key; path: string; match: RouteName[] }> = [
  { key: 'nav.today', path: '/today', match: ['today'] },
  { key: 'nav.practice', path: '/practice', match: ['practice'] },
  { key: 'nav.mistakes', path: '/mistakes', match: ['mistakes', 'words'] },
  { key: 'nav.progress', path: '/progress', match: ['progress', 'stats', 'revision'] },
];

export interface AppShellProps {
  route: RouteName;
  /** First run has no tabs until the Result is seen or the check is stopped. */
  tabs: boolean;
  /** Under the Progress tab: the third first-run hint. */
  progressHint?: ReactNode;
  children: ReactNode;
}

/** The road strip alone (Welcome, first run, session screens put it above their own bar). */
export function RoadStrip() {
  return <div className={styles.road} aria-hidden="true" />;
}

/** A control reached with the keyboard is shown whole: browsers leave a half-hidden one at the window edge as it is. */
function useFocusInView() {
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.closest('main') || !el.matches('a, button, input, select, summary')) return;
      if (el.closest('dialog') || !el.matches(':focus-visible')) return;
      const box = el.getBoundingClientRect();
      if (box.bottom > window.innerHeight || box.top < 0) el.scrollIntoView({ block: 'nearest' });
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);
}

export function AppShell({ route, tabs, progressHint, children }: AppShellProps) {
  const { t } = useT();
  useFocusInView();
  const gearOn = route === 'settings' || route === 'about' || route === 'help' || route === 'licences' || route === 'privacy';
  // Welcome: the road strip only. Its page title is the name, and it has no tabs, so a bar would be an empty band
  if (route === 'welcome')
    return (
      <>
        <RoadStrip />
        {children}
      </>
    );
  return (
    <>
      {/* a button, not href="#main": the hash is the router's */}
      <button type="button" className={styles.skip} onClick={() => document.getElementById('main')?.focus()}>
        {t('app.skip')}
      </button>
      <header className={styles.header}>
        <RoadStrip />
        <div className={styles.bar}>
          <a className={styles.wordmark} href="#/today" aria-label={t('shell.wordmark')}>
            {t('app.name')}
          </a>
          {tabs && (
            <nav className={styles.nav} aria-label={t('nav.label')}>
              <ul className={styles.tabs}>
                {TABS.map((tab) => (
                  <li key={tab.key} className={styles.tabItem}>
                    <a className={styles.tab} href={`#${tab.path}`} aria-current={tab.match.includes(route) ? 'page' : undefined}>
                      {t(tab.key)}
                    </a>
                    {tab.key === 'nav.progress' && progressHint}
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {tabs && (
            <a className={styles.gear} href="#/settings" aria-label={t('nav.settings')} aria-current={gearOn ? 'page' : undefined}>
              <GearIcon />
              {/* under 720px the word shows next to the gear; wider, it is the link's name only */}
              <span className={styles.gearLabel}>{t('nav.settings')}</span>
            </a>
          )}
        </div>
      </header>
      {children}
    </>
  );
}
