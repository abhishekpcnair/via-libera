// The enlarged figure (D-12): scaled up to fill about 80% of the window, whatever the drawing's own size.
// A native modal dialog: Esc closes it (and only it), and focus goes back to the figure that opened it.
import { useEffect, useRef } from 'react';
import { useT } from '../../i18n/t';
import { Button } from './Button';
import styles from './Lightbox.module.css';

export interface LightboxProps {
  /** The figure to show; null = closed. */
  src: string | null;
  onClose: () => void;
}

export function Lightbox({ src, onClose }: LightboxProps) {
  const { t } = useT();
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (src && !box.current?.open) box.current?.showModal?.();
  }, [src]);

  return (
    <dialog ref={box} className={styles.lightbox} aria-label={t('daily.lightbox')} onClose={onClose}>
      {src && <img src={src} alt={t('statement.figure')} className={styles.big} />}
      <Button onClick={() => box.current?.close()} autoFocus>
        {t('common.close')}
      </Button>
    </dialog>
  );
}
