// UI-SPEC 5.2 Date and minutes. Both inputs have defaults ("No date yet", 30 minutes), so one click passes the screen.
// No Skip button (D-38). A past date is refused inline. "Back" opens the language choice; what was entered is kept as a
// draft on every change, so the link and the browser's Back both find it again (D-73).
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { type TextSize, api, kvGet, kvSet } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { DateField } from '../shared/DateField';
import { Page } from '../shared/Page';
import { ChoiceGroup, SIZE_OPTIONS } from './Settings';
import styles from './Setup.module.css';

export const SETUP_MINUTES = [15, 20, 30, 45, 60] as const;
type DateChoice = 'none' | 1 | 2 | 3 | 'pick';
const MONTHS = [1, 2, 3] as const;

const pad = (n: number) => String(n).padStart(2, '0');
/** Local YYYY-MM-DD. */
export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
/** Today plus n months, clamped to the end of a shorter month. */
export function monthsAhead(n: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth() + n, 1, 12);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(from.getDate(), last));
  return isoDay(d);
}
/** The settings key of the Setup draft, cleared by "Start the check" (D-73). */
const DRAFT_KEY = 'setupDraft';
interface Draft {
  choice: DateChoice;
  picked: string;
  minutes: number;
}
function readDraft(): Draft | null {
  const d = kvGet(DRAFT_KEY) as Partial<Draft> | null | undefined;
  if (!d || typeof d !== 'object') return null;
  const choiceOk = d.choice === 'none' || d.choice === 'pick' || (MONTHS as readonly unknown[]).includes(d.choice);
  if (!choiceOk || typeof d.picked !== 'string' || !(SETUP_MINUTES as readonly unknown[]).includes(d.minutes)) return null;
  return d as Draft;
}

function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return isoDay(d);
}

export function Setup() {
  const { t } = useT();
  const [start] = useState(() => {
    const p = api.prefs.get();
    const minutes = (SETUP_MINUTES as readonly number[]).includes(p.minutes) ? p.minutes : 30;
    return readDraft() ?? { choice: (p.examDate ? 'pick' : 'none') as DateChoice, picked: p.examDate ?? '', minutes };
  });
  const [choice, setChoice] = useState<DateChoice>(start.choice);
  const [picked, setPicked] = useState(start.picked);
  const [minutes, setMinutes] = useState<number>(start.minutes);
  // a date left invalid shows its error again on return
  const [dateError, setDateError] = useState<'past' | 'empty' | null>(() =>
    start.choice === 'pick' && start.picked && start.picked < tomorrow() ? 'past' : null,
  );
  const [saveError, setSaveError] = useState(false);
  // m-14: larger text is offered here too, the same control as in Settings; it applies at once
  const [textSize, setTextSize] = useState<TextSize>(() => api.prefs.get().textSize);
  const pickSize = async (v: TextSize) => {
    setTextSize(v);
    try {
      await api.prefs.set({ textSize: v });
    } catch {
      setSaveError(true);
    }
  };
  const [busy, setBusy] = useState(false);
  // "Pick a date" opens the date field but leaves focus on the radio: the arrow keys keep moving through the choices,
  // and Tab reaches the day, month and year lists, which follow the radio
  const dateField = useRef<HTMLSelectElement>(null);

  // every change is kept as a draft (not on mount: opening Setup writes nothing)
  const opened = useRef(false);
  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      return;
    }
    kvSet(DRAFT_KEY, { choice, picked, minutes } satisfies Draft).catch(() => undefined);
  }, [choice, picked, minutes]);

  const pickChoice = (c: DateChoice) => {
    setChoice(c);
    setDateError(null);
  };

  const check = (v: string): 'past' | 'empty' | null => (!v ? 'empty' : v < tomorrow() ? 'past' : null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    let examDate: string | null = null;
    if (choice === 'pick') {
      const err = check(picked);
      setDateError(err);
      if (err) {
        dateField.current?.focus();
        return;
      }
      examDate = picked;
    } else if (choice !== 'none') {
      examDate = monthsAhead(choice);
    }
    setBusy(true);
    setSaveError(false);
    try {
      await api.prefs.set({ examDate, minutes, setupDone: true });
      await kvSet(DRAFT_KEY, null).catch(() => undefined);
      go('/check');
    } catch {
      setSaveError(true);
      setBusy(false);
    }
  };

  const radio = (name: string, checked: boolean, onChange: () => void, label: string, id: string) => (
    <label key={id} className={`${styles.option} ${checked ? styles.on : ''}`} htmlFor={id}>
      <input id={id} type="radio" name={name} checked={checked} onChange={onChange} className={styles.radio} />
      <span>{label}</span>
    </label>
  );

  return (
    <Page title="screen.setup">
      <p>
        <a className={styles.back} href="#/welcome">
          {t('nav.back')}
        </a>
      </p>
      <p className={styles.intro}>{t('first-run.setup.intro')}</p>
      <form className={styles.form} onSubmit={(e) => void submit(e)} noValidate>
        <fieldset className={styles.group}>
          <legend className={styles.legend}>{t('first-run.setup.dateLegend')}</legend>
          <div className={`${styles.options} ${styles.dates}`}>
            {radio('exam-date', choice === 'none', () => pickChoice('none'), t('first-run.setup.dateNone'), 'date-none')}
            {MONTHS.map((n) =>
              radio('exam-date', choice === n, () => pickChoice(n), t('first-run.setup.dateMonths', { count: n }), `date-m${n}`),
            )}
            {radio('exam-date', choice === 'pick', () => pickChoice('pick'), t('first-run.setup.datePick'), 'date-pick')}
            {choice === 'pick' && (
              <DateField
                ref={dateField}
                label={t('first-run.setup.dateField')}
                value={picked}
                onChange={(v) => {
                  setPicked(v);
                  setDateError(v ? check(v) : null);
                }}
                invalid={dateError !== null}
                describedBy={dateError ? 'exam-date-error' : undefined}
              />
            )}
          </div>
          {dateError && (
            <p id="exam-date-error" role="alert" className={styles.error}>
              {t(dateError === 'past' ? 'first-run.setup.datePast' : 'first-run.setup.dateEmpty')}
            </p>
          )}
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.legend}>{t('first-run.setup.minutesLegend')}</legend>
          <div className={`${styles.options} ${styles.minutes}`}>
            {SETUP_MINUTES.map((m) => radio('minutes', minutes === m, () => setMinutes(m), t('first-run.setup.minutesOption', { n: m }), `min-${m}`))}
          </div>
        </fieldset>

        <ChoiceGroup
          legend={t('first-run.setup.textSize')}
          name="setup-size"
          value={textSize}
          options={SIZE_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))}
          onChange={pickSize}
        />

        {saveError && (
          <p role="alert" className={styles.error}>
            {t('first-run.setup.saveError')}
          </p>
        )}

        {/* pinned to the bottom of the window while the cards scroll, so "Start the check" is always in view (390x844) */}
        <div className={styles.submit}>
          <Button type="submit" variant="filled" disabled={busy}>
            {t('first-run.setup.start')}
          </Button>
        </div>
      </form>
    </Page>
  );
}
