# Review: Front-end engineer

Reviewed: PRD, EXAM-AND-CONTENT, UI-SPEC, TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN, against PLAN.md.
Severity: **blocker** = must be settled before the build starts; **major** = must be settled before the milestone it touches; **minor** = cheap fix.

Facts I checked in `patente-src`: 413 PNG figures, 2.5 MB; content JSON 2.4 MB raw before the Italian packs; `h("…")` is called about 949 times (the FE doc says 630); 6 `dangerouslySetInnerHTML` uses; the source binds V, F, Enter and Space on `document`.

## Blockers

### B1. Three docs give three answers on narrow windows (UI-SPEC, TECH-DESIGN-FE, PRD)
- UI-SPEC: nothing below 960px is designed (OQ1). FE: "usable down to 360px", breakpoints 720 and 1000. PRD: phones get the web app "as-is". Tauri: `minWidth` 960.
- UI-SPEC and FE both require 200% zoom at 1024×640. That is a 512×320 CSS viewport, so a narrow layout is needed anyway (WCAG 1.4.10 reflow).
- The top bar (wordmark, 4 tabs, gear) and the "figure left, statement right" layout cannot hold at 512px.
- **Proposal**: one fluid fallback below 720px, specified in 10 lines by UX: single column with 16px gutters, figure above statement, tabs move to a bottom bar with text labels, no horizontal scroll. Not polished, but tested: one screenshot pass at 390×844 and one at 1024×640 with 200% zoom. Drop the 1000 breakpoint from the FE doc.

### B2. The store-to-UI contract is not defined, and the two designs disagree (TECH-DESIGN-FE, TECH-DESIGN-BE)
- FE: `useModel()` recomputes the model when the store version changes, budget 50 ms. BE: ability and item state are updated inside the answer transaction and cached in `kv`; a full `replay` runs only on migration. PRD allows 500 ms for the plan with 20,000 answers.
- `useSyncExternalStore` needs a synchronous snapshot. Dexie is async. Nobody owns the in-memory mirror.
- `buildPlan` uses Thompson sampling with `rng`. If it reruns on every store change, Today's route reshuffles while the learner looks at it. No table holds the day's plan.
- **Proposal** (agree before v0.1 build):
  - BE exposes `engine.getState()` (immutable snapshot plus a version number), `engine.subscribe(cb)` and `engine.answer(ev): Promise<void>`. The UI never calls `replay` or `buildPlan` directly.
  - The verdict is shown from the bank row at once; it does not wait for the transaction.
  - The day's plan is stored in `kv.plan` with its day and seed. It is rebuilt only on a new day, a finished step, or a change of minutes or date. Seed = day + `deviceId`.
  - Drop the Web Worker escape hatch from the FE doc until a measurement asks for it.

## Major

### M1. Budgets and the reference machine conflict (PRD §5, TECH-DESIGN-FE §11)
| Item | PRD | FE |
|---|---|---|
| Machine | 2 cores, 4 GB, 1366×768, 4× throttle | 4 cores, 8 GB |
| App JS gzip | 300 KB | 170 KB |
| Offline cache | 8 MB | 7 MB |
| Start | 3 s cold | 1.0 s repeat, 2.5 s first |
| Plan / model | 500 ms at 20,000 answers | 50 ms after an answer |
- **Proposal**: the PRD table is the only gate, on the PRD machine. The FE numbers stay as team targets, reported but not gating. Add 1366×768 to the screenshot sizes or drop it from the PRD.

### M2. Timing budgets "pass in CI" will be flaky (PRD §7.5, TECH-DESIGN-FE §11, TEST-PLAN §7)
- Timings on shared runners vary by 2× or more. TEST-PLAN rates a flaky test S2.
- **Proposal**: CI gates sizes only (JS, CSS, fonts, precache, installer). Timings are measured locally in WSL with CDP 4× throttle, median of 5 runs, written into the test report, and gate only at RC and v1.0. This answers my own question 4 in the FE doc.

### M3. "Fits with no scrolling" cannot hold as written (UI-SPEC §4, §5.6)
- Largest text: statement 36px (30px on short windows). The 90th-percentile statement is 153 characters. Add a figure, 64px buttons, then the verdict, Why open, the English meaning and Next. That does not fit in 640px.
- "English meaning under the statement, shown after the answer" moves the buttons. The same section says the verdict must not move them.
- **Proposal**: the no-scroll rule covers statement, figure and answer buttons before the answer only. After the answer the page may scroll; Next stays pinned at the bottom. The English meaning goes inside the verdict panel. Testable form: a Playwright fixture with the longest statement and tallest figure at the largest text size asserts both answer buttons are inside the viewport at 1280×800 and 1024×640.

### M4. Leaving the check early has no path (PRD US-08, UI-SPEC §3 and §5.3, TECH-DESIGN-FE §4)
- PRD: a learner who leaves the check early still gets a plan. UI-SPEC: no navigation until the Result is seen. FE guard: no check done → back to the check. The learner is trapped.
- **Proposal**: three states, `none`, `partial`, `done`. After 25 answers (one per chapter, which is how `nextCheckItem` starts) "Stop for now" offers "Use what I have answered" → Result with a range, per US-05. Below 25, the next launch resumes the check. BE adds `checkState` to the snapshot.

### M5. Goal warning: the engine can return cases the UI has no screen for (UI-SPEC §5.11, TECH-DESIGN-BE §4.6, PRD US-06, TEST-PLAN)
- BE: above 180 minutes a day only `moveTo` is offered. PRD and TEST-PLAN: always exactly two options.
- BE returns `addMinutes` rounded to 5 (so 50 is possible). Setup offers only 15, 30, 45, 60.
- BE has `kind: "past"`. UI-SPEC has no copy for an exam date that has passed.
- `noDate` returns a range; UI-SPEC shows one date ("ready around 12 March").
- **Proposal**: the card has a one-button variant ("Move the date to about X"). Minutes in Settings becomes a stepper, 10 to 180 in steps of 5; Setup keeps the 4 presets. UX adds the `past` copy ("Your exam date has passed. Set a new date or remove it."). `noDate` shows "between 5 and 19 March". PRD and TEST-PLAN change "exactly two" to "one or two, never zero".

### M6. The mock clock is not specified across pause, reload and a hidden window (UI-SPEC OQ2, TECH-DESIGN-FE §4–5, PRD US-02)
- Timers are throttled in hidden tabs, so counting ticks drifts.
- Nothing says what happens when the app is closed mid-mock and reopened an hour later.
- **Proposal**: store `startedAt` and `deadline` with the live session; the display is `deadline − Date.now()`. Pause does not stop the clock (I agree with OQ2). On restore after the deadline: hand in what was answered and show the notice. One e2e step with a mocked clock covers it.

### M7. Screens and data the UI needs but no doc defines (UI-SPEC, TECH-DESIGN-FE §3–4, TECH-DESIGN-BE)
- FE has a `Revision` screen and `#/revision/:id`; PRD lists "revision cards"; UI-SPEC has no such screen and no story covers it.
- FE has a `#/practice` route but no Practice screen folder.
- UI-SPEC needs engine outputs that have no API: the 3 weakest topics, the debrief "one next step, chosen by the engine", Mistakes rows with "due today", topic bars with exam weight, the line "what moves the current stop forward".
- **Proposal**: UX either specifies Revision in one section or it is cut from v1 (my vote: cut; the rule notes appear as a fold inside Why). Add `Practice` to the screen list. BE adds `src/model/view.ts` with typed selectors (`resultView`, `todayView`, `debriefNext`, `mistakesView`, `progressView`), agreed before v0.3.

### M8. Smoke on the installed Windows app has no test design (PRD US-16 and §7.3, TEST-PLAN §3, TECH-DESIGN-BE §9)
- PRD: the installed app passes 3 smoke journeys offline. TEST-PLAN and `release.yml`: smoke runs on Ubuntu against `vite preview`; the Windows job only builds.
- Journey 5 tests the service worker, which the Tauri build does not have.
- "An update from 0.6.0 to 0.6.1 is proven" has no method.
- **Proposal**: in the Windows job, install silently (`setup.exe /S`), start the app with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`, and run journeys 1 and 3 with Playwright `connectOverCDP`. Journey 5 becomes "starts and finishes a practice block with the network adapter off". The update proof is one scripted run at v0.6: install 0.6.0, seed answers, publish 0.6.1, accept the update, assert the event count. Its log goes in the test report.

### M9. The default window does not fit common laptops (TECH-DESIGN-FE §10, PRD §5, UI-SPEC §4)
- PRD reference screen is 1366×768. With the taskbar and title bar about 700px of height is left; a 1200×760 window overflows. A 1920×1080 laptop at 150% scaling has the same problem.
- So the "height ≤ 700px" layout is the normal case, not the exception.
- Tested sizes are 1280×800 and 1024×640; the minimum window 960×600 is never tested.
- **Proposal**: open maximised when the work area is under 1280×800, otherwise 1200×760. UX treats the short layout as the primary one. Raise the minimum to 1024×640 so the smallest allowed window is a tested size.

### M10. Screen-reader users cannot answer figure statements (PRD P4 and US-18, UI-SPEC OQ6, TECH-DESIGN-FE §12, EXAM-AND-CONTENT §5)
- 3,983 statements (56%) have a figure. The plan is `alt="Figure"`.
- EXAM-AND-CONTENT says `why.json` was written from "a description of each picture", so 413 descriptions exist at build time.
- **Proposal**: ship the 413 descriptions as a content pack (`lang/<code>/figures.json`), audited by the SME in full (413 is small). A sign description does not reveal the answer more than the picture does. If the audit is not done by v0.9, the PRD says so plainly: P4 is supported by keyboard and for statements without figures.

### M11. Figures have no zoom (UI-SPEC §4–5.3, TECH-DESIGN-FE §3)
- The figure may shrink to 120px. Crossing diagrams (Precedenza e incroci, 415 statements) are unreadable at that size. FE lists a `Lightbox`; UI-SPEC never mentions it.
- **Proposal**: UX adds "tap or Enter on the figure opens it large; Esc closes", allowed in the check and the mock (the exam screen shows figures large).

### M12. Single-key shortcuts and focus order (UI-SPEC §5.3, §11 and OQ3, TECH-DESIGN-FE §12)
- V, F, N on `document` fail WCAG 2.1.4 unless they can be turned off. They also fire for speech-input users.
- UI-SPEC shows key hints on the buttons; FE says keys are shown only in Help.
- Tab order "statement → VERO" makes plain text focusable. A global Enter handler clashes with a focused button.
- In the check there is no Next, so nothing says where focus and the screen reader go after the 150 ms advance.
- The 30 mock dots are 30 tab stops before "Hand in".
- **Proposal**: keys work only while focus is inside the answer group, with a Settings switch "Keyboard shortcuts" (on by default); N exists only in the check. Hints show on fine pointers only. No global Enter: focus moves to Next after an answer, so Enter works natively. In the check, focus moves to the new statement heading (`tabIndex=-1`), which the reader announces. The dot grid is one tab stop with arrow keys.

### M13. v0.1 ports screens that v0.3 throws away (PLAN, TECH-DESIGN-FE §7–8)
- About 949 `h()` calls, a jscodeshift codemod, prop types, and `legacy.css`, for screens that are redesigned two milestones later. The v0.1 "done when" is about the model and the Today plan only.
- **Proposal**: v0.1 ports the model, the store and only the screens US-01 to US-03 need: Today, Session (practice and mock), Debrief, and a bare Settings with backup. Convert those by hand (about 250 calls); no codemod. Mistakes, Progress, Words and Revision are built once, to spec, in v0.3. `legacy.css` is trimmed to what those screens use.

### M14. Web progress is tied to an origin nobody has frozen (TECH-DESIGN-FE §9–10, PLAN)
- Tauri's origin is frozen from 0.6.0. The web origin is not. `<user>.github.io` is shared by every Pages project of the account, and a later move to a custom domain or another host would hide every web learner's progress.
- The web app and the Windows app keep separate data. A learner who moves from one to the other sees an empty app.
- **Proposal**: a release rule: the web origin and the Dexie database name (`via-libera`) are frozen from v0.5.0; a move needs a migration release that prompts a backup first. Welcome gets a small link "I have a saved copy" (restore), and Help explains moving between web and Windows.

### M15. Multiple windows of the app (TECH-DESIGN-FE §5, TECH-DESIGN-BE §5)
- A browser tab and the installed PWA can be open together. Two sessions write to one store; the in-memory snapshot goes stale; `&[sid+seq]` can throw.
- **Proposal**: take a Web Lock at start. A second window shows one card: "Via Libera is already open in another window." [Use it here]. No cross-tab sync in v1.

### M16. Restore preview and import modes (UI-SPEC §5.12, TECH-DESIGN-BE §6)
- UI-SPEC: restore shows what the file holds before merging. BE has only `importBackup`, which writes.
- BE offers `mode: "replace"`; no screen uses it.
- **Proposal**: BE adds `previewBackup(file): { answers, lastTs, sessionsNew, problems }` with no writes. Remove `replace` from v1.

### M17. Today collects too many cards (UI-SPEC §5.5, §5.11, §8, TECH-DESIGN-FE §9–10)
- Goal warning, backup card, update banner, install card and the tour can all land on Today. UI-SPEC does not know about the update banner or the install card.
- **Proposal**: one notice slot under the route, one notice at a time, in this order: goal warning, update, backup, install. Each dismissal lasts at least 7 days. UX writes the two missing strings.

### M18. Screenshot review by eye does not scale and some rules are not checkable (TEST-PLAN §4, PRD)
- Every screen × empty/loading/error × 2 sizes × 2 languages, each milestone, by eye. Loading states (a skeleton after 300 ms) cannot be caught by a normal journey.
- "Welcome, setup and the start of the check take under 1 minute" depends on a human.
- **Proposal**: FE ships a dev-only route `#/dev/gallery` that renders each screen from seeded store fixtures, including the three states. Playwright asserts automatically: no horizontal overflow, the primary button inside the viewport, at most one filled button. The eye review then covers looks only. Reword US-08 as "at most 4 actions from launch to the first statement".

## Minor

- **m1. Block reason wording** (PLAN, UI-SPEC §5.5, TECH-DESIGN-BE §1): "about 0.4 of your exam errors" is a fraction of an error and reads as jargon; Italian needs "0,4". Proposal: BE returns `{reason, chapter, eShare, rank}`; the string is "Right of way: your weakest topic" for rank 1 to 3, otherwise "…: you often get this wrong". No decimals on Today.
- **m2. Fonts** (UI-SPEC §2, TECH-DESIGN-FE §8): UI-SPEC says weights 400 and 600; FE says variable files. Two variable families will not fit 220 KB. Proposal: four static latin subsets (400 and 600 of each). The old CSS uses weight 500 in places; map it to 400 or 600.
- **m3. `React.lazy` per screen** (TECH-DESIGN-FE §4): the whole app is precached and under 300 KB. Lazy chunks add Suspense states and stale-chunk errors after an update. Proposal: one bundle; lazy-load only the Progress chart if it is heavy.
- **m4. Back button** (TECH-DESIGN-FE §4, UI-SPEC §3): catching Back to open a dialog needs history tricks. Proposal: Back leaves to Today; the session is saved; Today shows "Continue" (for a mock, with the time left).
- **m5. Tour** (UI-SPEC §8): an anchored popover with a scrim cut-out is a lot of code for three sentences. Proposal: one dismissible hint card above the route on the first visit; replay from Help.
- **m6. Theme and motion settings** (UI-SPEC OQ5, TECH-DESIGN-FE §12): my answer to OQ5 is to add "Same as system" as the default. The FE doc mentions a reduced-motion switch that UI-SPEC does not list; drop it and follow the system setting.
- **m7. Lint timing** (PLAN, TECH-DESIGN-FE §6–7, TEST-PLAN §2): FE extracts strings in v0.1; the rule arrives in v0.4. Proposal: rule on as a warning from v0.1, an error from v0.4.
- **m8. `storage.persist()`** (TECH-DESIGN-FE §9, TECH-DESIGN-BE §5): FE says after the check, BE says after the first finished session. Firefox shows a permission prompt. Proposal: FE owns it in `platform/`, called once after the Result screen, and again after install.
- **m9. Missing figure at run time** (UI-SPEC §5.3, TECH-DESIGN-BE §7): the build already fails on a missing figure, so this only happens on a failed load. `Ev` has no "skipped" field. Proposal: in the check and practice the UI asks for a replacement item and writes no event; in a mock the placeholder stays.
- **m10. Offline readiness** (PRD US-14, TECH-DESIGN-FE §9): "after one online load" is not testable while 6 MB is still downloading. `generateSW` precache has no order, so "statements first, figures later" is not something the config delivers. Proposal: the test waits for the "Ready to use offline" state; that state is also shown once as a quiet line on Today.
- **m11. Flag link** (PRD US-13, UI-SPEC §5.6): a GitHub issue needs an account and a connection. BE already merges a `whyFlag` pref. Proposal: the link first stores a local flag and hides that Why; a second line offers "Tell us on GitHub".
- **m12. CSP and updater** (TECH-DESIGN-FE §10): the Tauri updater runs in Rust, so `connect-src` needs no updater host. The privacy text must say the Windows app asks GitHub for updates once a day.
- **m13. CI path filters** (TECH-DESIGN-BE §9): a PR that changes only `index.html`, `public/**`, `src-tauri/**` or `eslint.config.*` runs no check. Proposal: add them to `pr.yml`.
- **m14. Calibration in PR CI** (TEST-PLAN §3, TECH-DESIGN-BE §8–9, `package.json`): TEST-PLAN says not in PR CI; BE runs 40 learners on PR and `test:model` includes `tests/calibration`. Simulator size and personas also differ (500/5, 200/6, 200/4), as do the bin type and the daily-target limit. Proposal: PO fixes one row in DECISIONS.
- **m15. Bank count** (PRD §3, PLAN, EXAM-AND-CONTENT §4, TECH-DESIGN-BE §7): 6,953 (PRD), 6,984 (SME). BE fails the build on a duplicate qid; SME keeps the first of 9 pairs. Proposal: SME numbers win; BE dedupes then asserts 6,984.
- **m16. Unused parts** (TECH-DESIGN-FE §3, UI-SPEC §12): `Ring` is listed in `shared/` but the ring is dropped. Remove it.
- **m17. Crash card** (UI-SPEC §4): with no telemetry there is no way to learn about crashes. Proposal: the error card has a small "Copy details" link (app version, route, error text; no answers).
- **m18. Milestone M0** (TECH-DESIGN-BE §4.7, UI-SPEC §5.10): M0 needs 120 answers, the check gives 60, so the road shows "Check" as not reached after the check. Proposal: M0 = check finished or stopped with 25 or more answers.
- **m19. WebView2 bootstrapper** (TECH-DESIGN-FE §10): on a Windows 10 machine without WebView2 the installer needs a connection. Proposal: say so in the install help; keep the bootstrapper (the offline runtime would break the 15 MB limit).

## Exam facts
- 30 statements, 20 minutes, 3 errors or fewer, blanks count as errors, answers can be changed and statements revisited: consistent in all docs and matches the exam as I know it. No objection.
- The clock running during Pause matches the exam. Agreed.
