# Review: Product Owner

Reviewed: PRD, EXAM-AND-CONTENT, UI-SPEC, TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN against PLAN.md.
Severity: **blocker** = must be settled in DECISIONS before the v0.0 sign-off; **major** = settle before the story is built; **minor** = fix in the doc.
Several objections are against my own PRD; I will fix those after DECISIONS.

## Blockers

### B1. Bank size: three different numbers (PRD, EXAM-AND-CONTENT, TECH-DESIGN-BE, PLAN)
- PRD: 6,953 of 7,139, "186 unverified". PLAN: 186. SME: 146 unverified, 9 duplicate ids, bank = 6,984.
- BE build step "fails on a duplicate qid"; SME says "keep the first row of each pair". The build would fail on day one.
- Recount on `patente-src/bank/quiz.json` today: 7,139 rows, 146 unverified, 9 duplicates among verified rows, 6,984 kept, 3,572 true. The SME numbers are right.
- **Proposal**: 6,984 is the v1 bank. PRD scope and "Out of v1" change to 146. BE: dedupe first (keep first row, log the 9), then fail on any duplicate left. DECISIONS records that 146 replaces PLAN's 186.

### B2. The first run cannot meet "start in a minute / plan within 2 minutes" (PRD US-08, UI-SPEC 5.3, FE section 4, PLAN v0.3)
- The check is 60 statements, about 15 minutes. PRD US-08 says a learner who leaves early still gets a plan. UI-SPEC has no early exit: Pause offers "Continue" or "Stop for now", there is no navigation before the Result, and the FE route guard sends "no check done" back to the check. The learner is locked in.
- PRD US-05 says under 60 answers the estimate is a range; UI-SPEC always shows one number ("About 7 errors").
- BE: milestone M0 needs 120 answers, the check gives 60.
- **Proposal** (answers OQ8, no separate short check):
  - After 25 answers (one per chapter) the Pause sheet offers "See my result now". The Result then shows a range and one line: "A first guess. It gets sharper as you practise."
  - Before 25 answers, "Stop for now" goes to Today with a default quota-weighted plan whose step 1 is "Finish the check".
  - The Result shows a range ("between 5 and 9 errors") whenever the 10–90% band is wider than 2 errors; one number only when it is narrower.
  - M0 is done when the check is finished or ended early. No answer count.
  - PRD criterion becomes: "first statement of the check within 4 clicks of opening; a plan exists after any exit from the check".

### B3. Quality gates are defined three ways (PRD section 6, TEST-PLAN section 5, TECH-DESIGN-BE section 8)
| Gate | PRD | TEST-PLAN | BE |
|---|---|---|---|
| Learners | 200, 4 types | at least 500, 5 profiles | 200 (40 on PR), 6 personas |
| Engine beats port | 80% of runs | "lower E" | mean, and 5 of 6 personas |
| Calibration bins | not said | 10 equal-width, from day 3 | 10 equal-mass, all answers |
| Log-loss baseline | none | running accuracy | constant rate and `chapterRates` |
| Daily targets met | at least 80% | not listed | 75–85% |
| Unreachable date | zero misses | always warned | precision and recall at least 0.8 |
| Where it runs | "release commit" | local and manual only | PR (40 learners) |
- Nobody can say whether a gate passed. "Zero misses" is also not testable at the boundary, where the truth itself is noisy.
- **Proposal**: TEST-PLAN section 5 is the one definition; PRD and BE point to it. Values: 6 BE personas (they cover the PRD four), 300 learners for release and 40 on PR as a fast non-gating check; equal-mass bins from day 3; engine wins on the mean and in 5 of 6 personas; daily targets met on 75–90% of days; unreachable: every date needing more than 1.5× the available hours is flagged (100%), precision at least 0.8 overall; E against the mean of 20 mocks. Gates run in `e2e-manual.yml` on the release commit and the report links the run.

### B4. Windows acceptance has no test behind it (PRD US-16 and section 7.3, PLAN v0.6, TEST-PLAN, BE `release.yml`)
- PRD and PLAN require: install with no admin prompt on the CI runner, smoke journeys on the installed app, an update from 0.6.0 to 0.6.1 that keeps progress.
- TEST-PLAN and `release.yml` run the smoke on Ubuntu against `vite preview` only. Nothing installs, starts or updates the app.
- **Proposal**: add a `windows-verify` job after `windows`: silent per-user install (`/S`), exit code 0 with no elevation; start the app with a WebView2 remote-debugging port and run journey 1 (short) and journey 3 through Playwright `connectOverCDP`; then install the next build over it and assert the answer count is unchanged. The updater itself is proven once at v0.6 with an `-rc` pair and a test endpoint, recorded in the test report. If CDP on the runner fails, the fallback is "installs, starts, window title present, data survives reinstall", and PRD US-16 is reworded to exactly what runs.

## Major

### M1. "Ready" is never defined for the user (PRD, UI-SPEC 5.4/5.10, BE 4.6)
- BE uses `targetE = 1.8`. PRD, UI-SPEC and the milestones never say what "ready" means, so "hours to be ready" and "Book the exam" cannot be accepted or tested.
- The first "about 18 hours" comes from a simulator default (no learning curve before 5 study days). Shown as a fact, it breaks the "honest" priority.
- **Proposal**: PRD defines ready = expected errors at most 1.8 **and** the last 3 mocks all at 3 errors or fewer. SME confirms 1.8. Before 5 study days the hours line reads "a first guess" with the wide range; no single date is shown.

### M2. The daily target can shrink without the learner being told (BE 4.6, PRD US-06)
- `dailyTarget` is the 20th percentile of the last 14 active days. A learner who studies less gets a smaller target and still "completes" 80% of days, while the exam date slips out of reach. That is quietly lowering the bar by another route.
- **Proposal**: goal status is computed from the daily target actually offered, not from the minutes in Settings. Property test: if target minutes × days left is below the hours needed, the status is `unreachable`. Today shows "Today is shorter than your goal needs" when that happens.

### M3. Performance and size budgets disagree, and no test covers them (PRD section 5, FE section 11, TEST-PLAN)
- Reference laptop: PRD 2 cores, 4 GB, 1366×768; FE 4 cores, 8 GB. JS: 300 KB against 170 KB. Offline cache: 8 MB against 7 MB (BE figures 6 MB, PLAN about 6 MB). Start: 3 s against 1.0 / 2.5 s. Plan build: 500 ms at 20,000 answers against a 50 ms rebuild.
- PRD says CI fails on a breach; FE asks "gates or warnings"; TEST-PLAN has no performance test at all.
- **Proposal**: PRD keeps the user-facing targets on the weaker laptop (Marco's): interactive in 3 s cold, verdict in 100 ms, plan in 500 ms at 20,000 answers, 4× CPU throttle. FE budgets stay as stricter engineering targets. Size budgets (initial JS 200 KB gzip, precache 7 MB, installer 15 MB) are CI gates on main. Timings are measured in the manual e2e run and reported: S2 on breach, not a CI gate, because runner timing is noisy. TEST-PLAN adds one 20,000-event fixture test for the plan build.

### M4. Phones: three answers (PRD "as-is, without tuning", UI-SPEC OQ1 "below 960px not designed", FE "usable down to 360px")
- A free public link will mostly be opened on a phone first. "Not designed" plus "usable" means nobody owns the result.
- **Proposal** (answers OQ1): v1 is "usable, not tuned" at 390×844. Acceptance: no horizontal scroll and the answer buttons reachable without scrolling on Welcome, Check, Practice, Mock and Today. One screenshot pass at that size from v0.3; a breach is S2. No phone-specific layout work beyond that.

### M5. Revision exists in PLAN, PRD scope, FE routes and BE, but has no screen and no story (UI-SPEC, PRD)
- `notes.it` (2 to 4 rule notes per chapter) is being written and audited, and nothing shows it.
- **Proposal**: UX adds one screen, "Rules for this topic", reached from a Today step and from the topic bars on Progress. PRD adds a story under v0.3. If UX judges it too much, cut the Revision screen and show the notes inside Why; then drop the route and `revisionSuggestions`.

### M6. PRD stories miss things the other docs build
- No story or criteria for: Settings (text size, theme, minutes, date), Reset, the tour, the backup reminder, the update banner, the install card, the "explanation looks wrong" flow, a missing Why (BE allows 1% of ids without one).
- **Proposal**: add US-20 Settings and reset, US-21 Updates and install prompts; fold the tour into US-10 and the backup reminder into US-03; add "a statement with no Why shows the official answer only" to US-13.

### M7. Today can carry four cards at once (UI-SPEC 5.5, 5.11; FE sections 9 and 10)
- Goal warning, backup card, "Install app" card and "New version ready" banner all land on Today, plus the tour. UI-SPEC knows only two of them. This breaks "one thing per screen" for the least confident users.
- **Proposal**: at most one notice on Today, in this order: goal warning, update, backup, install. None during the tour or on day 1. Install card only after 3 study days, dismissed for good on "Not now".

### M8. The quota table needs a source for the exam in force (EXAM-AND-CONTENT section 2)
- The table (one per chapter, two for five chapters) is cited from the "scheda di sintesi with circolare 19281 of 05/07/2024". That circular is the 2024 list, which the same document says is not in use. The bank's 25 chapters come from the QuizPatenteB repo, not from the ministry.
- I could not confirm the table from a primary source for the 2021 exam. Everything (E, mocks, selection) rests on it.
- **Proposal**: SME cites the source that governs the current 30-statement exam and confirms the repo's 25 chapters map one to one to the ministry topics. The 61 autoscuola mocks already collected (1,830 statements) are a direct check: count statements per chapter per mock and report. Recorded in DECISIONS before v0.2.

### M9. "The 2024 list is not yet in use" is a dated fact frozen into an offline app (EXAM-AND-CONTENT section 9)
- If the decree arrives, installed copies keep saying the wrong thing and teach the old list.
- **Proposal**: About says "Checked on <build date>". The release checklist has an SME line "2024 list start date re-checked" for every release. The update banner text can carry one content notice so a later release can say "the exam list has changed".

### M10. "No third-party requests" is undefined, and it is an S1 (PRD section 5, TEST-PLAN section 7, FE section 10)
- The desktop app calls GitHub for updates; the report link opens GitHub; the web app is served by GitHub Pages. The privacy page says "no data leaves the device".
- **Proposal**: define allowed hosts: the app's own origin, and on desktop the GitHub Releases host for the update check only. Anything else is S1. The privacy text says in one line that the Windows app checks GitHub for updates and sends no study data. Journey 5 asserts the allow-list.

### M11. Reaching the Windows app and the SmartScreen help (PLAN, PRD US-15/US-19, UI-SPEC 5.12)
- PLAN asks for a download page with the SmartScreen steps. The docs put the steps inside the app's Help and the download link only in the README. A learner sees the warning before they have the app, and non-technical users do not read a GitHub README.
- **Proposal**: the web app's Help & About has "Get the Windows app": one button to the latest installer and the SmartScreen steps as text plus a drawn picture (no screenshots: text in images breaks the bilingual rule). Shown on web only. The README links to that page.

### M12. Mock interruption is undecided (UI-SPEC OQ2, PRD US-10)
- US-10 says Pause exits and the session resumes. In a mock that is either cheating the clock or losing 20 minutes of work when a laptop lid closes.
- **Proposal** (answers OQ2): no pause in a mock. The button is "Leave the mock"; it asks once and the mock is not counted on the chart, but its answers still feed the engine. If the app is closed mid-mock, reopening within the remaining time resumes with the clock having run; after that it is handed in as time-up. PRD US-02 gets these two criteria.

### M13. Screen-reader promise against a bank with no alt text (PRD P4, UI-SPEC OQ6, FE section 12)
- 3,983 statements (56%) depend on a figure and the bank has no alt text. Nothing tests a screen reader. PRD still promises Elena "full use".
- **Proposal** (answers OQ6): v1 promises keyboard-only use, zoom to 200% and announced verdict and timer. P4 becomes a keyboard and magnifier user. Figures get the neutral label. Described figures go to the post-v1 backlog and the release notes say so.

### M14. One owner's legacy data path ships to every user (BE sections 2, 5, 6)
- The `cards` table, `store/legacy.ts` and the old mode codes (`sd` and others) exist only for the owner's `db.json`. Migrations are additive-only, so the `cards` table would stay for good.
- **Proposal**: the legacy reader lives in `tools/` and the parity test only. The v1 schema has no `cards` table. `importBackup` has `merge` only; drop `replace` (UI-SPEC offers no such choice, and Reset already covers it).

## Minor

- **m1 (EXAM-AND-CONTENT section 8)**: sign chapters after exclusions are 2,856, not 2,841 (recounted: 2,906 − 48 unverified − 2 duplicates). Fix the number.
- **m2 (BE section 3)**: 43 + 27 ported checks against PLAN's 44. Tester counts once; PRD US-01 then says "all ported checks" with the number.
- **m3 (PRD US-06, BE 4.6, UI-SPEC 5.11)**: "exactly two options" fails above 180 minutes a day (BE offers only the date move) and the `past` status has no screen. PRD: "up to two options plus keep". UX adds a "Your exam date has passed" card with [Set a new date].
- **m4 (UI-SPEC 5.2, 5.11)**: setup offers 15/30/45/60 but the warning proposes "50 minutes". Settings minutes must accept steps of 5.
- **m5 (UI-SPEC 5.11)**: after "Keep it as it is" the warning still shows on four screens every day. Collapse it to one line on Progress and raise it again only when the gap grows by 10 minutes a day or more.
- **m6 (FE section 12, UI-SPEC 5.12)**: FE mentions a motion switch in Settings; UI-SPEC has none. Drop it; the system setting is enough. Theme (OQ5): default "Same as system".
- **m7 (FE section 9, BE section 5)**: `persist()` is asked "after the check" in one doc and "after the first finished session" in the other. Use: when the check ends.
- **m8 (UI-SPEC 5.3, FE section 12)**: key hints on the buttons against "shown in Help only". Use Help only; a stray key must not answer in practice unless focus is inside the answer group (OQ3).
- **m9 (UI-SPEC OQ4, OQ7, OQ9)**: PO position: "Non lo so" in the check only; it counts as wrong in the Result (as BE has it); "Superato / Non superato" unless the SME prefers the exam terms.
- **m10 (PRD US-08, section 6)**: "under 1 minute" and "6 of 6 persona agents reach Today within 2 minutes" cannot be measured with agents, and clash with a 15-minute check. Replace with click counts (B2) and "zero blocked issues".
- **m11 (PRD US-14)**: "installs from Edge and Chrome" cannot run headless in WSL. Evidence: valid manifest, service worker in control, `beforeinstallprompt` fired, plus one manual install noted in the report.
- **m12 (PLAN, PRD US-17)**: the 6 usability personas are not the 4 PRD personas. Map them in the PRD (Giulia IT, Arjun EN and weak Italian, Marco low digital skill, Elena keyboard-only, plus a returning learner and an EN first-timer).
- **m13 (PRD US-13)**: the wrong-explanation link needs a GitHub account. Before opening it, a small sheet says so, shows what will be sent (statement id and text only), and offers "Hide this explanation for me" (the `whyFlag` pref already exists).
- **m14 (FE section 9)**: figures download in the background and "Ready to use offline" sits in Settings. Show one quiet line on Today until the cache is complete.
- **m15 (BE 4.3)**: on-device FSRS refit changes behaviour per device and makes bug reports hard to replay. Ship it only if the simulator shows a gain; otherwise keep it off in v1 and record the deviation from PLAN in DECISIONS.
- **m16 (TEST-PLAN section 5)**: all engine claims rest on a simulator written by the same role as the engine. Add one stress run with the priors shifted and a different forgetting curve, reported, not gated. About and the Result call every number an estimate.
- **m17 (FE section 10)**: the WebView2 bootstrapper needs internet during install on a PC without WebView2. Say so in the install help.
- **m18 (EXAM-AND-CONTENT section 8)**: the full sign-chapter pass is about 3,270 reasons in two languages with the figure open. Accepted (SME veto), but it is the largest v0.4 task; the SME states in the audit file how the auditor saw each figure.
