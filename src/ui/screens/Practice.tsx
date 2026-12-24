// UI-SPEC 5.6 Practice tab: practise outside the plan. Three cards: "What the coach suggests" (the one filled
// button: the next step of today's plan, or a mixed block when the day is done), "Choose a topic" and "Full mock exam".
import { useEffect, useState } from 'react';
import { api, chapterList, getOpenSession, type TodayStep } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Page } from '../shared/Page';
import { reasonText, showSession } from './Session';
import { stepSize, stepTitle } from './Today';
import styles from './Practice.module.css';

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * The coach's next step: the next step still to do today; the check and a mock go to their own screens (null).
 * With the day done, a mixed practice block. Used by the Practice tab and the empty Words list.
 */
export async function coachNext(): Promise<{ id: string } | null> {
  const today = await api.getToday();
  const next = today.steps.find((s) => s.state !== 'done');
  if (next?.kind === 'check') {
    go('/check');
    return null;
  }
  if (next?.kind === 'mock') {
    go('/mock');
    return null;
  }
  if (next && next.kind !== 'rules') return api.startSession({ kind: 'step', stepId: next.id });
  return api.startSession({ kind: 'practice' });
}

export function Practice() {
  const { t, lang } = useT();
  const chapters = chapterList();
  const [chapter, setChapter] = useState<number>(chapters[0]?.chapter ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // the coach card names what it will start, as the open step on Today: title, reason, size
  const [next, setNext] = useState<TodayStep | null>(null);

  useEffect(() => {
    let alive = true;
    api.getToday().then(
      (today) => {
        const s = today.steps.find((x) => x.state !== 'done');
        if (alive) setNext(s && s.kind !== 'rules' ? s : null);
      },
      () => alive && setNext(null),
    );
    return () => {
      alive = false;
    };
  }, []);

  const run = async (start: () => Promise<{ id: string } | null>) => {
    setBusy(true);
    setError(null);
    try {
      const v = await start();
      if (v) showSession(v.id);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const suggested = () => run(coachNext);

  // a mock left open (G1 U-07): its card says so and goes back to it, with the minutes left, as Today does
  const [openMock] = useState(() => {
    const m = getOpenSession('mock');
    const left = m?.deadline != null ? m.deadline - Date.now() : null;
    return left !== null && left > 0 ? Math.max(1, Math.ceil(left / 60_000)) : null;
  });

  return (
    <Page title="nav.practice">
      <div className={styles.stack}>
        {error && <ErrorCard message={t('practice.startError')} safe actionLabel={t('common.tryAgain')} onAction={() => setError(null)} details={error} />}

        <Card aria-labelledby="practice-coach" className={styles.split}>
          <div className={styles.text}>
            <h2 id="practice-coach">{t('practice.coach')}</h2>
            {next ? (
              <>
                <p className={styles.next}>{stepTitle(t, next)}</p>
                <p>{reasonText(t, next.reason, next.topic, next.weight, { withTopic: !(next.topic && stepTitle(t, next).includes(next.topic)) })}</p>
                <p className={styles.size}>{stepSize(t, next)}</p>
              </>
            ) : (
              <p className={styles.lead}>{t('practice.coachBody')}</p>
            )}
          </div>
          <Button variant="filled" disabled={busy} onClick={() => void suggested()}>
            {t('practice.coachStart')}
          </Button>
        </Card>

        <Card aria-labelledby="practice-topic">
          <div className={styles.headLine}>
            <h2 id="practice-topic">{t('practice.topic')}</h2>
            <p className={styles.lead}>{t('practice.topicBody')}</p>
          </div>
          <div className={styles.row}>
            <label className="sr-only" htmlFor="practice-topic-select">
              {t('practice.topicLabel')}
            </label>
            <select
              id="practice-topic-select"
              className={styles.select}
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
            >
              {/* an <option> holds text only: in Italian the whole name is lang="it"; in English the bracketed Italian part
                  cannot be marked (accepted limitation, G5) */}
              {chapters.map((c) => (
                <option key={c.chapter} value={c.chapter} lang={lang === 'it' ? 'it' : undefined}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button variant="outlined" disabled={busy} onClick={() => void run(() => api.startSession({ kind: 'practice', chapter }))}>
              {t('practice.topicStart')}
            </Button>
          </div>
        </Card>

        <Card aria-labelledby="practice-mock" className={styles.split}>
          <div className={styles.text}>
            <h2 id="practice-mock">{t('practice.mock')}</h2>
            <p className={styles.lead}>{openMock !== null ? t('practice.mockOpen') : t('mock.confirmBody')}</p>
          </div>
          <Button variant="outlined" disabled={busy} onClick={() => go('/mock')}>
            {openMock !== null ? t('daily.continueMock', { count: openMock }) : t('practice.mockStart')}
          </Button>
        </Card>
      </div>
    </Page>
  );
}
