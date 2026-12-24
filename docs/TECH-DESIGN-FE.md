**English** · [Italiano](it/TECH-DESIGN-FE.md)

# Tech design: front end

Owner: Front-end engineer. Covers `src/ui`, `src/i18n`, the PWA and the Tauri shell.
The engine (`src/model`) and storage (`src/store`) are in the back-end design; this file only says how the UI uses them. Decisions cited as D-nn are in `DECISIONS.md`.

## 1. What we start from
`patente-web.html` is already React 18. It uses hooks and a `h('div.card.ok', props, …kids)` wrapper around `createElement`, about 45 components in one script, about 1,000 lines of global CSS with short class names, one `App` that holds `view` in `useState`, and `localStorage` plus a server for data.

## 2. Decisions in short
| Topic | Decision |
|---|---|
| Markup | TSX. `h()` is dropped. |
| Routing | Own hash router, about 40 lines. No router library. |
| State | `useSyncExternalStore` over the engine snapshot; `useReducer` for a running session. No state library. |
| i18n | Own typed `t()`; ESLint flags literal text in TSX. |
| CSS | `tokens.css` + `base.css` global, CSS Modules for each screen and component. |
| PWA | `vite-plugin-pwa`, `generateSW`, precache everything, update on prompt. |
| Desktop | Tauri 2, same build, no service worker, a small platform adapter. |
| Bundle | One bundle. No `React.lazy` (only the Progress chart, if it proves heavy). |

## 3. Folder layout
```
src/
  main.tsx            mount, load prefs, take the window lock, register the service worker (web only)
  app/                App.tsx, router.ts, AppShell (nav, gear), providers.tsx, ErrorBoundary
  ui/
    screens/          Welcome Setup Check Result Today Practice Session Debrief Mistakes
                      Progress Revision Settings About   (one folder each: X.tsx, X.module.css)
    session/          Answers Verdict MockRail MockConfirm SessionBar useSession.ts
    shared/           Button Notice EmptyState Skeleton Segmented Stepper Dialog Fig Lightbox
                      Statement MarkedText WhyLine NoteFold Road MockChart TopicBar Hint
    hooks/            useEngine useView usePrefs useLiveRegion useReducedMotion useFocusOnRoute
    dev/              Gallery (dev builds only)
  i18n/               index.ts (t, useT, setLang) it.json en.json
  platform/           index.ts  web.ts  tauri.ts   (save file, open link, update check, persist)
  styles/             tokens.css base.css fonts.css
```
- `Words` is a section inside `Mistakes`; `Verdict` lives under `session/`.
- Rule: `ui/` imports `model/` and `store/` only through `hooks/`. `model/` never imports React. ESLint `no-restricted-imports` enforces it.

## 4. Routing
- Hash routes, so GitHub Pages (served under `/via-libera/`) and Tauri both work with no server rewrites, and the Back button works.
- Routes: `#/welcome #/setup #/check #/result #/today #/practice #/mistakes #/mistakes/words #/progress #/settings #/about #/session #/revision/:chapter`, plus `#/dev/gallery` in dev builds.
- `router.ts` exports `useRoute()` (parses `location.hash`, listens to `hashchange`) and `go(path)`. Unknown hash goes to `#/today`.
- Guards in `App.tsx` (D-03):
  - no language chosen → `welcome`;
  - `checkState = none` and setup not done → `setup`, then `check`;
  - `checkState = partial` or `done` → the app is open; Today carries "Finish the check" while partial;
  - a restore from Welcome skips setup and goes to `today`;
  - the window lock is held elsewhere → the "already open in another window" card.
- A session is state, not a URL. Reload restores it from the store. **Back** leaves to Today; the session is saved and Today shows "Continue" (for a mock, with the time left). No history tricks, no dialog on Back.

## 5. State
Three kinds, kept apart (contract in TECH-DESIGN-BE section 5, D-21):
1. **Engine snapshot**: `useEngine()` wraps `engine.subscribe` and `engine.getState` with `useSyncExternalStore`. The snapshot is immutable and already in memory, so reads are synchronous. Writes go through `engine.answer(ev)` and the other store functions, never from components directly.
2. **Views**: `useView(resultView | todayView | debriefNext | mistakesView | progressView)` reads the selectors in `src/model/view.ts`, memoised on the snapshot version. The UI never calls `replay` or `buildPlan`. The day's plan is stored by the engine and does not change while the learner looks at it. No Web Worker.
3. **Screen state**: `useState`/`useReducer` in the component. The session uses `useSession` (a reducer: `answer`, `next`, `pause`, `leave`, `handIn`, `tick`). The verdict is shown from the bank row at once; the write follows. A store error shows the error card.

**Mock clock** (D-34): the session stores `startedAt` and `deadline`; the display is `deadline − Date.now()`, so hidden-tab timer throttling does not matter. There is no pause. On restore: before the deadline the mock resumes; after it the mock is marked abandoned and a notice is shown. Time up while open hands in.

Context providers: `Bank` (loaded content), `Prefs`, `Lang`. Nothing else is global.
Theme, text size and language are mirrored to `localStorage`, and a tiny script in `index.html` applies them before first paint (no flash). Theme default is "Same as system".

## 6. i18n
- `en.json` is the source of the key type: `type Key = keyof typeof en`. A missing or misspelt key fails `tsc`.
- `t(key, params?)`: `{name}` placeholders; plurals as `key_one` / `key_other` picked by `Intl.PluralRules`; dates and numbers by `Intl` with the UI language.
- `useT()` re-renders on language change; the switch needs no reload. `<html lang>` follows the UI language; every statement carries `lang="it"`.
- Rich text uses `<T k="…" parts={{b: <strong/>}}/>`. No HTML strings in translations.
- Keys are named by screen: `today.next`, `mock.handIn`. Each engine reason code has a key `reason.<code>`; a Vitest check proves IT and EN exist for every code.
- Content packs (`content/lang/<code>/`) are data, loaded by `Bank`, and are not part of `t()`. Chapter names for EN come from `lang/en/topics.json`.
- VERO and FALSO are keys with the same Italian value in both files (exam wording). "Non lo so" follows the interface language ("I don't know"), D-06.

**Lint rule for hard-coded strings** (a warning from v0.1, an error from v0.4)
- `react/jsx-no-literals` (`noStrings: true`, `ignoreProps: false`) on `src/ui/**` and `src/app/**`, with a short allow list for punctuation and digits.
- `no-restricted-syntax` for string literals on `aria-label`, `title`, `placeholder`, `alt`.
- `tools/check-i18n.mjs` in CI: `it.json` and `en.json` have the same keys and placeholders, and no unused keys.

## 7. Porting from `h()` to TSX
Decision: **TSX**. Reasons: typed props, lint support for i18n and accessibility, and it is what any contributor expects.

v0.1 scope (D-36): the model, the store and only the screens US-01 to US-03 need: **Today, Session (practice and mock), Debrief, bare Settings with backup**. Mistakes, Words and Progress are built once, to spec, in v0.3.
1. Cut those components out of the script along the existing `function X(…)` boundaries. Keep names.
2. Convert `h('tag.a.b', props, kids)` to TSX by hand. No codemod.
3. Add prop types. `B` (bank) and `m` (model) props become hooks.
4. Replace `localStorage`/`fetch('/api/…')` calls with store functions.
5. Do not port: Drill, Fix, Cards, Chapters, Add, StatusDot, the outbox, SIDA text, image paste.
6. Split `Session` (250 lines) into `useSession` plus view parts.
7. `dangerouslySetInnerHTML` (notes) goes: notes are built to a safe node tree at content-build time.

These screens keep their old look in v0.1; text is extracted to `t()` while converting, so v0.4 only has to translate.

## 8. CSS
Decision: **one `tokens.css`, a small `base.css`, and CSS Modules per screen and shared component.** No Tailwind, no CSS-in-JS.
- `tokens.css`: the current custom properties (colours, spacing, radii, type scale with `--fz`, motion) for light and dark. Components use tokens only; stylelint forbids raw colours and px font sizes outside `tokens.css`. A Vitest check reads it and asserts the contrast pairs.
- `base.css`: reset, body, focus ring, `.sr-only`, reduced-motion block.
- v0.1 imports the old rules for the ported screens as `legacy.css`. v0.3 rewrites into modules and deletes `legacy.css` at the end of v0.3.
- Layout: one 720px column; statement 29px, or 24px when the window is 700px high or less (the normal case in the desktop window). **One breakpoint, 720px**: below it a fluid single column with 16px gutters, the figure above the statement and tabs wrapping to a second row (D-11). Pinned bars apply only when the viewport is at least 560px high.
- Fonts: Archivo and Source Serif 4 as four static `woff2` files (400 and 600 of each), latin subset, self-hosted, `font-display: swap`, UI font preloaded. The old weight 500 maps to 400 or 600.

## 9. PWA
- `vite-plugin-pwa`, `generateSW`. `base: '/via-libera/'`, manifest `scope` and `start_url` the same, `display: standalone`, icons 192/512 plus maskable. The address and base path are frozen from the first deployed tag (D-25).
- Content is fetched, not bundled: a Vite build step copies the committed `content/` into `dist/content/` with hashed names (it does not need the source bank). Precache covers the app, fonts, content JSON and the 413 figures: about 6 MB. `maximumFileSizeToCacheInBytes` raised to 3 MB.
- No runtime caching rules: there are no other requests. `navigateFallback` is `index.html`.
- **First load** (D-31, D-65): the check's "Begin" button is enabled at once; the figures load from the network until the service worker takes over. `src/platform/offline.ts` follows the first install (main.tsx registers through `startOffline`) and reports `saving` (files in Cache Storage against the sw.js manifest, never counting down, `stalled` after 30 s with no new file and cleared after two more, one Cache Storage read at a time), `ready`, `failed` (the worker went redundant) or `none` (no worker). The check intro shows it as a progress bar (`OfflineProgress`); Today shows one quiet status line until it settles, "Ready to use without internet" once when it is ready, and a "we will try again" line when it failed. The check holds its answers until a network figure has loaded or failed (at most 8 s). If an image still fails to load in the check or practice, the UI asks the engine for a replacement item and writes no event; in a mock the placeholder stays.
- Updates: `registerType: 'prompt'`. "New version ready, Update" appears in the Today notice slot; never during a session or mock.
- `navigator.storage.persist()` is requested once when the Result is shown, and again after install; the answer is stored (D-25).
- Install: our own "Install app" card in the Today notice slot (from `beforeinstallprompt`), only after 3 study days; "Not now" dismisses it for good. Also a Help entry.
- **Today notice slot** (D-29): one `Notice` at a time, priority goal warning, update, backup, install; none on day one or while the hints are open.

## 10. Tauri 2 shell
- `src-tauri/tauri.conf.json`: `frontendDist: ../dist`; window **1100×680**, clamped to the work area, size and position remembered (`window-state` plugin); `minWidth` 1024, `minHeight` 640; centred, resizable; no menu.
- Same web build with `VITE_TARGET=tauri`: `base: './'`, service worker off (files are already local).
- Data lives in WebView2's IndexedDB under the app's origin. **The origin (`http://tauri.localhost`) and the bundle identifier are frozen from 0.6.0**; changing either would hide users' progress. Recorded as a release rule.
- Plugins and capabilities, nothing more: `updater`, `process` (relaunch), `dialog` + `fs` (backup save/open, scoped to the chosen file), `opener` (GitHub links), `single-instance`, `window-state`.
- `platform/` hides the difference: `saveBackup`, `openBackup`, `openExternal`, `checkForUpdate`, `requestPersist`. Web uses a Blob download and `<input type=file>`. The backup file name carries the date.
- Updater: public key in config; endpoint is `latest.json` on GitHub Releases (overridable at build time for the update proof). Check on launch and once a day; same notice as the PWA; install on click, then relaunch. Never during a session. An offline check fails silently.
- CSP: `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'`. The updater runs in Rust and needs no CSP entry. No remote scripts.
- Bundle: NSIS, `installMode: currentUser`, WebView2 `downloadBootstrapper` (needs a connection once on a PC without WebView2; the install help says so).
- Web and Windows keep separate data. Welcome has "I have a saved copy"; Help explains how to move progress.

## 11. Performance
**Gates are the PRD section 5 table, on the PRD reference machine** (2 cores, 4 GB, 1366×768). The numbers below are tighter team targets, reported, not gated.

| Item | Team target | PRD gate |
|---|---|---|
| Initial JS (gzip) | ≤ 170 KB | ≤ 300 KB |
| CSS (gzip) | ≤ 25 KB | none |
| Fonts | ≤ 220 KB | none |
| Precache total | ≤ 7 MB | ≤ 8 MB |
| Installer | ≤ 15 MB | ≤ 15 MB |
| First screen, repeat visit | ≤ 1.0 s | 3 s to interactive |
| Answer click to verdict | ≤ 100 ms | ≤ 100 ms |

- Sizes are checked in CI (PR and main) with a small script over `dist/`. Timings are measured locally with 4× CPU throttle, median of 5 runs, and gate only at RC and v1.0.
- Figures get `width`/`height`; the next statement's figure is preloaded.
- Lists over 200 rows (Mistakes) are paged, not virtualised.

## 12. Accessibility
- Semantic elements first: `<button>`, `<nav>`, `<main>`, native `<dialog>` for Pause, confirmations and the Lightbox (focus trap and Esc for free).
- Route change: focus moves to the screen's `<h1>` (`tabIndex=-1`) and `document.title` updates.
- Answers: a group of real buttons, at least 56px high. The chosen one gets `aria-pressed`, a 3px border and a tick.
- **Keys** (D-35): `V`, `F` (and `N` in the check) work only while focus is inside the answer group; a Settings switch "Keyboard shortcuts" (on by default) turns them off; hints are in Help only. No global Enter: after an answer focus moves to "Next". In the check, focus moves to the new statement heading (`tabIndex=-1`). The statement text is not a tab stop. The mock dot grid is one tab stop with arrow keys.
- Verdict: one polite live region, mounted once at app level, filled through `useLiveRegion`. Colour is never the only signal.
- Mock timer: visible text updates each second with `aria-live="off"`; the live region announces at 5 and 1 minutes only.
- Statements: `lang="it"`. Figures: a neutral `alt` ("Figure" / "Figura") in v1; every figure opens in the Lightbox on click or Enter, also in the check and the mock; minimum display size 180px (D-12).
- Focus ring 2px from a token, visible in both themes; 44px minimum targets.
- Motion: only the verdict and step fades (150–200 ms); off under `prefers-reduced-motion`. No Settings switch.
- Text size: 3 steps through `--fz`; at 200% browser zoom at 1024×640 nothing is clipped or covered.
- Hints (D-30): three inline `Hint` blocks on Today, no scrim, no focus trap.
- Error card: "Copy details" copies app version, route and error text; no answers.
- Checks: `eslint-plugin-jsx-a11y` on PR; `@axe-core/playwright` on every screen in the e2e run (zero serious issues); one keyboard-only journey using Tab and Enter; accessibility-tree assertions (TEST-PLAN section 2).

## 13. Dev gallery
`#/dev/gallery` (dev and e2e builds only) renders every screen and state from seeded fixtures: empty, loading, error, the fit fixture (longest statement, tallest figure), each notice, each goal status. Playwright runs the layout checks of TEST-PLAN section 4 over it.
