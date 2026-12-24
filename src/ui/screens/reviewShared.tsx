// Shared parts of the review screens (Mistakes, Words, Progress): data loading with the 300ms skeleton rule,
// the skeleton itself, and the Mistakes | Words sub-tabs (UI-SPEC 3, 4, 5.9).
import { useEffect, useState, useSyncExternalStore } from 'react';
import { api } from '../../app/api';
import { useT } from '../../i18n/t';
import styles from './Review.module.css';

export type Loaded<T> = { state: 'loading' } | { state: 'ready'; data: T } | { state: 'error'; detail: string };

/**
 * Load a view and reload it when the engine changes or the language switches (names come from the facade).
 * Returns the state and a retry function.
 */
export function useReviewData<T>(load: () => Promise<T>): [Loaded<T>, () => void] {
  const { lang } = useT();
  const version = useSyncExternalStore(api.subscribe, api.version, api.version);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Loaded<T>>({ state: 'loading' });

  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ state: 'ready', data }),
      (e: unknown) => alive && setState({ state: 'error', detail: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      alive = false;
    };
    // load is a module-level facade call; version, lang and attempt are the reload triggers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, lang, attempt]);

  return [
    state,
    () => {
      setState({ state: 'loading' });
      setAttempt((n) => n + 1);
    },
  ];
}

/** Grey blocks of the column, shown only after 300ms (nothing before that, no spinner). */
export function ReviewSkeleton({ rows = 3 }: { rows?: number }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className={styles.skeleton} aria-busy="true" data-testid="review-skeleton">
      <span className="sr-only">{t('common.loading')}</span>
      {show && Array.from({ length: rows }, (_, i) => <div key={i} className={styles.block} aria-hidden="true" />)}
    </div>
  );
}

/**
 * A chapter name with its Italian marked for screen readers: the Italian name in the Italian interface, and in English
 * "Right-of-way signs (Segnali di precedenza)" with the bracketed Italian part in lang="it". Stands in for the shared
 * G5 helper until that lands; then this one goes.
 */
export function TopicName({ name }: { name: string }) {
  const { lang } = useT();
  if (lang === 'it') return <span lang="it">{name}</span>;
  const m = /^(.*\S)\s*\(([^)]*)\)\s*$/.exec(name);
  if (!m) return <>{name}</>;
  return (
    <>
      {m[1]} (<span lang="it">{m[2]}</span>)
    </>
  );
}

/** Mistakes | Words sub-tabs. */
export function ReviewTabs({ current }: { current: 'mistakes' | 'words' }) {
  const { t } = useT();
  return (
    <nav className={styles.subnav} aria-label={t('subnav.label')}>
      <ul className={styles.tabs}>
        <li>
          <a className={styles.tab} href="#/mistakes" aria-current={current === 'mistakes' ? 'page' : undefined}>
            {t('subnav.mistakes')}
          </a>
        </li>
        <li>
          <a className={styles.tab} href="#/mistakes/words" aria-current={current === 'words' ? 'page' : undefined}>
            {t('subnav.words')}
          </a>
        </li>
      </ul>
    </nav>
  );
}
