// Today's update notice (W3, D-29, D-54): "A new version is ready." [Update] [Not now], in the notice slot after the
// goal card and before the backup and install cards. Today decides the slot (never on day one, never while a hint is
// open); this file decides whether there is an update to offer. "Not now" hides it for 7 days. Nothing on the web.
import { useState, useSyncExternalStore } from 'react';
import { api, daysApart, kvGet, kvSet, localDay } from '../app/api';
import { useT } from '../i18n/t';
import { Button } from '../ui/shared/Button';
import { Card } from '../ui/shared/Card';
import { announce } from '../ui/shared/LiveRegion';
import { getUpdateState, installUpdate, useUpdateState } from './updater';
import styles from './Update.module.css';
import { isWindowsApp } from './windows';

/** kv key: the local day the learner chose "Not now" on the update notice. */
export const NOT_NOW_KEY = 'updateNotNow';
const NOT_NOW_DAYS = 7;

function snoozed(): boolean {
  const d = kvGet(NOT_NOW_KEY);
  return typeof d === 'string' && daysApart(d, localDay()) < NOT_NOW_DAYS;
}

/** True when the slot should hold the update notice: the Windows app, an update ready (or being installed), no snooze. */
export function useUpdateNotice(): boolean {
  const s = useUpdateState();
  useSyncExternalStore(api.subscribe, api.version, api.version);
  if (!isWindowsApp()) return false;
  if (s.kind === 'installing') return true;
  return (s.kind === 'ready' || s.kind === 'failed') && !snoozed();
}

/** After the notice closes, focus goes to the screen's heading, not to the page body (w5-r2-ux N1). */
function focusHeading(): void {
  setTimeout(() => document.querySelector<HTMLElement>('main h1')?.focus(), 0);
}

export function UpdateNotice({ onGone }: { onGone?: () => void }) {
  const { t } = useT();
  const s = useUpdateState();
  const shown = useUpdateNotice();
  const [busy, setBusy] = useState(false);
  if (!shown) return null;
  const notNow = async () => {
    if (busy || installing) return;
    setBusy(true);
    try {
      await kvSet(NOT_NOW_KEY, localDay());
    } finally {
      setBusy(false);
      onGone?.();
      focusHeading();
    }
  };
  const update = async () => {
    if (busy || installing) return;
    await installUpdate();
    // a retry that finds nothing on offer closes the notice: say so, and keep the keyboard on the screen (w5-r3-ux 6)
    if (getUpdateState().kind === 'none') {
      announce(t('update.latest'));
      focusHeading();
    }
  };
  const installing = s.kind === 'installing';
  const off = busy || installing || undefined;
  return (
    <Card as="aside" aria-label={t('daily.notice.label')} data-testid="notice-update">
      <p className={styles.line}>{t('update.ready')}</p>
      <div className={styles.actions}>
        <Button variant="outlined" aria-disabled={off} onClick={() => void update()}>
          {t('update.install')}
        </Button>
        <Button variant="text" aria-disabled={off} onClick={() => void notNow()}>
          {t('update.notNow')}
        </Button>
      </div>
      <p className={styles.meta} role="status">
        {installing && t('update.installing')}
        {s.kind === 'failed' && t('update.failed')}
      </p>
    </Card>
  );
}
