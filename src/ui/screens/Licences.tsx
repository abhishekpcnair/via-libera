// Licences (PLAN v0.5): the app's MIT licence, the question data's MIT licence, the figures, the fonts (OFL) and the
// open-source libraries the app ships. Reached from About. No licence is stated for the figures (owner, DEF-29).
import { REPO_URL, contentUrl } from '../../app/api';
import { useT } from '../../i18n/t';
import { Card } from '../shared/Card';
import { Page } from '../shared/Page';
import styles from './About.module.css';
import { ExternalLink } from './Help';

export function Licences() {
  const { t } = useT();
  return (
    <Page title="screen.licences">
      <p>
        <a className={styles.link} href="#/about">
          {t('settings.aboutLink')}
        </a>
      </p>
      <Card aria-labelledby="lic-app">
        <h2 id="lic-app">{t('licences.app')}</h2>
        <p>{t('licences.appBody')}</p>
        <p>
          <ExternalLink href={`${REPO_URL}/blob/main/LICENSE`} className={styles.link}>
            {t('licences.appLink')}
          </ExternalLink>
        </p>
      </Card>

      <Card aria-labelledby="lic-data">
        <h2 id="lic-data">{t('licences.data')}</h2>
        <p>{t('licences.dataBody')}</p>
        <p>
          <a className={styles.link} href={contentUrl('LICENSE-QuizPatenteB')} target="_blank" rel="noopener noreferrer">
            {t('settings.about.readLicence')}
          </a>
        </p>
      </Card>

      <Card aria-labelledby="lic-figures">
        <h2 id="lic-figures">{t('licences.figures')}</h2>
        <p>{t('settings.about.licenceFigures')}</p>
      </Card>

      <Card aria-labelledby="lic-fonts">
        <h2 id="lic-fonts">{t('licences.fonts')}</h2>
        <p>{t('licences.fontsBody')}</p>
      </Card>

      <Card aria-labelledby="lic-libs">
        <h2 id="lic-libs">{t('licences.libs')}</h2>
        <p>{t('licences.libsBody')}</p>
        <ul className={styles.list}>
          <li>{t('licences.libReact')}</li>
          <li>{t('licences.libDexie')}</li>
          <li>{t('licences.libWorkbox')}</li>
          <li>{t('licences.libTauri')}</li>
        </ul>
      </Card>
    </Page>
  );
}
