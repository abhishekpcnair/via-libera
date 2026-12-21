// UI-SPEC 5.2 Date and minutes. Both inputs have defaults ("No date yet", 30 minutes), so one click passes the screen.
// No Skip button (D-38). A past date is refused inline.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Page } from '../shared/Page';
import styles from './Setup.module.css';

export const SETUP_MINUTES = [15, 30, 45, 60] as const;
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
function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return isoDay(d);
}

export function Setup() {
  const { t } = useT();
  const start = api.prefs.get();
  const [choice, setChoice] = useState<DateChoice>(start.examDate ? 'pick' : 'none');
  const [picked, setPicked] = useState(start.examDate ?? '');
  const [minutes, setMinutes] = useState<number>((SETUP_MINUTES as readonly number[]).includes(start.minutes) ? start.minutes : 30);
  const [dateError, setDateError] = useState<'past' | 'empty' | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [busy, setBusy] = useState(false);
  const dateField = useRef<HTMLInputElement>(null);
  const [focusTick, setFocusTick] = useState(0);

  // "Pick a date" opens the date field and moves focus into it
  useEffect(() => {
    if (focusTick) dateField.current?.focus();
  }, [focusTick]);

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
      <p className={styles.intro}>{t('first-run.setup.intro')}</p>
      <form className={styles.form} onSubmit={(e) => void submit(e)} noValidate>
        <fieldset className={styles.group}>
          <legend className={styles.legend}>{t('first-run.setup.dateLegend')}</legend>
          <div className={styles.options}>
            {radio('exam-date', choice === 'none', () => pickChoice('none'), t('first-run.setup.dateNone'), 'date-none')}
            {MONTHS.map((n) =>
              radio('exam-date', choice === n, () => pickChoice(n), t('first-run.setup.dateMonths', { count: n }), `date-m${n}`),
            )}
            {radio(
              'exam-date',
              choice === 'pick',
              () => {
                setChoice('pick');
                setFocusTick((n) => n + 1);
              },
              t('first-run.setup.datePick'),
              'date-pick',
            )}
          </div>
          {choice === 'pick' && (
            <div className={styles.dateRow}>
              <label htmlFor="exam-date-field" className={styles.fieldLabel}>
                {t('first-run.setup.dateField')}
              </label>
              <input
                ref={dateField}
                id="exam-date-field"
                type="date"
                className={styles.date}
                min={tomorrow()}
                value={picked}
                onChange={(e) => {
                  setPicked(e.target.value);
                  if (dateError) setDateError(check(e.target.value));
                }}
                onBlur={() => picked && setDateError(check(picked))}
                aria-invalid={dateError !== null}
                aria-describedby={dateError ? 'exam-date-error' : undefined}
              />
              {dateError && (
                <p id="exam-date-error" role="alert" className={styles.error}>
                  {t(dateError === 'past' ? 'first-run.setup.datePast' : 'first-run.setup.dateEmpty')}
                </p>
              )}
            </div>
          )}
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.legend}>{t('first-run.setup.minutesLegend')}</legend>
          <div className={`${styles.options} ${styles.minutes}`}>
            {SETUP_MINUTES.map((m) => radio('minutes', minutes === m, () => setMinutes(m), t('first-run.setup.minutesOption', { n: m }), `min-${m}`))}
          </div>
        </fieldset>

        {saveError && (
          <p role="alert" className={styles.error}>
            {t('first-run.setup.saveError')}
          </p>
        )}

        <div>
          <Button type="submit" variant="filled" disabled={busy}>
            {t('first-run.setup.start')}
          </Button>
        </div>
      </form>
    </Page>
  );
}
