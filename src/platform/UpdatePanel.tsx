// About in the Windows app (W3, D-54): "Version X", [Check for updates] and one result line. When a new version is
// found, [Update] installs it. The lines: checking, "You have the latest version.", "Could not check. Are you
// online?", "Version X is ready.", "Updating. The app restarts by itself.", "The update did not finish. ...".
import { useT } from '../i18n/t';
import { Button } from '../ui/shared/Button';
import { Card } from '../ui/shared/Card';
import { checkNow, installUpdate, type UpdateState, useUpdateState } from './updater';
import styles from './Update.module.css';

function lineOf(t: ReturnType<typeof useT>['t'], s: UpdateState): string {
  switch (s.kind) {
    case 'checking':
      return t('update.checking');
    case 'none':
      return t('update.latest');
    case 'offline':
      return t('update.offline');
    case 'ready':
      return t('update.readyVersion', { version: s.version });
    case 'installing':
      return t('update.installing');
    case 'failed':
      return t('update.failed');
    default:
      return '';
  }
}

export function UpdatePanel({ version }: { version: string | null }) {
  const { t } = useT();
  const s = useUpdateState();
  const busy = s.kind === 'checking' || s.kind === 'installing';
  const line = lineOf(t, s);
  return (
    <Card aria-labelledby="about-updates" data-testid="about-updates">
      <h2 id="about-updates">{t('settings.about.updates')}</h2>
      {version && <p className={styles.line}>{t('settings.about.version', { version })}</p>}
      <div className={styles.actions}>
        {s.kind === 'ready' || s.kind === 'failed' ? (
          <Button variant="outlined" onClick={() => void installUpdate()}>
            {t('update.install')}
          </Button>
        ) : (
          <Button variant="outlined" disabled={busy} aria-busy={s.kind === 'checking' || undefined} onClick={() => void checkNow()}>
            {t('update.check')}
          </Button>
        )}
      </div>
      <p className={styles.line} role="status">
        {line}
      </p>
    </Card>
  );
}
