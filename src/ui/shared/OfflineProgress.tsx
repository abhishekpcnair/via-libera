// Check intro (UI-SPEC 5.3, D-65): how far the app is saved for use without internet. "Begin" never waits for
// it. A determinate bar (role=progressbar, n of N) with the same count in text, and one status line that stays
// mounted while the box shows, so screen readers hear each change of its text: "you can begin", "slow or stopped",
// "failed, we try again next time", and "ready" for a few seconds once the worker takes over. Nothing without a
// service worker, or when the app was already ready offline.
import { useEffect, useState } from 'react';
import { type OfflineStatus, useOfflineStatus } from '../../app/api';
import { useT } from '../../i18n/t';
import styles from './OfflineProgress.module.css';

/** How long "Ready to use without internet." stays after the bar finishes. */
export const READY_SHOW_MS = 4_000;

export function OfflineProgress({ status: given }: { status?: OfflineStatus }) {
  const { t } = useT();
  const live = useOfflineStatus();
  const s = given ?? live;
  const open = s.kind === 'saving' || s.kind === 'failed';
  // the box showed in this visit, so its end is said out loud before it goes
  const [wasOpen, setWasOpen] = useState(open);
  const [readyGone, setReadyGone] = useState(false);
  if (open && !wasOpen) setWasOpen(true);
  const justReady = s.kind === 'ready' && wasOpen && !readyGone;
  useEffect(() => {
    if (!justReady) return;
    const id = setTimeout(() => setReadyGone(true), READY_SHOW_MS);
    return () => clearTimeout(id);
  }, [justReady]);

  if (!open && !justReady) return null;
  const saving = s.kind === 'saving' ? s : null;
  const known = saving !== null && saving.total > 0;
  const line = saving ? (saving.stalled ? t('offline.stalled') : t('offline.canBegin')) : s.kind === 'failed' ? t('offline.failed') : t('daily.offline.ready');
  return (
    <div className={styles.box}>
      {saving && (
        <>
          <div
            className={styles.track}
            role="progressbar"
            aria-label={t('offline.barLabel')}
            aria-valuemin={0}
            aria-valuemax={known ? saving.total : undefined}
            aria-valuenow={known ? saving.done : undefined}
            aria-valuetext={known ? t('offline.count', { done: saving.done, total: saving.total }) : undefined}
          >
            {/* no total yet: an empty track, never a fill that would jump back once the total is known */}
            <div className={styles.fill} style={{ width: known ? `${Math.min(100, (100 * saving.done) / saving.total)}%` : '0%' }} />
          </div>
          <p className={styles.line}>
            {known
              ? t('offline.saving', { done: saving.done, total: saving.total })
              : saving.done > 0
                ? t('offline.savingSoFar', { done: saving.done })
                : t('offline.savingStart')}
          </p>
        </>
      )}
      <p className={styles.line} role="status">
        {line}
      </p>
    </div>
  );
}
