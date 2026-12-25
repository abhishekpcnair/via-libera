// UI-SPEC 5.1 Welcome / language. The learner has not picked a language yet, so the language buttons, the "free"
// line and the restore links are shown in both languages, each part with its own lang attribute. There are two restore
// links, one per language: each opens the restore dialog in its own language.
// Loading (wordmark only) and the content error are handled by the app root before this screen mounts.
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from 'react';
import { BackupError, type BackupSummary, api } from '../../app/api';
import { goFrom } from '../../app/router';
import { type Lang, fmtDate, fmtNumber, getLang, tIn } from '../../i18n/t';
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
  // back from Setup (D-73): the language already chosen is marked "Current" in its own language
  const current = api.prefs.get().lang;
  const [busy, setBusy] = useState<Lang | null>(null);
  // the language the restore dialog speaks: the one of the link that opened it
  const [dl, setDl] = useState<Lang>(getLang);
  const t = (key: Parameters<typeof tIn>[1], params?: Parameters<typeof tIn>[2]) => tIn(dl, key, params);
  // the language whose button could not be saved: the error is said in it
  const [failed, setFailed] = useState<Lang | null>(null);
  const [restore, setRestore] = useState<Restore>({ state: 'idle' });
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ver = useSyncExternalStore(api.subscribe, api.version);
  const pickedAt = useRef(0);
  // this Welcome is still on screen, and which pick is the latest: a pack that lands after the learner went on to
  // Setup and came Back to a new Welcome never moves them again (DEF-43)
  const alive = useRef(true);
  const pickId = useRef(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Setup opens as soon as the language is saved, not when its help pack has loaded (DEF-43)
  useEffect(() => {
    if (busy && ver > pickedAt.current && api.prefs.get().lang === busy) goFrom('welcome', '/setup');
  }, [busy, ver]);

  const pick = async (lang: Lang) => {
    pickedAt.current = api.version();
    const id = ++pickId.current;
    setBusy(lang);
    setFailed(null);
    try {
      // saving the language also loads its help pack, which may come late; by then the learner may have moved on.
      // Only a learner still on Welcome is moved (DEF-43). Setup keeps its draft across a language change (D-73)
      await api.prefs.set({ lang });
      if (alive.current && id === pickId.current) goFrom('welcome', '/setup');
    } catch {
      if (!alive.current) return;
      setFailed(lang);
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
      // a copy without a language keeps the one of the link that was used
      // a restore skips setup and lands on Today; with no check in the file, "Finish the check" is step 1 (D-25).
      // Only what the copy lacks is written: Today keeps the plan that was saved (US-03, D-40)
      await api.prefs.set({
        ...(p.lang ? {} : { lang: dl }),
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
                // bilingual, as the rest of Welcome: the marker reads the same whichever language is in use (m-13)
                <span id="lang-current" className={styles.langLine}>
                  {ORDER.map((m, k) => (
                    <span key={m} lang={m}>
                      {k > 0 && ' / '}
                      {tIn(m, 'first-run.welcome.current')}
                    </span>
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>

        {failed && (
          <p role="alert" className={styles.error} lang={failed}>
            {tIn(failed, 'first-run.welcome.saveError')}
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

        <div className={styles.restores}>
          {ORDER.map((l) => (
            <Button
              key={l}
              variant="text"
              lang={l}
              className={styles.restore}
              onClick={() => {
                setDl(l);
                file.current?.click();
              }}
              disabled={busy !== null}
            >
              {tIn(l, 'first-run.welcome.restore')}
            </Button>
          ))}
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

      <dialog ref={dialog} lang={dl} aria-labelledby="restore-title" className={styles.dialog} onCancel={() => setRestore({ state: 'idle' })}>
        <h2 id="restore-title">{t('first-run.restore.title')}</h2>
        {restore.state === 'busy' && <p role="status">{t('common.loading')}</p>}
        {restore.state === 'preview' && (
          <>
            <p>
              {restore.summary.lastAnswerTs
                ? t('first-run.restore.summary', { answers: fmtNumber(restore.summary.answers, dl), date: fmtDate(restore.summary.lastAnswerTs, dl) })
                : t('first-run.restore.summaryNoDate', { answers: fmtNumber(restore.summary.answers, dl) })}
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
