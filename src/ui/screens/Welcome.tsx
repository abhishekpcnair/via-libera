// UI-SPEC 5.1 Welcome / language. The learner has not picked a language yet, so the language buttons, the "free"
// line and the restore link are shown in both languages, each part with its own lang attribute.
// Loading (wordmark only) and the content error are handled by the app root before this screen mounts.
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from 'react';
import { BackupError, type BackupSummary, api } from '../../app/api';
import { goFrom } from '../../app/router';
import { type Lang, getLang, tIn, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Page } from '../shared/Page';
import { closeDialog, openDialog, readFileText } from './firstRunDialog';
import { noteRestored } from './restoredNote';
import styles from './Welcome.module.css';

const ORDER: readonly Lang[] = ['it', 'en'];
const NAME = { it: 'lang.it', en: 'lang.en' } as const;

type Restore =
  | { state: 'idle' }
  | { state: 'busy' }
  | { state: 'preview'; text: string; summary: BackupSummary }
  | { state: 'error'; message: string };

export function Welcome() {
  const { t, fmtDate, fmtNumber } = useT();
  // back from Setup (D-69): the language already chosen is marked "Current" in its own language
  const current = api.prefs.get().lang;
  const [busy, setBusy] = useState<Lang | null>(null);
  const [failed, setFailed] = useState(false);
  const [restore, setRestore] = useState<Restore>({ state: 'idle' });
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ver = useSyncExternalStore(api.subscribe, api.version);
  const pickedAt = useRef(0);

  // Setup opens as soon as the language is saved, not when its help pack has loaded (DEF-43)
  useEffect(() => {
    if (busy && ver > pickedAt.current && api.prefs.get().lang === busy) goFrom('welcome', '/setup');
  }, [busy, ver]);

  const pick = async (lang: Lang) => {
    pickedAt.current = api.version();
    setBusy(lang);
    setFailed(false);
    try {
      // saving the language also loads its help pack, which may come late; by then the learner may have moved on.
      // Only a learner still on Welcome is moved (DEF-43). Setup keeps its draft across a language change (D-69)
      await api.prefs.set({ lang });
      goFrom('welcome', '/setup');
    } catch {
      setFailed(true);
      setBusy(null);
    }
  };

  const restoreError = (err: unknown): string => {
    if (err instanceof BackupError) {
      if (err.code === 'newer-format') return t('first-run.restore.newer');
      if (err.code === 'not-backup' || err.code === 'not-json') return t('first-run.restore.notCopy');
    }
    return t('first-run.restore.failed');
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setRestore({ state: 'busy' });
    openDialog(dialog.current);
    try {
      const text = await readFileText(f);
      const summary = await api.backup.preview(text);
      setRestore({ state: 'preview', text, summary });
    } catch (err) {
      setRestore({ state: 'error', message: restoreError(err) });
    }
  };

  const cancel = () => {
    closeDialog(dialog.current);
    setRestore({ state: 'idle' });
  };

  const doRestore = async (text: string) => {
    setRestore({ state: 'busy' });
    try {
      const report = await api.backup.restore(text);
      // Today confirms it for one visit, in the restored language (UI-SPEC 5.12)
      noteRestored(report.answersAdded);
      const p = api.prefs.get();
      // a restore skips setup and lands on Today; with no check in the file, "Finish the check" is step 1 (D-25).
      // Only what the copy lacks is written: Today keeps the plan that was saved (US-03, D-40)
      await api.prefs.set({
        ...(p.lang ? {} : { lang: getLang() }),
        ...(p.setupDone ? {} : { setupDone: true }),
        ...(p.checkState === 'none' ? { checkState: 'partial' as const } : {}),
      });
      closeDialog(dialog.current);
      goFrom('welcome', '/today');
    } catch (err) {
      setRestore({ state: 'error', message: restoreError(err) });
    }
  };

  return (
    <Page title="screen.welcome" heading={t('app.name')}>
      <div className={styles.body}>
        <div role="group" aria-label={ORDER.map((l) => tIn(l, 'first-run.welcome.langGroup')).join(' / ')} className={styles.langs}>
          {ORDER.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              className={styles.lang}
              onClick={() => void pick(l)}
              disabled={busy !== null}
              aria-busy={busy === l}
              aria-describedby={current === l ? 'lang-current' : undefined}
            >
              <span className={styles.langName}>{tIn(l, NAME[l])}</span>
              <span className={styles.langLine}>{tIn(l, 'first-run.welcome.promise')}</span>
              {current === l && (
                <span id="lang-current" className={styles.langLine}>
                  {tIn(l, 'first-run.welcome.current')}
                </span>
              )}
            </button>
          ))}
        </div>

        {failed && (
          <p role="alert" className={styles.error}>
            {t('first-run.welcome.saveError')}
          </p>
        )}

        <p className={styles.small}>
          {ORDER.map((l) => (
            <span key={l} lang={l} className={styles.line}>
              {tIn(l, 'first-run.welcome.free')}
            </span>
          ))}
        </p>

        <p className={styles.narrow}>
          {ORDER.map((l) => (
            <span key={l} lang={l} className={styles.line}>
              {tIn(l, 'first-run.welcome.narrow')}
            </span>
          ))}
        </p>

        <div>
          <Button variant="text" className={styles.restore} onClick={() => file.current?.click()} disabled={busy !== null}>
            {ORDER.map((l, i) => (
              <span key={l}>
                {i > 0 && (
                  <span className={styles.sep} aria-hidden="true">
                    ·
                  </span>
                )}
                <span lang={l}>{tIn(l, 'first-run.welcome.restore')}</span>
              </span>
            ))}
          </Button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void onFile(e)}
            data-testid="restore-file"
          />
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="restore-title" className={styles.dialog} onCancel={() => setRestore({ state: 'idle' })}>
        <h2 id="restore-title">{t('first-run.restore.title')}</h2>
        {restore.state === 'busy' && <p role="status">{t('common.loading')}</p>}
        {restore.state === 'preview' && (
          <>
            <p>
              {restore.summary.lastAnswerTs
                ? t('first-run.restore.summary', { answers: fmtNumber(restore.summary.answers), date: fmtDate(restore.summary.lastAnswerTs) })
                : t('first-run.restore.summaryNoDate', { answers: fmtNumber(restore.summary.answers) })}
            </p>
            <p>{t('first-run.restore.merge')}</p>
            <div className={styles.actions}>
              <Button variant="filled" onClick={() => void doRestore(restore.text)} autoFocus>
                {t('first-run.restore.confirm')}
              </Button>
              <Button onClick={cancel}>{t('first-run.restore.cancel')}</Button>
            </div>
          </>
        )}
        {restore.state === 'error' && (
          <>
            <p role="alert">{restore.message}</p>
            <div className={styles.actions}>
              <Button variant="filled" onClick={cancel} autoFocus>
                {t('common.close')}
              </Button>
            </div>
          </>
        )}
      </dialog>
    </Page>
  );
}
