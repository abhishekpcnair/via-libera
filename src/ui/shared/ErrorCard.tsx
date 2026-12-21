// One card in the column: what happened, that progress is safe (only if true), one button,
// and "Copy details" (app version, screen, error text; never answers).
import { useT } from '../../i18n/t';
import { Button } from './Button';
import { Card } from './Card';

export interface ErrorCardProps {
  message: string;
  /** Say "Your progress is safe." only when it is true. */
  safe?: boolean;
  actionLabel: string;
  onAction: () => void;
  /** Error text for "Copy details". */
  details?: string;
}

export function ErrorCard({ message, safe = false, actionLabel, onAction, details }: ErrorCardProps) {
  const { t } = useT();
  const copy = () => {
    const text = [`Via Libera ${import.meta.env.VITE_APP_VERSION ?? 'dev'}`, location.hash || '#/', details ?? message].join('\n');
    void navigator.clipboard?.writeText(text);
  };
  return (
    <Card role="alert">
      <p>{message}</p>
      {safe && <p>{t('error.safe')}</p>}
      <div>
        <Button variant="filled" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
      <div>
        <Button variant="text" onClick={copy}>
          {t('error.copy')}
        </Button>
      </div>
    </Card>
  );
}
