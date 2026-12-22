// Licences (PLAN v0.5): the app's MIT licence, the question data's MIT licence, the figures, the fonts (OFL) and the
// open-source libraries the app ships, each with its licence text (public/licences/). Reached from About.
// No licence is stated for the figures (owner, DEF-29).
import type { ReactNode } from 'react';
import { REPO_URL, contentUrl, licenceUrl, windowsInstallerPublished } from '../../app/api';
import { useT } from '../../i18n/t';
import { Card } from '../shared/Card';
import { Page } from '../shared/Page';
import styles from './About.module.css';
import { ExternalLink } from './Help';

/** A third-party licence text shipped with the app (public/licences/, precached, so it opens offline too). */
function LicenceText({ file, children }: { file: string; children: ReactNode }) {
  return (
    <a className={styles.link} href={licenceUrl(file)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function Licences() {
  const { t } = useT();
  return (
    <Page title="screen.licences">
      <p>
        <a className={`${styles.link} ${styles.back}`} href="#/about">
          {t('nav.backAbout')}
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
        <p>{t('licences.figuresBody')}</p>
      </Card>

      <Card aria-labelledby="lic-fonts">
        <h2 id="lic-fonts">{t('licences.fonts')}</h2>
        <p>{t('licences.fontsBody')}</p>
        <ul className={styles.licList}>
          <li>
            <LicenceText file="archivo-OFL-1.1.txt">{t('licences.fontArchivo')}</LicenceText>
          </li>
          <li>
            <LicenceText file="source-serif-4-OFL-1.1.txt">{t('licences.fontSerif')}</LicenceText>
          </li>
        </ul>
      </Card>

      <Card aria-labelledby="lic-libs">
        <h2 id="lic-libs">{t('licences.libs')}</h2>
        <p>{t('licences.libsBody')}</p>
        {/* every row: the library on one line, its licence link on its own line (v05-r2 review: even spacing) */}
        <ul className={styles.licList}>
          <li>
            <span>{t('licences.libReact')}</span>
            <LicenceText file="react-MIT.txt">{t('licences.readText')}</LicenceText>
          </li>
          <li>
            <span>{t('licences.libDexie')}</span>
            <LicenceText file="dexie-Apache-2.0.txt">{t('licences.readText')}</LicenceText>
          </li>
          <li>
            <span>{t('licences.libWorkbox')}</span>
            <LicenceText file="workbox-MIT.txt">{t('licences.readText')}</LicenceText>
          </li>
          <li>
            <span>{t(windowsInstallerPublished() ? 'licences.libTauri' : 'licences.libTauriSoon')}</span>
            <LicenceText file="tauri-MIT-or-Apache-2.0.txt">{t('licences.readText')}</LicenceText>
          </li>
        </ul>
      </Card>
    </Page>
  );
}
