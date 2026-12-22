// A screen in the 720px column. On mount focus moves to its <h1> (tabIndex -1) and document.title updates.
import { useEffect, useRef, type ReactNode } from 'react';
import { RoadStrip } from '../../app/AppShell';
import { type Key, useT } from '../../i18n/t';

export interface PageProps {
  /** Screen name for document.title (and the visible <h1> unless `heading` is given). */
  title: Key;
  /** A different visible heading (e.g. the wordmark on Welcome). */
  heading?: ReactNode;
  /** Check, practice and mock: the <h1> is for screen readers only and takes no room; the column starts higher. */
  session?: boolean;
  /** A screen outside the app shell (the session end card, the mock confirm): the road strip goes on top (UI-SPEC 1). */
  strip?: boolean;
  children?: ReactNode;
}

export function Page({ title, heading, session = false, strip = false, children }: PageProps) {
  const { t } = useT();
  const h1 = useRef<HTMLHeadingElement>(null);
  const name = t(title);
  const docTitle = t('doc.title', { screen: name });

  useEffect(() => {
    document.title = docTitle;
  }, [docTitle]);

  useEffect(() => {
    h1.current?.focus();
  }, []);

  const page = (
    <main id="main" className={session ? 'col session' : 'col'} tabIndex={-1}>
      <h1 ref={h1} tabIndex={-1} className={session ? 'sr-only' : undefined}>
        {heading ?? name}
      </h1>
      {children}
    </main>
  );
  return strip ? (
    <>
      <RoadStrip />
      {page}
    </>
  ) : (
    page
  );
}
