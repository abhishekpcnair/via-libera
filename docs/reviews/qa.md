# Review: Tester / QA lead

Reviewed on 20/12/2026: PLAN, PRD, EXAM-AND-CONTENT, UI-SPEC, TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN.
Severity: **Blocker** = I veto the milestone until settled. **Major** = must be settled in DECISIONS before the story is built. **Minor** = fix the text.

Facts I checked myself:
- `patente-src/bank/quiz.json`: 7,139 rows, 146 with `q[6]=0`, 9 duplicate `qid`s, none of the duplicates unverified. So the v1 bank is 6,984.
- `~/.cache/ms-playwright` holds `chromium-1140`. That build belongs to Playwright **1.48.x** (`~/pwtest` has 1.48.2 with it), not 1.47.
- `tools/modeltest.js` has 42 `check(` call sites, `guidecheck.js` has 26. Neither doc number (44, or 43 + 27) is proven; both scripts need a file argument to run.
- Source content today: figures 2.5 MB, JSON 2.4 MB.
- Exam facts (30 statements, 20 minutes, 3 errors or fewer, blank = error) are the same in every doc. No objection.

## Blockers

### QA-01 Bank size: three numbers, and the build would fail on day one
- Docs: PRD §3, PLAN (risks), EXAM §4, BE §7.
- PRD says 6,953 of 7,139 and "186 unverified". EXAM says 146 unverified plus 9 duplicate pairs, so 6,984. The bank agrees with EXAM.
- BE §7 fails the build "on a duplicate qid". EXAM says keep the first row of each pair. With the 9 pairs the BE rule fails on the real bank.
- Proposal: EXAM §4 wins (SME veto). PRD and PLAN say 6,984 and 146. `build-content` drops the second row of the 9 known pairs (listed by `qid` in a committed file) and fails on any other duplicate. `content:check` asserts 6,984 rows, 25 chapters, quota sum 30.

### QA-02 Restore cannot be reached on a fresh or reset profile
- Docs: UI-SPEC §3, §5.1, §5.12; FE §4 (guards); TEST-PLAN journey 3; PRD US-03.
- Restore lives only in Settings. A fresh profile has no navigation until the Result, and the guards force language → setup → 60-statement check first. After a reset, a new PC, or a move from the web app to the Windows app, the learner must sit a 15-minute check before they can restore, and the check answers then merge into their history.
- Journey 3 (save → reset → restore) cannot run as specified.
- Proposal: Welcome gets a text link "I have a saved copy" / "Ho una copia salvata" that opens the restore flow. A successful restore skips setup and check and lands on Today. Journey 3 uses this path. Help says the web app and the Windows app keep separate progress and how to move it.

### QA-03 The calibration gate has three definitions
- Docs: PLAN (engine 6), PRD US-04/05 and §6, BE §8, TEST-PLAN §5, BE §9.
- Bins: 10 equal-width from day 3 (TEST-PLAN) against 10 equal-mass, every answer (BE).
- Learners: at least 500 over 5 profiles (TEST-PLAN), 200 over 6 personas (BE), 200 over 4 types (PRD). The persona lists do not match.
- Engine gain: "at least 80% of 200 seeded runs" (PRD) against "the mean and 5 of 6 personas" (BE).
- Where it runs: "not in PR CI" (TEST-PLAN) against "PR runs 40 learners" (BE §8), while `pr.yml` runs only the `model` and `store` projects.
- E against mocks: mean of 20 mocks (TEST-PLAN, BE) against single mocks (PLAN, PRD).
- A failed gate is an S1. It needs one definition.
- Proposal, one table in TEST-PLAN §5 that the other docs point to:
  - Personas: novice, returning, weak reader (weak Italian), one weak chapter group (signs), fast forgetter, irregular. 6 personas × 100 learners × 30 days, fixed seeds.
  - ECE: 10 equal-mass bins, predictions made before each answer, from the learner's 60th answer on. Limit 0.05 overall, 0.08 per persona.
  - E: |E − true E of the simulated learner| ≤ 1.0 on average. The simulator knows the true value, so mock noise is not needed. E against the mean of 20 mocks is reported.
  - Engine gain: lower true E than the legacy planner after equal minutes, on the mean and in at least 5 of 6 personas.
  - PR CI runs a 40-learner run as report only (no limit, it is too noisy). The gate runs on main and in the manual workflow.

### QA-04 No way to produce the Windows evidence that PLAN and PRD ask for
- Docs: PLAN v0.6, PRD US-16 and §7.3, FE §10, BE §9 `release.yml`, TEST-PLAN §2, §3.
- `smoke` runs on Ubuntu against `vite preview`. Nothing drives the installed app. PRD §7.3 needs "smoke journeys green on the installed Windows app".
- The Tauri build has no service worker, so journey 5 ("needs the service worker") tests something else there.
- "No admin prompt on the CI runner" proves nothing: runner accounts are administrators with UAC off.
- "Update 0.6.0 → 0.6.1 keeps progress" has no test design. `-rc` tags are never offered by the updater, so it cannot be rehearsed with pre-releases.
- The tester cannot check the Windows app on this PC (loopback is broken, and the plan forbids asking the owner).
- Proposal: add a `windows-smoke` job after `windows` in `release.yml`:
  1. Silent install (`/S`) as the runner user. Assert the files are under `%LOCALAPPDATA%`, nothing is written under `HKLM` or `Program Files`, and the installer manifest asks for `asInvoker`.
  2. Start the app with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222` and attach Playwright with `connectOverCDP`. Run journeys 1 and 3 and a practice block with the network adapter rule set to block outbound traffic.
  3. Update test: a second build of the same commit with version +0.0.1 and an updater endpoint taken from an env var at build time, served from a local folder on the runner. Seed 50 answers, update, assert the 50 answers and the same E.
  4. `publish` needs `windows-smoke`.
- If the team will not build this, PRD US-16 and §7.3 must be reworded to what is really tested, and the gap goes in the release notes as a known risk.

### QA-05 "Unreachable date" has four different rules
- Docs: PLAN (engine 5), PRD US-06 and §6, UI-SPEC §5.11, BE §4.6 and §8, TEST-PLAN §2 and §7.
- PRD: "exactly two options". UI-SPEC: two buttons plus "Keep it as it is". BE: above 180 minutes only one option, and a `past` state with none. TEST-PLAN: "always returns the warning with both options".
- PRD §6: "zero simulated cases where an unreachable date is shown as reachable". BE: precision and recall of at least 0.8. A forecast cannot have zero misses, and 20% misses is not "honest".
- Nobody defines the ground truth for "unreachable" in the simulator.
- Proposal:
  - Rule: two options (add minutes, move date) while the added minutes are 180 or fewer; otherwise only "move the date". "Keep it as it is" stays as a link and the warning stays visible on Today and Progress. A past date asks for a new date.
  - Ground truth: a simulated learner at the stated minutes has true E above the target on the exam date.
  - Gate: recall at least 0.95 (missed warnings are the dangerous side), precision at least 0.7, reported per persona. A missed warning in a hand-built case (unit test) is S1; a statistical miss inside the limit is not.
  - The planner logic itself gets exact unit tests with fixed inputs.

## Major

### QA-06 Playwright pin is wrong (my own doc)
- Docs: TEST-PLAN §2.
- `chromium-1140` matches Playwright 1.48.x. With 1.47.x the run looks for `chromium-1134` and fails or downloads.
- Proposal: pin `@playwright/test` to 1.48.2. `page.clock` (needed for the mock timer) is available. CI installs its own Chromium with `npx playwright install --with-deps chromium`.

### QA-07 "Same Today plan" needs a fixed seed and a stored plan
- Docs: PRD US-03, BE §1 and §4.5, TEST-PLAN §2.
- The plan uses Thompson sampling. No doc says where the production seed comes from. If it is new on each open, Today changes on reload, and "export, clear, import gives an identical Today plan" can never pass.
- Proposal: the day's plan is built once, stored in `kv` with its seed (hash of day and the event count at build time), and rebuilt only when a step is finished or the day changes. After restore the plan is rebuilt from the same rule. The test compares plans with the same `now`.

### QA-08 Engine state after restore is not defined
- Docs: PRD US-07 ("engine state survives export and import unchanged"), BE §1, §4.3, §5, §6.
- The backup holds no derived data. But the refitted FSRS parameters (`kv.fsrsParams`) and the idle `decay` depend on when things ran, not only on the log. After restore, E can differ.
- EKF updates depend on order. After a merge of two devices the order changes.
- Proposal: `replay(events, now)` is the only definition of engine state. Events are sorted by `(ts, sid, seq)`. Refit happens inside replay at fixed event counts, or refit is dropped from v1 (see QA-20). Property test: incremental state equals `replay` of the same log, and restore gives the same E to 1e-9.

### QA-09 Import: "all or nothing" against "reject the bad session", and no screens for it
- Docs: TEST-PLAN §2, BE §6, UI-SPEC §5.12, PRD §5.
- TEST-PLAN: a bad file is refused and nothing changes. BE: a bad event rejects its session and the rest is imported.
- UI-SPEC has the preview ("412 answers, last one on 3 March") but no strings for: not a backup file, file from a newer version, some sessions unreadable, restore done.
- `importBackup` has a `replace` mode with no screen. Untested code that deletes data.
- Proposal: file-level faults (not JSON, wrong format, newer version, truncated) refuse the whole file. Session-level faults skip that session and the result says "3 study sessions could not be read; the rest was restored". UX adds the four states. Remove `replace` from v1; Reset then Restore does the same.

### QA-10 First run: "under 1 minute" and "plan within 2 minutes" cannot be tested and clash with a 15-minute check
- Docs: PLAN v0.3, PRD US-08 and §6, UI-SPEC §5.3, FE §4, OQ8.
- The check takes about 15 minutes, and the guards send a profile with "no check done" back to the check. So "6 of 6 persona agents reach Today within 2 minutes" is impossible unless they quit early, and what quitting early does is not specified ("Stop for now" leads where?).
- "Sensible plan" has no definition. "Under 1 minute" is human time.
- Proposal:
  - After 25 answers (one per chapter) "Stop for now" gives a Result with a range and a plan; the remaining check items become the first step of Today. Before 25, the app reopens on the check.
  - Testable criteria: Welcome to the first check statement in at most 4 clicks; a scripted profile that stops after 25 answers lands on Today; "sensible" = the first block is in one of the 5 chapters with the highest quota × P(wrong), and the plan fits the minutes set.
  - Drop the 2-minute metric or restate it as "at most N interactions".

### QA-11 Performance: two reference machines, two sets of budgets, flaky timing gates
- Docs: PRD §5 and §7.5, FE §11 and §13, PLAN (stack).
- PRD: 2 cores, 4 GB, cold start 3 s, plan 500 ms at 20,000 answers, JS 300 KB, cache 8 MB. FE: 4 cores, 8 GB, 1.0 s / 2.5 s, rebuild 50 ms, JS 170 KB, precache 7 MB. PLAN: about 6 MB. Today's content is already 4.9 MB before `why.it`, notes, traps and priors.
- PRD §7.5 says "all NFR budgets pass in CI", but timings are only measured in the smoke run on a tag. Wall-clock limits on shared runners with CPU throttling will flake, and a flaky test is an S2 under my own rule.
- Nobody budgets a full `replay` of 20,000 events (runs after every engine or bank version change and after restore).
- Proposal: PRD machine and numbers win. Size budgets are hard gates in CI on main (JS 300 KB gzip, precache 8 MB, installer 15 MB). Compute budgets are Vitest benches with a 20,000-event fixture and a 5× margin (plan build, one answer update, full replay ≤ 2 s). Playwright timings with 4× throttle are reported in the test report and gated only at RC, median of 5 runs.

### QA-12 The simulator and the engine have one author and share assumptions
- Docs: BE §4.2, §8; EXAM §6; TEST-PLAN §5.
- Truth is `b* = b0 + noise` around the shipped priors and a hierarchical θ, the same shape the engine assumes. The BE may also refit weights on the simulator. Passing the gate then shows the engine agrees with itself.
- Proposal: the Tester owns `tests/calibration/personas.ts` and a held-out seed set that is not used for tuning; the gate runs on the held-out set. Add two stress personas, reported and limited at ECE 0.10: priors wrong for one feature (sign flipped), and a guesser (50% on unknown items, no hierarchy). The release notes say "checked on simulated learners only". The owner's real history stays report-only.

### QA-13 Parity at v0.1 rests on one local run nobody else can repeat
- Docs: PLAN v0.1, PRD US-03, BE §3, TEST-PLAN §1.
- The parity test needs the owner's `db.json` (no path given) and the original page, is skipped when `PARITY_DB` is unset and never runs in CI. The original page holds personal content, so it cannot be committed.
- Proposal: keep the local run. Add golden parity: run the original page code locally on 20 synthetic histories from the simulator, commit only the inputs and the resulting plans (synthetic data), and compare the port against them in PR CI. The report states the path-free result of the local run (pass/fail, counts, no personal data).

### QA-14 Content audit: the 2% gate is weaker than it reads, and a wrong reason is rated too low
- Docs: EXAM §5 and §8, PRD US-13, TEST-PLAN §7.
- 6 errors in 300 means the true rate can be about 4% (95% upper bound), which is some 280 statements per file. Outside the sign chapters the gate allows reasons that contradict the official answer.
- Writer and auditor are both AI agents; their mistakes are correlated, most of all on figures.
- TEST-PLAN rates "wrong Why text" as S2. A reason that teaches the opposite of the official answer is a wrong exam fact.
- Proposal:
  - Two classes. Class A (contradicts the answer or the rule, wrong figure description): 0 allowed in the sample of 300, in every chapter; found one, fix the pattern and resample. Class B (meaning shifted, hint leak, thin): at most 6 in 300.
  - An automatic check on all 6,984: the first clause of each `why` must agree with the answer key (true/false polarity words), flagged for SME review.
  - TEST-PLAN §7: class A is S1, class B is S2.
  - The 2024-list status is re-checked by the SME at RC with the source and date in the audit file; About says "checked in <month year>".

### QA-15 Pack coverage: 99% against "same ids", and no screen for a missing Why
- Docs: BE §7, TEST-PLAN §2, UI-SPEC §5.6.
- 99% lets about 70 statements ship with no reason or no English meaning. UI-SPEC has no state for that.
- Proposal: 100% coverage for `meaning`, `why.en`, `why.it` over the 6,984; the build fails otherwise. Packs must not hold ids outside the bank (the 146 excluded ones included). `gloss` is exempt.

### QA-16 Selection caps cannot always hold, so the property test is undefined
- Docs: PLAN (engine 4), PRD US-01 and US-04, BE §4.5, UI-SPEC §5.5, TEST-PLAN §2.
- "At most 2 subtopics per block" clashes with "at most 40% reviews": due mistakes come from many subtopics. Small subtopics cannot fill a block with "no qid again within 3 days".
- Block size is 10 (PRD, BE) or 20 (UI-SPEC example).
- Proposal: the 2-subtopic cap applies to new items only; reviews are exempt and capped at 40%. Block size is 10. When a subtopic runs out, the block fills from the same chapter, and the property test asserts "at most 2 subtopics among new items, or one chapter". UI example changed to 10.

### QA-17 E and P(correct) are not defined tightly enough to hand-compute
- Docs: PLAN (engine 3), BE §4.3, §4.4, §4.2, EXAM §6, TEST-PLAN §2.
- `chapterPWrong` is the "mean over checked items". If that means answered items only, E is biased. PLAN says all items of the chapter.
- `P = R + (1 − R)·σ(θ − b)` gives 1.0 at R = 1 and breaks my "P in (0, 1)" invariant. It also rates a statement the learner got wrong last week as safer than one never seen.
- Priors: SME says `(r − 3) × 0.4` with r from 1 to 5 and a clamp at ±1.5; BE says a rating from −2 to +2 plus `w0`, and `trap` ignores the `lim` class.
- My own invariant "E and pass chance move in opposite directions" is false in general for a Poisson-binomial.
- Proposal: E is the mean over all bank items of the chapter. P is clamped to [0.02, 0.98]. The SME formula in EXAM §6 is the only prior formula; BE §4.2 points to it. Invariant reworded: lowering P(wrong) in every chapter never lowers pass chance. Two hand-computed E cases go in `tests/model/expected.test.ts` before the code.

### QA-18 Privacy claim against real network calls
- Docs: PRD §5 and US-14/15, FE §10, TEST-PLAN §7, PLAN (languages).
- "No third-party requests" is S1 in my plan. The Windows app calls GitHub at launch and daily for updates. The report link opens GitHub with a prefilled issue. GitHub Pages sees the IP address.
- Proposal: an allow-list in TEST-PLAN: the app's own origin; in the Windows app, the updater host only. Anything else is S1. The prefilled issue carries only `qid`, pack name, language and app version; a test asserts the URL. The privacy page names the update check and the host. Wording "no study data leaves the device", not "no data".

### QA-19 Web progress is easy to lose, and the nudge comes late
- Docs: PLAN (risks), UI-SPEC §5.5, FE §9, BE §5.
- The Pages origin is `<owner>.github.io`, shared with every other Pages site of the owner. A repo rename or a custom domain later moves the app and hides all web progress. FE freezes the Tauri origin but not the web one.
- `persist()` can be refused silently. The backup card appears "after week 1", which is after the riskiest days. `persist()` is requested at two different moments (FE: after the check; BE: after the first session).
- A second tab or an old tab during a schema upgrade blocks Dexie; no doc handles `versionchange`. Tauri does not say single instance.
- Proposal: freeze the web URL as a release rule. Request `persist()` after the check; if refused, show the backup card after the first finished day, else after 3 study days, then monthly. On `versionchange` the old tab closes its database and shows "Reload to continue". Tauri uses the single-instance plugin. Store tests cover the blocked-upgrade case and a database newer than the app (plain message, no write).

### QA-20 Engine scope is larger than the tests can prove
- Docs: PLAN (engine 1, 2, 4), BE §4.1, §4.3, §4.5, §5, §6.
- Per-item difficulty updates (most items are seen once or twice), on-device FSRS refit, Thompson sampling, a reading skill, idle decay, a learning-curve fit, and a possible Web Worker. Each one adds states to QA-08 and seeds to QA-07.
- Also shipped to every user for the owner only: the `cards` table and the legacy `db.json` importer.
- Proposal: the v0.2 report carries an ablation table (full engine, then each part off) on the held-out personas. A part that does not improve ECE or true E beyond seed noise is switched off for v1 and listed post-v1. My expectation: item `δ` and FSRS refit go. The legacy importer moves to `tools/` and out of the app bundle.

### QA-21 Daily target: "at least 80%" against "75 to 85%"
- Docs: PLAN, PRD US-06 and §6, BE §4.6 and §8.
- The design aims at 80% (20th percentile), so "at least 80%" fails about half the time by construction.
- Proposal: gate 75–90% of days completed per persona. Below 75 is too hard; above 90 means the target is too soft.

### QA-22 Mock clock and unfinished sessions are open
- Docs: UI-SPEC OQ2, §3; PRD US-02, US-03; FE §4.
- Not specified: does Pause stop the clock, and what happens when the app is closed mid-mock and reopened an hour later.
- Proposal: the clock keeps running on Pause (real exam). The deadline is stored as a timestamp at start. Reopening after the deadline hands in automatically with the notice; unanswered count as errors. Tests use `page.clock` and the reducer `tick` with a fake `now`.

### QA-23 "Missing figure: skipped from scoring" hides a first-run bias
- Docs: UI-SPEC §5.3, FE §9, BE §7.
- The build already fails on a missing figure, so the only real case is first run while figures are still downloading. 56% of statements have a figure and eight chapters are all figures; skipping them bends the check result.
- Proposal: `nextCheckItem` and `buildPlan` take the set of cached figures and choose only statements whose figure is ready; the check waits with the skeleton if a whole chapter is not ready. The placeholder stays for true faults and the answer is then not recorded. One e2e case with a throttled network.

### QA-24 "Ready" has no single definition
- Docs: PRD §1 and US-05, BE §4.6 (`targetE = 1.8`), §4.7 (`M0` needs 120 answers, the check gives 60), UI-SPEC §5.4, PLAN (milestones).
- The learner is told "you pass with 3 or fewer", the planner aims at 1.8, and the stages keep the old thresholds. A false "you are ready" is the worst engine failure and I cannot test it without a definition.
- The Result gives one number after 60 answers over 656 subtopics; US-05 asks for a range only under 60.
- Proposal: PRD defines ready as: E at most 1.8 and the upper end of the band at most 3.0, plus 2 of the last 3 mocks passed. The Result and Today show "about 5 to 9 errors" until the band is narrower than 3. `M0` = check finished (or 25 answers under QA-10). Gate: among simulated learners shown "ready", at least 85% pass a simulated mock.

### QA-25 Accessibility and persona evidence
- Docs: PLAN (beta), PRD US-17 and US-18, UI-SPEC §11 and OQ3, FE §12, TEST-PLAN §4.
- Persona agents read screenshots. They cannot judge a screen reader, and they share the blind spots of the agents that wrote the app. Axe does not check live-region announcements.
- Single-letter keys V / F / N clash with screen-reader quick keys and fire while typing in "own note" fields (WCAG 2.1.4).
- Proposal: Playwright asserts the accessibility tree: the verdict text appears in the live region once per answer, the timer announcements at 5:00 and 1:00, names of mock dots, focus on "Next" after an answer. Letter keys work only when focus is inside the answer group and can be turned off in Settings. The usability round is named in the release notes as simulated, not as user testing.

### QA-26 Screenshot review does not scale and misses two sizes
- Docs: TEST-PLAN §4 (mine), UI-SPEC §4 and OQ1, FE §8 and §10, PRD §3 and §5.
- Every screen × states × 2 sizes × 2 languages × text sizes by eye is over 200 images a milestone.
- Not covered: 960×600 (the Tauri minimum window) and a phone width. PRD says phones get the web app "as-is", FE says usable to 360px, UI-SPEC says nothing under 960px is designed.
- Proposal: automated layout checks in Playwright on every screenshot (no horizontal scroll, primary button inside the viewport, no element with `scrollWidth > clientWidth`, answer buttons at least 56px). By eye: default states only. Add 960×600 to the matrix. At 390×844 only "not broken" for first run, practice and mock (same automatic checks, no visual review). OQ1 closed as: phone works, not tuned.

## Minor

### QA-27 Ported check count
- Docs: PLAN, PRD US-01 (44), BE §3 (43 + 27).
- Proposal: say "all checks of `modeltest.js` and `guidecheck.js`"; the port PR lists each old check name against its Vitest case, and the test report gives the count.

### QA-28 My own invariants need fixing
- Docs: TEST-PLAN §2.
- "Database equal table by table" cannot hold: auto-increment ids, `itemState` and `kv` are rebuilt.
- Proposal: equal `events` by `(sid, seq)`, `sessions`, `tests`, `prefs`, `words`, and equal E after replay.

### QA-29 PR evidence lives on one machine
- Docs: TEST-PLAN §3, BE §9.
- The PR check is not a required status and e2e results are attached by hand.
- Proposal: add an always-run `gate` job that passes at once on docs-only changes and needs `check` otherwise; make `gate` required. The local e2e summary is a file committed under `docs/test-reports/pr/` only at milestone tags, not per PR.

### QA-30 Reset wording and language
- Docs: UI-SPEC §5.12.
- Typing RESET / CANCELLA is hard for a low-skill user, and the word changes with the language.
- Proposal: the confirm dialog offers "Save a copy first" as the filled button and accepts either word, any case.

## Vetoes I will hold

- v0.0 sign-off: QA-01, QA-03, QA-05 settled in DECISIONS.
- v0.3: QA-02.
- v0.6: QA-04, or the reworded criteria and the known-risk note.
