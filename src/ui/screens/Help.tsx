// Help (UI-SPEC 5.12 Help & About, D-28): how it works and "Show the hints again"; then the install cards, the phone
// first and the Windows app second (web only; the Windows app has Updates instead); Help with Italian (EN only);
// booking the exam; a retake; keyboard keys; one learner per browser profile; moving progress; screen readers; contact.
// Before v0.6 the web build has no installer to offer: windowsInstallerPublished() hides the download steps.
import { useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import {
  INSTALLER_URL,
  ISSUES_URL,
  api,
  installState,
  isWindowsApp,
  openExternal,
  promptInstall,
  windowsInstallerPublished,
} from '../../app/api';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { Page } from '../shared/Page';
import styles from './Help.module.css';

/** A link that leaves the app: a new tab on the web, the system browser in the Windows app. */
export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isWindowsApp()) return;
    e.preventDefault();
    void openExternal(href);
  };
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={click} className={className}>
      {children}
    </a>
  );
}

/** Drawn picture, no text: a download list with one file row and its menu open (Keep, Keep anyway). */
function DownloadPicture({ label }: { label: string }) {
  return (
    <svg className={styles.pic} viewBox="0 0 320 160" role="img" aria-label={label}>
      <rect x="1" y="1" width="318" height="158" rx="10" fill="var(--panel)" stroke="var(--line-2)" strokeWidth="2" />
      <rect x="16" y="18" width="200" height="10" rx="5" fill="var(--sunk)" />
      <rect x="16" y="42" width="200" height="44" rx="6" fill="var(--panel-2)" stroke="var(--line-2)" strokeWidth="2" />
      <path d="M30 52v24M24 70l6 6 6-6" stroke="var(--giallo)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="48" y="54" width="110" height="8" rx="4" fill="var(--ink-3)" />
      <rect x="48" y="68" width="70" height="8" rx="4" fill="var(--sunk)" />
      <circle cx="188" cy="64" r="3" fill="var(--ink)" />
      <circle cx="198" cy="64" r="3" fill="var(--ink)" />
      <circle cx="178" cy="64" r="3" fill="var(--ink)" />
      <rect x="168" y="82" width="136" height="62" rx="6" fill="var(--panel)" stroke="var(--line-ctl)" strokeWidth="2" />
      <rect x="176" y="92" width="120" height="18" rx="4" fill="var(--blu-w)" stroke="var(--blu)" strokeWidth="2" />
      <rect x="184" y="98" width="50" height="6" rx="3" fill="var(--blu)" />
      <rect x="184" y="120" width="80" height="6" rx="3" fill="var(--ink-3)" />
      <path d="M270 118l14 12-8 1 4 8-4 2-4-8-6 5z" fill="var(--ink)" />
    </svg>
  );
}

/** Drawn picture, no text: the blue Windows warning with a small link and, after it, a button bottom right. */
function SmartScreenPicture({ label }: { label: string }) {
  return (
    <svg className={styles.pic} viewBox="0 0 320 160" role="img" aria-label={label}>
      <rect x="1" y="1" width="318" height="158" rx="10" fill="var(--blu)" />
      <rect x="20" y="22" width="180" height="14" rx="7" fill="var(--panel)" opacity="0.9" />
      <rect x="20" y="50" width="250" height="8" rx="4" fill="var(--panel)" opacity="0.6" />
      <rect x="20" y="64" width="210" height="8" rx="4" fill="var(--panel)" opacity="0.6" />
      <rect x="20" y="86" width="70" height="8" rx="4" fill="var(--panel)" />
      <path d="M20 98h70" stroke="var(--panel)" strokeWidth="2" />
      <rect x="196" y="118" width="104" height="28" rx="4" fill="var(--panel)" opacity="0.25" stroke="var(--panel)" strokeWidth="2" />
      <rect x="212" y="129" width="72" height="6" rx="3" fill="var(--panel)" />
      <path d="M96 92l14 12-8 1 4 8-4 2-4-8-6 5z" fill="var(--ink)" stroke="var(--panel)" strokeWidth="1" />
    </svg>
  );
}

/** On a phone: the browser's own "add to home screen", for Android and iPhone (web only). */
function PhoneApp() {
  const { t } = useT();
  return (
    <Card aria-labelledby="help-phone">
      <h2 id="help-phone">{t('settings.help.phoneTitle')}</h2>
      <p>{t('settings.help.phoneBody')}</p>
      <ul className={styles.list}>
        <li>{t('settings.help.phoneAndroid')}</li>
        <li>{t('settings.help.phoneIphone')}</li>
      </ul>
      <p className={styles.meta}>{t('settings.help.phoneNote')}</p>
    </Card>
  );
}

function WindowsApp() {
  const { t } = useT();
  useSyncExternalStore(api.subscribe, api.version);
  const install = installState();
  // v0.5: no installer yet, so the card promises no download and has no numbered steps (v05-r2 review);
  // the D-28 title and "1." / "2." come back with the installer at v0.6
  const published = windowsInstallerPublished();
  return (
    <Card aria-labelledby="help-windows">
      <h2 id="help-windows">{t(published ? 'settings.help.windows' : 'settings.help.windowsWeb')}</h2>

      <section className={styles.part} aria-labelledby={published ? 'help-install' : undefined}>
        {published && (
          <h3 id="help-install" className={styles.h3}>
            {t('settings.help.installTitle')}
          </h3>
        )}
        <p>{t('settings.help.installBody')}</p>
        {install === 'ready' && (
          <div>
            <Button variant="outlined" onClick={() => void promptInstall()}>
              {t('settings.help.install')}
            </Button>
          </div>
        )}
        {install === 'manual' && <p className={styles.meta}>{t('settings.help.installManual')}</p>}
        {install === 'installed' && <p className={styles.meta}>{t('settings.help.installed')}</p>}
      </section>

      {/* v0.5: no installer exists before v0.6, so one line instead of a button to an empty release page */}
      {!published && <p>{t('settings.help.downloadSoon')}</p>}
      {published && (
        <section className={styles.part} aria-labelledby="help-download">
          <h3 id="help-download" className={styles.h3}>
            {t('settings.help.downloadTitle')}
          </h3>
          <p>{t('settings.help.downloadBody')}</p>
          <div>
            <ExternalLink href={INSTALLER_URL} className={styles.buttonLink}>
              {t('settings.help.download')}
            </ExternalLink>
          </div>
          <ol className={styles.steps}>
            {/* list items keep their numbers; the flex layout is on the inner div (w5-r2-ux N2) */}
            <li className={styles.step}>
              <div className={styles.stepBody}>
                <p>{t('settings.help.step1')}</p>
                <DownloadPicture label={t('settings.help.step1Pic')} />
              </div>
            </li>
            <li className={styles.step}>
              <div className={styles.stepBody}>
                <p>{t('settings.help.step2')}</p>
                <SmartScreenPicture label={t('settings.help.step2Pic')} />
              </div>
            </li>
            <li className={styles.step}>
              <div className={styles.stepBody}>
                <p>{t('settings.help.step3')}</p>
              </div>
            </li>
          </ol>
          {/* W5: how the installed app keeps itself up to date */}
          <p>{t('settings.help.updatesBody')}</p>
        </section>
      )}
    </Card>
  );
}

export function Help() {
  const { t, lang } = useT();
  const [hints, setHints] = useState<'idle' | 'done' | 'error'>('idle');
  const windows = isWindowsApp();

  const showHints = async () => {
    try {
      await api.prefs.set({ hintsSeen: false });
      setHints('done');
    } catch {
      setHints('error');
    }
  };

  return (
    <Page title="screen.help">
      {/* Help and About are reached from Settings: one way back besides the gear */}
      <p className={styles.top}>
        <a className={styles.back} href="#/settings">
          {t('nav.backSettings')}
        </a>
        <a className={styles.back} href="#/about">
          {t('settings.aboutLink')}
        </a>
      </p>
      <Card aria-labelledby="help-how">
        <h2 id="help-how">{t('settings.help.how')}</h2>
        <ul className={styles.list}>
          <li>{t('settings.help.how1')}</li>
          <li>{t('settings.help.how2')}</li>
          <li>{t('settings.help.how3')}</li>
          <li>{t('settings.help.how4')}</li>
          <li>{t('settings.help.stats')}</li>
        </ul>
        <div>
          <Button variant="outlined" onClick={() => void showHints()}>
            {t('settings.help.hints')}
          </Button>
        </div>
        <p role="status" className={hints === 'error' ? styles.error : styles.meta}>
          {hints === 'done' && t('settings.help.hintsDone')}
          {hints === 'error' && t('settings.saveFailed')}
        </p>
      </Card>

      {!windows && <PhoneApp />}
      {!windows && <WindowsApp />}

      {/* the Windows app's own Help: no install cards, but the Updates line (W5) */}
      {windows && (
        <Card aria-labelledby="help-updates">
          <h2 id="help-updates">{t('settings.help.updates')}</h2>
          <p>{t('settings.help.updatesBody')}</p>
        </Card>
      )}

      {/* EN only: what is in Italian, what in English, and where the help is */}
      {lang === 'en' && (
        <Card aria-labelledby="help-italian">
          <h2 id="help-italian">{t('settings.help.italianTitle')}</h2>
          <p>{t('settings.help.italianBody')}</p>
        </Card>
      )}

      <Card aria-labelledby="help-booking">
        <h2 id="help-booking">{t('settings.help.booking')}</h2>
        <p>{t('settings.help.bookingWho')}</p>
        <p>{t('settings.help.bookingWhen')}</p>
      </Card>

      {/* m-16: a learner who sat the exam and did not pass (SME wording, D-82) */}
      <Card aria-labelledby="help-retake">
        <h2 id="help-retake">{t('settings.help.retake')}</h2>
        <p>{t('settings.help.retakeBody')}</p>
      </Card>

      <Card aria-labelledby="help-keys">
        <h2 id="help-keys">{t('settings.help.keys')}</h2>
        <ul className={styles.list}>
          <li>{t('settings.help.keyTab')}</li>
          <li>{t('settings.help.keyV')}</li>
          <li>{t('settings.help.keyF')}</li>
          <li>{t('settings.help.keyN')}</li>
          <li>{t('settings.help.keyArrows')}</li>
          <li>{t('settings.help.keyEsc')}</li>
        </ul>
        <p className={styles.meta}>{t('settings.help.keysNote')}</p>
      </Card>

      <Card aria-labelledby="help-profile">
        <h2 id="help-profile">{t('settings.help.profile')}</h2>
        <p>{t('settings.help.profileBody')}</p>
      </Card>

      <Card aria-labelledby="help-move">
        <h2 id="help-move">{t('settings.help.move')}</h2>
        <p>{t(windowsInstallerPublished() ? 'settings.help.moveBody' : 'settings.help.moveBodyWeb')}</p>
      </Card>

      <Card aria-labelledby="help-reader">
        <h2 id="help-reader">{t('settings.help.reader')}</h2>
        <p>{t('settings.help.readerBody')}</p>
      </Card>

      <Card aria-labelledby="help-contact">
        <h2 id="help-contact">{t('settings.help.contact')}</h2>
        <p>{t('settings.help.contactBody')}</p>
        <ul className={styles.links}>
          <li>
            <ExternalLink href={ISSUES_URL}>{t('settings.help.issues')}</ExternalLink>
          </li>
        </ul>
      </Card>
    </Page>
  );
}
