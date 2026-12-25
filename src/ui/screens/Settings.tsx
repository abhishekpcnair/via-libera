// Settings (UI-SPEC 5.12): language, text size, theme, minutes, exam date, keyboard shortcuts, backup,
// Help & About, reset. Every change applies at once; "Saved" is announced in the live region.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ChangeEvent, type ReactNode } from 'react';
import {
  BackupError,
  type BackupSummary,
  type ImportReport,
  type Prefs,
  type TextSize,
  type Theme,
  api,
  markBackupSaved,
  resetAll,
  saveBackupFile,
} from '../../app/api';
import { go } from '../../app/router';
import { type Key, type Lang, tIn, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { announce } from '../shared/LiveRegion';
import { DateField } from '../shared/DateField';
import { Page } from '../shared/Page';
import styles from './Settings.module.css';

const MIN_MINUTES = 10;
const MAX_MINUTES = 120;
const STEP = 5;
const RESET_WORDS = ['RESET', 'CANCELLA'];

const LANG_OPTIONS: ReadonlyArray<{ value: Lang; label: Key }> = [
  { value: 'it', label: 'lang.it' },
  { value: 'en', label: 'lang.en' },
];
export const SIZE_OPTIONS: ReadonlyArray<{ value: TextSize; label: Key }> = [
  { value: 0, label: 'settings.textSize.normal' },
  { value: 1, label: 'settings.textSize.large' },
  { value: 2, label: 'settings.textSize.larger' },
];
const THEME_OPTIONS: ReadonlyArray<{ value: Theme; label: Key }> = [
  { value: 'system', label: 'settings.theme.system' },
  { value: 'light', label: 'settings.theme.light' },
  { value: 'dark', label: 'settings.theme.dark' },
];

/** Local YYYY-MM-DD. */
function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** File text; FileReader where Blob.text() is missing (older WebViews, jsdom). */
function readText(file: Blob): Promise<string> {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error ?? new Error('read failed'));
    r.readAsText(file);
  });
}

function clampMinutes(m: number): number {
  const r = Math.round(m / STEP) * STEP;
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, r));
}

/** Open a native <dialog> as modal; falls back to the open attribute where showModal is missing. */
function openModal(d: HTMLDialogElement | null): void {
  if (!d) return;
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

function closeModal(d: HTMLDialogElement | null): void {
  if (!d) return;
  if (typeof d.close === 'function') d.close();
  else d.removeAttribute('open');
}

// ---------- small building blocks ----------

interface ChoiceGroupProps<V extends string | number> {
  legend: string;
  name: string;
  value: V;
  options: ReadonlyArray<{ value: V; label: string; lang?: Lang }>;
  onChange: (v: V) => void | Promise<void>;
  children?: ReactNode;
}

export function ChoiceGroup<V extends string | number>({ legend, name, value, options, onChange, children }: ChoiceGroupProps<V>) {
  // the picked option shows as chosen at once and stays so until the save ends; then the stored value rules again.
  // Without it a controlled radio snaps back to the old value while the save is still running (DEF-23).
  const [picked, setPicked] = useState<V | null>(null);
  const run = useRef(0);
  const pick = (v: V) => {
    const n = ++run.current;
    setPicked(v);
    void Promise.resolve(onChange(v)).finally(() => {
      if (run.current === n) setPicked(null);
    });
  };
  const shown = picked ?? value;
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.choices}>
        {options.map((o) => (
          <label key={String(o.value)} className={styles.choice} lang={o.lang}>
            <input type="radio" name={name} checked={o.value === shown} onChange={() => pick(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
      {children}
    </fieldset>
  );
}

function MinusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M3 9h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M3 9h12M9 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ---------- minutes and exam date ----------

function MinutesStepper({ minutes, onChange }: { minutes: number; onChange: (m: number) => void }) {
  const { t } = useT();
  const id = useId();
  const m = clampMinutes(minutes);
  return (
    <div className={styles.group} role="group" aria-labelledby={`${id}-l`} aria-describedby={`${id}-h`}>
      <span id={`${id}-l`} className={styles.legend}>
        {t('settings.minutes')}
      </span>
      <div className={styles.stepper}>
        <button
          type="button"
          className={styles.stepBtn}
          aria-label={t('settings.minutes.less')}
          disabled={m <= MIN_MINUTES}
          onClick={() => onChange(clampMinutes(m - STEP))}
        >
          <MinusIcon />
        </button>
        <output className={styles.stepValue}>{t('settings.minutes.value', { n: m })}</output>
        <button
          type="button"
          className={styles.stepBtn}
          aria-label={t('settings.minutes.more')}
          disabled={m >= MAX_MINUTES}
          onClick={() => onChange(clampMinutes(m + STEP))}
        >
          <PlusIcon />
        </button>
      </div>
      <p id={`${id}-h`} className={styles.meta}>
        {t('settings.minutes.range')}
      </p>
    </div>
  );
}

function ExamDate({ examDate, onChange }: { examDate: string | null; onChange: (d: string | null) => void }) {
  const { t } = useT();
  const id = useId();
  const [mode, setMode] = useState<'none' | 'pick'>(examDate ? 'pick' : 'none');
  const [draft, setDraft] = useState(examDate ?? '');
  const [error, setError] = useState(false);
  const [today] = useState(() => localDay(new Date()));

  const pickNone = () => {
    setMode('none');
    setError(false);
    if (examDate !== null) onChange(null);
  };

  const change = (v: string) => {
    setDraft(v);
    if (!v) {
      setError(false);
      return;
    }
    if (v <= today) {
      setError(true);
      return;
    }
    setError(false);
    if (v !== examDate) onChange(v);
  };

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{t('settings.examDate')}</legend>
      <div className={styles.choices}>
        <label className={styles.choice}>
          <input type="radio" name={`${id}-date`} checked={mode === 'none'} onChange={pickNone} />
          <span>{t('settings.examDate.none')}</span>
        </label>
        <label className={styles.choice}>
          <input type="radio" name={`${id}-date`} checked={mode === 'pick'} onChange={() => setMode('pick')} />
          <span>{t('settings.examDate.pick')}</span>
        </label>
      </div>
      {mode === 'pick' && (
        <div className={styles.field}>
          <span aria-hidden="true">{t('settings.examDate.field')}</span>
          <DateField
            label={t('settings.examDate.field')}
            value={draft}
            onChange={change}
            invalid={error}
            describedBy={error ? `${id}-err` : undefined}
          />
          {error && (
            <p id={`${id}-err`} className={styles.error}>
              {t('settings.examDate.past')}
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}

// ---------- backup ----------

type SaveState = { kind: 'idle' } | { kind: 'saving' } | { kind: 'done'; text: string } | { kind: 'error' };

/** "Save a copy". Used in the Backup card and in the reset dialog. While it saves the button is aria-disabled, not
 *  disabled: a disabled button drops the keyboard focus to the page, and the learner would start again from the top. */
function useSaveCopy() {
  const { t } = useT();
  const [state, setState] = useState<SaveState>({ kind: 'idle' });
  const run = async () => {
    if (state.kind === 'saving') return;
    setState({ kind: 'saving' });
    try {
      const r = await saveBackupFile();
      // a saved copy clears Today's "Save a copy" reminder, as the reminder's own button does (M-11)
      if (r.where !== 'cancelled') await Promise.resolve().then(() => markBackupSaved()).catch(() => undefined);
      const text =
        r.where === 'cancelled'
          ? t('settings.backup.cancelled')
          : r.where === 'downloads'
            ? t('settings.backup.savedDownloads', { file: r.fileName })
            : t('settings.backup.savedChosen', { file: r.fileName });
      setState({ kind: 'done', text });
    } catch {
      setState({ kind: 'error' });
    }
  };
  return { state, run };
}

function SaveMessage({ state }: { state: SaveState }) {
  const { t } = useT();
  return (
    <p role="status" className={state.kind === 'error' ? styles.error : styles.message}>
      {state.kind === 'saving' && t('settings.backup.saving')}
      {state.kind === 'done' && state.text}
      {state.kind === 'error' && t('settings.backup.saveFailed')}
    </p>
  );
}

type RestoreState =
  | { kind: 'idle' }
  | { kind: 'reading' }
  | { kind: 'preview'; text: string; summary: BackupSummary }
  | { kind: 'restoring' }
  | { kind: 'done'; report: ImportReport }
  | { kind: 'refused'; message: Key };

export interface RestoreCopyProps {
  /** Called after a successful merge (Welcome can use it to skip setup). */
  onRestored?: (report: ImportReport) => void;
}

/** Restore from a copy: read the file, show what it holds (dry run), then merge. Never replaces. */
export function RestoreCopy({ onRestored }: RestoreCopyProps) {
  const { t, fmtDate } = useT();
  const [state, setState] = useState<RestoreState>({ kind: 'idle' });
  const fileInput = useRef<HTMLInputElement>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state.kind === 'preview') confirmBtn.current?.focus();
  }, [state.kind]);

  const refuse = (e: unknown): Key => (e instanceof BackupError && e.code === 'newer-format' ? 'settings.restore.newer' : 'settings.restore.notOurs');

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setState({ kind: 'reading' });
    try {
      const text = await readText(file);
      const summary = await api.backup.preview(text);
      setState({ kind: 'preview', text, summary });
    } catch (err) {
      setState({ kind: 'refused', message: refuse(err) });
    }
  };

  const restore = async (text: string) => {
    setState({ kind: 'restoring' });
    try {
      const report = await api.backup.restore(text);
      setState({ kind: 'done', report });
      onRestored?.(report);
    } catch (err) {
      setState({ kind: 'refused', message: err instanceof BackupError ? refuse(err) : 'settings.restore.failed' });
    }
  };

  // Sessions already on this device are not failures; only sessions that failed to parse are "left out".
  const doneMessage = (r: ImportReport): string => {
    const head = r.answersAdded > 0 ? t('settings.restore.done', { count: r.answersAdded }) : t('settings.restore.unchanged');
    const unreadable = r.sessionsUnreadable ?? 0;
    return unreadable > 0 ? head + ' ' + t('settings.restore.unreadable', { count: unreadable }) : head;
  };

  const busy = state.kind === 'reading' || state.kind === 'restoring';
  const s = state.kind === 'preview' ? state.summary : null;
  // Nothing in the copy is new here: say so and offer no Restore (a merge would change nothing).
  const nothingNew = !!s && s.answers > 0 && s.answersNew === 0 && s.sessionsNew === 0 && s.testsNew === 0;

  return (
    <div className={styles.group}>
      {!s && (
        <div>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-label={t('settings.restore.file')}
            onChange={(e) => void pick(e)}
          />
          <Button variant="outlined" disabled={busy} onClick={() => fileInput.current?.click()}>
            {t('settings.restore')}
          </Button>
        </div>
      )}
      {s && state.kind === 'preview' && (
        <div className={styles.preview}>
          <p>
            {s.answers > 0
              ? t('settings.restore.summary', { count: s.answers, date: fmtDate(s.lastAnswerTs ?? s.lastDay ?? s.exportedAt) })
              : t('settings.restore.empty')}
          </p>
          {nothingNew ? (
            <>
              <p>{t('settings.restore.allHere')}</p>
              <div className={styles.actions}>
                <Button ref={confirmBtn} variant="outlined" onClick={() => setState({ kind: 'idle' })}>
                  {t('settings.restore.close')}
                </Button>
              </div>
            </>
          ) : (
            <>
              {s.answers > 0 && <p>{t('settings.restore.newHere', { count: s.answersNew })}</p>}
              <p className={styles.meta}>{t('settings.restore.merge')}</p>
              <div className={styles.actions}>
                <Button ref={confirmBtn} variant="filled" onClick={() => void restore(state.text)}>
                  {t('settings.restore.confirm')}
                </Button>
                <Button variant="outlined" onClick={() => setState({ kind: 'idle' })}>
                  {t('settings.restore.cancel')}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
      <p role="status" className={state.kind === 'refused' ? styles.error : styles.message}>
        {state.kind === 'reading' && t('settings.restore.reading')}
        {state.kind === 'restoring' && t('settings.restore.restoring')}
        {state.kind === 'refused' && t(state.message)}
        {state.kind === 'done' &&
          doneMessage(state.report)}
      </p>
    </div>
  );
}

function BackupCard() {
  const { t } = useT();
  const save = useSaveCopy();
  return (
    <Card aria-labelledby="settings-backup">
      <h2 id="settings-backup">{t('settings.backup')}</h2>
      <p className={styles.meta}>{t('settings.backup.intro')}</p>
      <p className={styles.meta}>{t('settings.backup.clearWarn')}</p>
      <div className={styles.group}>
        <div>
          <Button variant="outlined" aria-disabled={save.state.kind === 'saving' || undefined} onClick={() => void save.run()}>
            {t('settings.backup.save')}
          </Button>
        </div>
        <SaveMessage state={save.state} />
      </div>
      <RestoreCopy />
    </Card>
  );
}

// ---------- reset ----------

function ResetCard() {
  const { t } = useT();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [word, setWord] = useState('');
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle');
  const save = useSaveCopy();
  const ok = RESET_WORDS.includes(word.trim().toUpperCase());

  const open = () => {
    setWord('');
    setState('idle');
    openModal(dialog.current);
  };
  const close = () => {
    closeModal(dialog.current);
    opener.current?.focus();
  };
  const reset = async () => {
    if (!ok) return;
    setState('working');
    try {
      await resetAll();
      closeModal(dialog.current);
      go('/welcome', { replace: true });
    } catch {
      setState('error');
    }
  };

  return (
    <Card aria-labelledby="settings-reset">
      <h2 id="settings-reset">{t('settings.reset')}</h2>
      <p className={styles.meta}>{t('settings.reset.intro')}</p>
      <div>
        <Button ref={opener} variant="danger" onClick={open}>
          {t('settings.reset.open')}
        </Button>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-b`}
        onClose={() => opener.current?.focus()}
      >
        <div className={styles.dialogBody}>
          <h2 id={`${id}-t`}>{t('settings.reset.title')}</h2>
          <p id={`${id}-b`}>{t('settings.reset.body')}</p>
          <div>
            <Button variant="filled" aria-disabled={save.state.kind === 'saving' || undefined} onClick={() => void save.run()}>
              {t('settings.reset.saveFirst')}
            </Button>
          </div>
          <SaveMessage state={save.state} />
          <form
            className={styles.field}
            onSubmit={(e) => {
              e.preventDefault();
              void reset();
            }}
          >
            <label htmlFor={`${id}-w`}>{t('settings.reset.type', { word: t('settings.reset.word') })}</label>
            <input
              id={`${id}-w`}
              className={styles.input}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            {state === 'error' && (
              <p role="alert" className={styles.error}>
                {t('settings.reset.failed')}
              </p>
            )}
            <div className={styles.actions}>
              <Button type="submit" variant="danger" disabled={!ok || state === 'working'}>
                {state === 'working' ? t('settings.reset.working') : t('settings.reset.confirm')}
              </Button>
              <Button variant="outlined" onClick={close}>
                {t('settings.reset.cancel')}
              </Button>
            </div>
          </form>
        </div>
      </dialog>
    </Card>
  );
}

// ---------- the screen ----------

export function Settings() {
  const { t } = useT();
  useSyncExternalStore(api.subscribe, api.version);
  const prefs = api.prefs.get();
  const [failed, setFailed] = useState(false);

  const save = async (patch: Partial<Prefs>) => {
    try {
      await api.prefs.set(patch);
      setFailed(false);
      const l = patch.lang ?? api.prefs.get().lang ?? 'it';
      announce(tIn(l, 'settings.saved'));
    } catch {
      setFailed(true);
    }
  };

  return (
    <Page title="screen.settings">
      {failed && (
        <p role="alert" className={styles.error}>
          {t('settings.saveFailed')}
        </p>
      )}

      <Card>
        <ChoiceGroup
          legend={t('settings.language')}
          name="settings-lang"
          value={prefs.lang ?? 'it'}
          options={LANG_OPTIONS.map((o) => ({ value: o.value, label: t(o.label), lang: o.value }))}
          onChange={(lang) => save({ lang })}
        />
        <ChoiceGroup
          legend={t('settings.textSize')}
          name="settings-size"
          value={prefs.textSize}
          options={SIZE_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))}
          onChange={(textSize) => save({ textSize })}
        />
        <ChoiceGroup
          legend={t('settings.theme')}
          name="settings-theme"
          value={prefs.theme}
          options={THEME_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))}
          onChange={(theme) => save({ theme })}
        />
      </Card>

      <Card>
        <MinutesStepper minutes={prefs.minutes} onChange={(minutes) => void save({ minutes })} />
        <ExamDate examDate={prefs.examDate} onChange={(examDate) => void save({ examDate })} />
        <fieldset className={styles.group}>
          <legend className={styles.legend}>{t('settings.keys')}</legend>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={prefs.keys}
              onChange={(e) => void save({ keys: e.target.checked })}
              aria-describedby="settings-keys-help"
            />
            <span>{t('settings.keys.label')}</span>
          </label>
          <p id="settings-keys-help" className={styles.meta}>
            {t('settings.keys.help')}
          </p>
        </fieldset>
      </Card>

      <BackupCard />

      <Card aria-labelledby="settings-help">
        <h2 id="settings-help">{t('settings.helpAbout')}</h2>
        <ul className={styles.links}>
          <li>
            <a href="#/help">{t('settings.helpLink')}</a>
          </li>
          <li>
            <a href="#/about">{t('settings.aboutLink')}</a>
          </li>
        </ul>
      </Card>

      <ResetCard />
    </Page>
  );
}
