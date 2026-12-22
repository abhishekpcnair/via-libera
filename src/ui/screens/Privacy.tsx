// Privacy (PLAN v0.5, D-27): no account, no server, nothing leaves the device; a backup is a file the learner keeps;
// the only outside request is the Windows app's daily update check; links open only on a click. Reached from About.
import { useT } from '../../i18n/t';
import { Card } from '../shared/Card';
import { Page } from '../shared/Page';
import styles from './About.module.css';

export function Privacy() {
  const { t } = useT();
  return (
    <Page title="screen.privacy">
      <p>
        <a className={styles.link} href="#/about">
          {t('settings.aboutLink')}
        </a>
      </p>
      <Card aria-labelledby="priv-device">
        <h2 id="priv-device">{t('privacy.device')}</h2>
        <p>{t('settings.about.privacyBody')}</p>
        <p>{t('privacy.storage')}</p>
      </Card>

      <Card aria-labelledby="priv-backup">
        <h2 id="priv-backup">{t('privacy.backup')}</h2>
        <p>{t('privacy.backupBody')}</p>
        <p>{t('privacy.clear')}</p>
      </Card>

      <Card aria-labelledby="priv-network">
        <h2 id="priv-network">{t('privacy.network')}</h2>
        <p>{t('privacy.networkBody')}</p>
        <p>{t('settings.about.privacyUpdate')}</p>
        <p>{t('settings.about.privacyLinks')}</p>
        <p>{t('privacy.report')}</p>
      </Card>
    </Page>
  );
}
