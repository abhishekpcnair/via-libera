// A date as three labelled lists: day, month by name, year. A native date input follows the browser's language, not the
// interface language (UI-SPEC 7), so an Italian learner could see mm/dd/yyyy. Month names leave nothing to misread.
import { forwardRef, useState } from 'react';
import { useT } from '../../i18n/t';
import styles from './DateField.module.css';

export interface DateFieldProps {
  /** YYYY-MM-DD, or '' for none. The field starts from it. */
  value: string;
  /** The full date, or '' while a part is missing. */
  onChange: (iso: string) => void;
  /** Accessible name of the group. */
  label: string;
  invalid?: boolean;
  /** Id of the error text. */
  describedBy?: string;
}

const YEARS_AHEAD = 3;
const two = (n: number) => String(n).padStart(2, '0');
/** Days in a month (1-12). 29 February stays on offer until a year is chosen. */
const daysIn = (year: number, month: number) => (month ? new Date(year || 2024, month, 0).getDate() : 31);

/** The ref goes to the day list. */
export const DateField = forwardRef<HTMLSelectElement, DateFieldProps>(function DateField(
  { value, onChange, label, invalid = false, describedBy },
  ref,
) {
  const { t, lang } = useT();
  const [part, setPart] = useState(() => {
    const [year = 0, month = 0, day = 0] = value ? value.split('-').map(Number) : [];
    return { year, month, day };
  });
  const [thisYear] = useState(() => new Date().getFullYear());

  const years = Array.from({ length: YEARS_AHEAD + 1 }, (_, i) => thisYear + i);
  if (part.year && !years.includes(part.year)) years.unshift(part.year);
  const monthName = new Intl.DateTimeFormat(lang, { month: 'long' });

  const set = (patch: Partial<typeof part>) => {
    const p = { ...part, ...patch };
    p.day = Math.min(p.day, daysIn(p.year, p.month));
    setPart(p);
    onChange(p.year && p.month && p.day ? `${p.year}-${two(p.month)}-${two(p.day)}` : '');
  };

  const common = { className: styles.select, 'aria-invalid': invalid || undefined, 'aria-describedby': describedBy };
  return (
    <div role="group" aria-label={label} className={styles.group}>
      <select ref={ref} {...common} aria-label={t('date.day')} value={part.day} onChange={(e) => set({ day: Number(e.target.value) })}>
        <option value={0}>{t('date.day')}</option>
        {Array.from({ length: daysIn(part.year, part.month) }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <select {...common} aria-label={t('date.month')} value={part.month} onChange={(e) => set({ month: Number(e.target.value) })}>
        <option value={0}>{t('date.month')}</option>
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {monthName.format(new Date(2024, i, 15))}
          </option>
        ))}
      </select>
      <select {...common} aria-label={t('date.year')} value={part.year} onChange={(e) => set({ year: Number(e.target.value) })}>
        <option value={0}>{t('date.year')}</option>
        {years.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
});
