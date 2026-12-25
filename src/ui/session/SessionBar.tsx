// The 48px session bar that replaces the top nav during Check, Practice and Mock (UI-SPEC section 3).
// Practice and Check: "Pause" opens a sheet (Continue / Stop for now / See my result now). Esc equals Pause.
// Rules (5.13): a plain Close, no sheet, nothing to save.
// Esc acts only when no dialog is open: an open sheet or lightbox takes it and closes itself.
// Mock: no pause; "Leave the mock" asks once. The timer shows deadline − now (D-34); announced at 5 and 1 minutes only.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { ClockIcon } from '../shared/Icons';
import { announce } from '../shared/LiveRegion';
import styles from './SessionBar.module.css';

export interface SessionBarProps {
  /** Answers given and the total: they fill the thin track under the bar. */
  n: number;
  total: number;
  /** The counter text, e.g. the 1-based position ("12 of 60"); defaults to n of total. */
  countText?: string;
  /** A short label after the count, e.g. the block reason, or a chapter name with its Italian part marked. */
  label?: ReactNode;
  /** The label as plain text, for its tooltip when it is cut; defaults to the label when that is a string. */
  labelText?: string;
  exit: 'pause' | 'leaveMock' | 'close';
  /** "Stop for now": progress is saved, back to Today. Rules: Close. */
  onStop?: () => void;
  /** Check from 25 answers: "See my result now". */
  onSeeResult?: () => void;
  /** Mock: confirmed "Leave". */
  onLeave?: () => void;
  /** Mock: the clock ends here (ms since epoch). */
  deadline?: number | null;
  onTimeUp?: () => void;
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function SessionBar({ n, total, countText, label, labelText, exit, onStop, onSeeResult, onLeave, deadline = null, onTimeUp }: SessionBarProps) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState(() => Date.now());
  const said = useRef({ five: false, one: false, up: false });

  useEffect(() => {
    if (deadline === null) return;
    const id = setInterval(() => {
      const left = deadline - Date.now();
      setNow(Date.now());
      if (left <= 5 * 60_000 && !said.current.five) {
        said.current.five = true;
        announce(t('session.fiveMinutes'));
      }
      if (left <= 60_000 && !said.current.one) {
        said.current.one = true;
        announce(t('session.oneMinute'));
      }
      if (left <= 0 && !said.current.up) {
        said.current.up = true;
        onTimeUp?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline, onTimeUp, t]);

  useEffect(() => {
    // the Esc that closes a dialog (word sheet, lightbox, report sheet) must not go on to open this one: the browser may
    // close the dialog before this listener runs, so a dialog closed a moment ago counts as open (w6 G4)
    let closedAt = -Infinity;
    const onClose = () => {
      closedAt = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      // e.repeat: a held Esc that just closed a sheet must not go on to open this one
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (performance.now() - closedAt < 400) return;
      e.preventDefault();
      if (exit === 'close') onStop?.();
      else dialog.current?.showModal();
    };
    // "close" and "cancel" do not bubble: listen in the capture phase
    document.addEventListener('close', onClose, true);
    document.addEventListener('cancel', onClose, true);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('close', onClose, true);
      document.removeEventListener('cancel', onClose, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [exit, onStop]);

  const left = deadline !== null ? deadline - now : null;
  const close = () => dialog.current?.close();

  return (
    <header className={styles.bar} data-session-bar>
      <div className={styles.road} aria-hidden="true" />
      <div className={left !== null ? `${styles.inner} ${styles.withTimer}` : styles.inner}>
        <p className={styles.progress}>
          <span className={styles.count}>{countText ?? t('session.progress', { n, total })}</span>
          {label && (
            <span className={styles.label} title={labelText ?? (typeof label === 'string' ? label : undefined)}>
              {label}
            </span>
          )}
        </p>
        {left !== null && (
          <p className={`${styles.timer} ${left <= 5 * 60_000 ? styles.warn : ''}`} aria-live="off">
            {left <= 5 * 60_000 && <ClockIcon size={16} />}
            <span className="sr-only">{t('session.timeLeft', { time: mmss(left) })}</span>
            <span aria-hidden="true">{mmss(left)}</span>
          </p>
        )}
        <Button
          variant="outlined"
          className={styles.exit}
          onClick={() => (exit === 'close' ? onStop?.() : dialog.current?.showModal())}
          // the narrow bar shows "Esci" / "Leave"; the name stays the whole label, which starts with the visible word
          aria-label={exit === 'leaveMock' ? t('session.leaveMock') : undefined}
        >
          {exit === 'pause' ? (
            t('session.pause')
          ) : exit === 'close' ? (
            t('common.close')
          ) : (
            <>
              <span className={styles.long}>{t('session.leaveMock')}</span>
              <span className={styles.short}>{t('mock.exit')}</span>
            </>
          )}
        </Button>
      </div>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} style={{ width: `${total ? Math.min(100, (100 * n) / total) : 0}%` }} />
      </div>

      <dialog ref={dialog} className={styles.sheet} aria-labelledby="session-sheet-title">
        {exit === 'pause' ? (
          <>
            <h2 id="session-sheet-title">{t('pause.title')}</h2>
            <p>{t('pause.saved')}</p>
            <div className={styles.actions}>
              <Button variant="filled" onClick={close} autoFocus>
                {t('pause.continue')}
              </Button>
              {onSeeResult && (
                <Button
                  onClick={() => {
                    close();
                    onSeeResult();
                  }}
                >
                  {t('pause.seeResult')}
                </Button>
              )}
              <Button
                onClick={() => {
                  close();
                  onStop?.();
                }}
              >
                {t('pause.stop')}
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 id="session-sheet-title">{t('mockLeave.title')}</h2>
            <p>{t('mockLeave.body')}</p>
            <div className={styles.actions}>
              <Button variant="filled" onClick={close} autoFocus>
                {t('mockLeave.back')}
              </Button>
              <Button
                onClick={() => {
                  close();
                  onLeave?.();
                }}
              >
                {t('mockLeave.leave')}
              </Button>
            </div>
          </>
        )}
      </dialog>
    </header>
  );
}
