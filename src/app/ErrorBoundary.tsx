import { Component, type ErrorInfo, type ReactNode } from 'react';
import { t } from '../i18n/t';
import { ErrorCard } from '../ui/shared/ErrorCard';

interface State {
  error: Error | null;
}

/** Last-resort error card. Progress is stored per answer, so it is safe. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <main id="main" className="col">
        <ErrorCard
          message={t('error.title')}
          safe
          actionLabel={t('error.reload')}
          onAction={() => location.reload()}
          details={`${error.name}: ${error.message}`}
        />
      </main>
    );
  }
}
