// Check intro (UI-SPEC 5.3, D-65): how far the app is saved for use without internet. "Begin" never waits for
// it. A determinate bar (role=progressbar, n of N) with the same count in text; a line in a status region when saving
// is slow or has stopped, or has failed. Nothing without a service worker or once the app is ready offline.
import { type OfflineStatus, useOfflineStatus } from '../../app/api';
import { useT } from '../../i18n/t';
import styles from './OfflineProgress.module.css';

export function OfflineProgress({ status: given }: { status?: OfflineStatus }) {
  const { t } = useT();
  const live = useOfflineStatus();
  const s = given ?? live;
  if (s.kind === 'failed')
    return (
      <div className={styles.box}>
        <p className={styles.line} role="status">
          {t('offline.failed')}
        </p>
      </div>
    );
  if (s.kind !== 'saving') return null;
  const known = s.total > 0;
  const count = known ? t('offline.saving', { done: s.done, total: s.total }) : s.done > 0 ? t('offline.savingSoFar', { done: s.done }) : t('offline.savingStart');
  return (
    <div className={styles.box}>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={t('offline.barLabel')}
        aria-valuemin={0}
        aria-valuemax={known ? s.total : undefined}
        aria-valuenow={known ? s.done : undefined}
        aria-valuetext={known ? t('offline.count', { done: s.done, total: s.total }) : undefined}
      >
        <div className={known ? styles.fill : styles.unknown} style={known ? { width: `${Math.min(100, (100 * s.done) / s.total)}%` } : undefined} />
      </div>
      <p className={styles.line}>{count}</p>
      <p className={styles.line} role="status">
        {s.stalled ? t('offline.stalled') : t('offline.canBegin')}
      </p>
    </div>
  );
}
