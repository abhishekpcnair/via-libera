// About (UI-SPEC 5.12 Help & About, EXAM-AND-CONTENT section 9): what the app is, not affiliated with the Ministry,
// sources and the date the list was checked, the AI-assisted help note, licences, privacy, contact and takedown.
import { useEffect, useState } from 'react';
import {
  type AboutInfo,
  ISSUES_URL,
  REPO_URL,
  contentUrl,
  getAboutInfo,
  isWindowsApp,
} from '../../app/api';
import { UpdatePanel } from '../../platform/UpdatePanel';
import { useT } from '../../i18n/t';
import { Card } from '../shared/Card';
import { Page } from '../shared/Page';
import styles from './About.module.css';
import { ExternalLink } from './Help';

export function About() {
  const { t, fmtDateYear } = useT();
  const [info, setInfo] = useState<AboutInfo | null>(null);

  useEffect(() => {
    let alive = true;
    void getAboutInfo().then((i) => alive && setInfo(i));
    return () => {
      alive = false;
    };
  }, []);

  const checked = info?.listCheckedOn ?? null;
  const windows = isWindowsApp();
  const realVersion = info && !/^(0\.0\.0|dev)$/.test(info.version) ? info.version : null;

  return (
    <Page title="screen.about">
      {/* Help and About are reached from Settings: one way back besides the gear */}
      <p>
        <a className={`${styles.link} ${styles.back}`} href="#/settings">
          {t('nav.backSettings')}
        </a>
      </p>
      {/* the Windows app: "Version X" and "Check for updates" first, in view without a scroll (D-54) */}
      {windows && <UpdatePanel version={realVersion} />}
      <Card aria-labelledby="about-what">
        <h2 id="about-what">{t('settings.about.what')}</h2>
        <p>{t('settings.about.free')}</p>
        <p>{t('settings.about.estimates')}</p>
        <p>{t('settings.about.noGuarantee')}</p>
      </Card>

      <Card aria-labelledby="about-sources">
        <h2 id="about-sources">{t('settings.about.sources')}</h2>
        <p>{t('settings.about.list')}</p>
        <p aria-busy={info === null || undefined}>
          {checked ? t('settings.about.newList', { date: fmtDateYear(checked) }) : t('settings.about.newListNoDate')}
        </p>
        <p>{t('settings.about.quota')}</p>
      </Card>

      <Card tone="help" aria-labelledby="about-help">
        <h2 id="about-help">{t('settings.about.help')}</h2>
        <p>{t('settings.about.ai')}</p>
      </Card>

      <Card aria-labelledby="about-licences">
        <h2 id="about-licences">{t('settings.about.licences')}</h2>
        <ul className={styles.list}>
          <li>
            {t('settings.about.licenceCode')} <ExternalLink href={REPO_URL} className={styles.link}>
              {t('settings.about.sourceCode')}
            </ExternalLink>
          </li>
          <li>
            {t('settings.about.licenceData')}{' '}
            <a className={styles.link} href={contentUrl('LICENSE-QuizPatenteB')} target="_blank" rel="noopener noreferrer">
              {t('settings.about.readLicence')}
            </a>
          </li>
          <li>{t('settings.about.licenceFigures')}</li>
          <li>{t('settings.about.licenceFonts')}</li>
        </ul>
        <p>
          <a className={styles.link} href="#/licences">
            {t('settings.about.allLicences')}
          </a>
        </p>
      </Card>

      <Card aria-labelledby="about-privacy">
        <h2 id="about-privacy">{t('settings.about.privacy')}</h2>
        {/* the full text lives on Privacy; About keeps the summary and the link (v05-r2 review) */}
        <p>{t('settings.about.privacyBody')}</p>
        <p>
          <a className={styles.link} href="#/privacy">
            {t('settings.about.privacyMore')}
          </a>
        </p>
      </Card>

      <Card aria-labelledby="about-contact">
        <h2 id="about-contact">{t('settings.about.contact')}</h2>
        <p>{t('settings.about.contactBody')}</p>
        <p>
          <ExternalLink href={ISSUES_URL} className={styles.link}>
            {t('settings.help.issues')}
          </ExternalLink>
        </p>
      </Card>

      {/* an untagged build has no real number (package.json 0.0.0, or dev): say so rather than "Version 0.0.0" */}
      {info && (!windows || !realVersion) && (
        <p className={styles.meta}>
          {/^(0\.0\.0|dev)$/.test(info.version) ? t('settings.about.devBuild') : t('settings.about.version', { version: info.version })}
        </p>
      )}
    </Page>
  );
}
