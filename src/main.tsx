import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './app/App';
import { inLiveSession } from './app/api';
import { startOffline } from './platform/offline';
import { startUpdateChecks } from './platform/updater';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

// The web build works offline through the service worker vite-plugin-pwa writes (sw.js, autoUpdate). The Windows
// app (Tauri) ships its files and runs without one; dev serves no sw.js. startOffline follows the first install for
// the progress bar in the check intro (D-65).
if (import.meta.env.PROD && !('__TAURI_INTERNALS__' in window) && 'serviceWorker' in navigator) {
  startOffline(() => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }));
}

// The Windows app asks GitHub for an update at launch and then once a day, never during a session (W3, D-54).
// Nothing runs on the web.
startUpdateChecks({ inSession: inLiveSession });

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
