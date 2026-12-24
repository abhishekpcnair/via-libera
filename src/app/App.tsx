// Root: boot (store, content, window lock), first-run guards (D-03), shell and screen switch.
import { lazy, Suspense, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useT } from '../i18n/t';
import { About } from '../ui/screens/About';
import { Check } from '../ui/screens/Check';
import { Debrief } from '../ui/screens/Debrief';
import { FirstRunHint } from '../ui/screens/FirstRunHints';
import { Help } from '../ui/screens/Help';
import { Licences } from '../ui/screens/Licences';
import { Mistakes } from '../ui/screens/Mistakes';
import { Mock } from '../ui/screens/Mock';
import { Practice } from '../ui/screens/Practice';
import { Privacy } from '../ui/screens/Privacy';
import { Progress } from '../ui/screens/Progress';
import { Result } from '../ui/screens/Result';
import { Revision } from '../ui/screens/Revision';
import { Session } from '../ui/screens/Session';
import { Settings } from '../ui/screens/Settings';
import { Setup } from '../ui/screens/Setup';
import { Today } from '../ui/screens/Today';
import { Welcome } from '../ui/screens/Welcome';
import { Words } from '../ui/screens/Words';
import { ErrorCard } from '../ui/shared/ErrorCard';
import { LiveRegion, clearAnnouncement } from '../ui/shared/LiveRegion';
import { api, type Prefs } from './api';
import { AppShell, RoadStrip } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { type RouteName, go, useRoute } from './router';

/** Stats is its own chunk (D-71): read now and then, so it is not in the first load. */
const Stats = lazy(() => import('../ui/screens/Stats').then((m) => ({ default: m.Stats })));

type Boot = { state: 'loading' } | { state: 'ready'; lock: 'ok' | 'elsewhere' } | { state: 'error'; detail: string };

/** Routes that replace the top bar with the session bar. */
const SESSION_ROUTES: ReadonlySet<RouteName> = new Set(['check', 'session', 'mock', 'revision']);

/** Where the first-run rules send the learner, or null when the route is allowed (D-03). Until the check starts the
 *  learner can go back to the language and to Setup (D-72). */
export function guard(route: RouteName, p: Prefs): RouteName | null {
  if (!p.lang) return route === 'welcome' ? null : 'welcome';
  if (p.checkState === 'none') {
    if (route === 'welcome' || route === 'setup' || route === 'check') return null;
    return p.setupDone ? 'check' : 'setup';
  }
  if (route === 'welcome' || route === 'setup') return 'today';
  return null;
}

function Screen({ name }: { name: RouteName }) {
  switch (name) {
    case 'welcome':
      return <Welcome />;
    case 'setup':
      return <Setup />;
    case 'check':
      return <Check />;
    case 'result':
      return <Result />;
    case 'today':
      return <Today />;
    case 'session':
      return <Session />;
    case 'mock':
      return <Mock />;
    case 'debrief':
      return <Debrief />;
    case 'mistakes':
      return <Mistakes />;
    case 'words':
      return <Words />;
    case 'progress':
      return <Progress />;
    case 'stats':
      return (
        <Suspense fallback={null}>
          <Stats />
        </Suspense>
      );
    case 'settings':
      return <Settings />;
    case 'about':
      return <About />;
    case 'help':
      return <Help />;
    case 'licences':
      return <Licences />;
    case 'privacy':
      return <Privacy />;
    case 'practice':
      return <Practice />;
    case 'revision':
      return <Revision />;
  }
}

function Ready() {
  const route = useRoute();
  useSyncExternalStore(api.subscribe, api.version);
  const prefs = api.prefs.get();
  const redirect = guard(route.name, prefs);
  const name = redirect ?? route.name;

  useEffect(() => {
    if (redirect) go(`/${redirect}`, { replace: true });
  }, [redirect]);

  // Empty the live region on every route change, before the new screen's own effects can announce (UI-SPEC 11):
  // a practice verdict or "Saved" must never be read on the next screen, least of all in a mock or the check.
  useLayoutEffect(() => {
    clearAnnouncement();
  }, [route.path]);

  if (SESSION_ROUTES.has(name)) return <Screen name={name} />;
  return (
    <AppShell
      route={name}
      tabs={!!prefs.lang && prefs.checkState !== 'none'}
      progressHint={name === 'today' ? <FirstRunHint at="progress" /> : undefined}
    >
      <Screen name={name} />
    </AppShell>
  );
}

function Root() {
  const { t } = useT();
  const [boot, setBoot] = useState<Boot>({ state: 'loading' });

  useEffect(() => {
    let alive = true;
    api.init().then(
      (r) => alive && setBoot({ state: 'ready', lock: r.lock }),
      (e: unknown) => alive && setBoot({ state: 'error', detail: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      alive = false;
    };
  }, []);

  if (boot.state === 'loading') return <RoadStrip />; // TODO: grey skeleton after 300ms (UI-SPEC section 4)
  if (boot.state === 'error')
    return (
      <>
        <RoadStrip />
        <main id="main" className="col">
          <ErrorCard message={t('error.content')} actionLabel={t('common.tryAgain')} onAction={() => location.reload()} details={boot.detail} />
        </main>
      </>
    );
  if (boot.lock === 'elsewhere')
    return (
      <>
        <RoadStrip />
        <main id="main" className="col">
          <ErrorCard message={t('lock.otherWindow')} actionLabel={t('common.tryAgain')} onAction={() => location.reload()} />
        </main>
      </>
    );
  return <Ready />;
}

export function App() {
  return (
    <ErrorBoundary>
      <LiveRegion />
      <Root />
    </ErrorBoundary>
  );
}
