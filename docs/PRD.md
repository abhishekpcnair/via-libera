**English** · [Italiano](it/PRD.md)

# Via Libera: product requirements (v1)

Owner: PO. Source of scope: `docs/PLAN.md`. Settled disputes: `docs/DECISIONS.md` (D-nn below).

## 1. Vision
A free coach for the Italian Patente B theory exam that a non-technical learner can start in a few clicks, with no account and, once installed or loaded, no internet.
It finds what the learner gets wrong, spends their minutes where the exam errors are, and tells them honestly whether their exam date is reachable.

The exam: 30 true/false statements in Italian, 20 minutes, pass with 3 errors or fewer.

Priorities, in order: honest (predictions match mock results; the bar is never lowered quietly), achievable, private, plain.

**Ready** (D-05): expected exam errors E at most 1.8. "Book the exam" also needs the top of the range at 3.0 or less and the last 3 mocks, on 3 different days, each with 2 errors or fewer. Every number the app shows is an estimate and is worded as one.

## 2. Personas
| # | Persona | Needs |
|---|---|---|
| P1 | **Giulia, 18**, Italian, first attempt, 8 weeks to the exam, uses the family laptop | A daily plan she can finish; to know when she is ready |
| P2 | **Arjun, 31**, lives in Italy, B1 Italian, strong driver, fails on wording | English meaning and Why, trap words, a word list |
| P3 | **Marco, 44**, failed twice, low confidence, low digital skill, old Windows laptop | No setup, big text, no blame, small wins |
| P4 | **Elena, 27**, low vision, uses the keyboard and a screen magnifier | Full use without a mouse, at 200% zoom; verdict and timer announced |

The usability round (US-17) uses six: these four, plus a returning learner and an English-speaking first-timer.

## 3. Scope
**In v1**
- Web app (installable PWA, GitHub Pages) and Windows installer (Tauri 2, unsigned).
- Interface in Italian or English; statements always Italian.
- Bank: the ministry 2021 list, 6,984 statements. Counts and exclusions: `EXAM-AND-CONTENT.md` section 4.
- First run: language, date and minutes, 60-statement adaptive check (can be ended early), result, Today.
- Daily plan, practice, timed mock, debrief, mistakes, words, progress, rules for a topic, settings.
- On-device learning engine: ability per subtopic, spaced repetition, expected exam errors, selection policy, goal planner.
- Backup and restore to a file.
- Help & About: attribution, "not affiliated with the Ministry", privacy, how to get the Windows app.

**Out of v1**
- Accounts, sync between devices, any server, analytics, ads, payments.
- Runtime AI of any kind.
- macOS, Linux, Android and iOS store apps. Phones get the web app "usable, not tuned" (D-11).
- Other licence categories (AM, A, C, D, CQC) and the 2024 list.
- Languages beyond IT and EN; a simple-Italian glossary.
- Code signing; the 146 unverified statements.
- Described figures for screen readers and read-aloud (post-v1 backlog, D-12).
- The source app's personal content: deck tabs, K/C/L/R/D tags, SIDA import, "Revenge" wording, image paste, and any import of the old `db.json` inside the app.

## 4. User stories
Each story is one PR. Criteria are testable by Vitest, Playwright or a named review.

### v0.1 Port
Scope (D-36): the model, the store, and the screens these three stories need.

**US-01 Practise from the bank.**
- A practice session of 10 statements runs from start to summary on a fresh profile.
- Every answer is stored with question id, answer, correctness, time and session id.
- All checks of `modeltest.js` and `guidecheck.js` pass as Vitest cases; the port PR maps each old check to its case.

**US-02 Sit a mock exam.**
- A mock has 30 statements following the quota table and a 20-minute timer.
- No feedback or English help appears before hand-in.
- At 0:00 the mock hands in by itself; unanswered count as errors.
- There is no pause. "Leave the mock" asks once; a left mock is not on the mock chart, its answers still feed the engine.
- Closed mid-mock: reopening before the deadline resumes with the clock having run; after it, the mock is not counted (D-34).

**US-03 Keep my progress.**
- Closing and reopening the app restores all history and an unfinished session.
- Export, clear, import gives the same Today plan at the same clock, and the same E (D-21, D-23).
- Importing the same file twice adds no duplicate answers. Import merges; it never replaces.
- A file that is not a backup, or from a newer version, is refused and nothing changes.
- Parity: the port matches the golden outputs of the source app on 20 synthetic histories in CI; the owner's history is checked locally only (D-36).
- A backup reminder appears on Today (D-25, D-29).

### v0.2 Learning engine
Gate definitions and numbers live in `TEST-PLAN.md` section 5 only (D-07).

**US-04 Plan aimed at my weak topics.**
- The "engine gain" gate passes.
- In every block: reviews are at most 40%; new items come from at most 2 subtopics, or one chapter.
- Each block carries a reason code and a topic; every code has an IT and an EN sentence (D-32).

**US-05 Honest readiness estimate.**
- The calibration and E gates pass.
- The estimate is `{mid, lo, hi}`; a range is shown whenever `hi − lo > 2`.
- "Non lo so" does not make the estimate worse than a guess would (D-06).

**US-06 Reachable goal.**
- When the date cannot be reached, the app says so and offers one or two options (add minutes up to 120 a day; ask to move the exam to about date X) plus "Keep my plan". Never zero options, never a lower bar.
- Reachability uses the minutes the learner really studies once 5 study days exist (D-09). Unit case: planned 30, measured 12, reachable only at 30 → unreachable.
- The "unreachable date" and "daily targets" gates pass.
- A passed exam date asks for a new one.

**US-07 Reviews at the right time.**
- Each mistake gets a stability and due date; due items appear in the next plan.
- A mistake answered right moves its due date later; answered wrong, earlier.
- Engine state after export and import equals a replay of the same answers (tolerance 1e-9).

### v0.3 Redesign and first run
**US-08 First run.**
- At most 4 actions from launch to the first check statement. Defaults: 30 minutes, no date.
- The check has 60 statements with VERO / FALSO / "Non lo so", shows "12 of 60", and gives no feedback.
- From 25 answers the learner can end the check and see a Result with a range. Before 25, "Stop for now" goes to Today.
- A plan exists after any exit from the check; its first step is "Finish the check" until the check is done (D-03).
- Welcome has "I have a saved copy"; a restore lands on Today (D-25).

**US-09 Result I can understand.**
- The result shows the estimate as in D-04, up to 3 likely weak topics (chapters), the hours line and the goal sentence.
- No percentages, codes, decimals or model terms appear on the screen.
- One primary button leads to Today.

**US-10 Today route.**
- Today shows numbered steps with only the next one open.
- Every finished step ends with exactly one "next" button.
- Navigation is hidden during a session. "Pause" exits practice and the check, and the session resumes later.
- Three inline hints appear on the first visit and can be replayed from Help (D-30).
- At most one notice is shown at a time (D-29).

**US-11 Mistakes, words and progress.**
- Mistakes lists open mistakes by topic, topics ordered by exam weight × open mistakes; Words is a section of it.
- Progress shows the stage road, mock results, topic bars and goal status.
- Each of these screens has an empty state with one action.

**US-22 Rules for a topic.**
- A Today step or a Progress topic bar opens "Rules for this topic": one rule per card, one "Next" button (D-33).
- Rules are shown in the interface language and marked as help.

### v0.4 Two languages
**US-12 Switch language.**
- Switching IT and EN in Settings keeps all progress and the current plan.
- A lint rule fails the build on any hard-coded interface string.
- Statements carry `lang="it"` in both interface languages.

**US-13 Help in my language.**
- EN users see English meaning, glossary and Why after answering; none of it in mocks or the check. Chapter names show in English with the Italian name.
- IT users see Why in simple Italian and Italian trap-word explanations.
- Every Why, meaning and note carries the "written for this app" line; the official answer is shown separately (D-15).
- Audits pass as in `EXAM-AND-CONTENT.md` section 8: the sample of 300 per file, plus every Why of a statement with a figure (D-13).
- `meaning`, `why.en` and `why.it` cover every statement. A hidden or withdrawn Why shows the official answer only (D-14).
- "This explanation looks wrong" first offers "Hide this explanation for me"; the GitHub report is optional and says what it sends (D-16).

### v0.5 Web
**US-14 Install and use offline.**
- Install evidence: valid manifest, service worker in control, `beforeinstallprompt` fired, plus one manual install from Edge or Chrome noted in the test report.
- Once "Ready to use without internet" is shown, all journeys including figures work offline.
- The network log shows only allowed hosts (D-27).

**US-15 Know what this is.**
- About shows source attribution, licences, "not affiliated with the Ministry", the date the exam list was last checked, and a contact line.
- The privacy page states in under 150 words that no study data leaves the device, and names the Windows update check.
- "Get the Windows app" in the web app's Help shows the browser install first, then the installer button, and both download warnings as text with drawn pictures (D-28).

### v0.6 Windows
**US-16 Install on Windows.**
- The installer runs per user without elevation: files under `%LOCALAPPDATA%`, nothing machine-wide.
- The installed app passes journey 1 (short), journey 3 and an offline practice block on the CI Windows runner.
- An update to the next version installs and keeps 50 seeded answers and the same E; proven by the manual update workflow at v0.6 and at RC (D-08).

### v0.9 RC
**US-17 Usable by the personas.**
- 6 persona agents each complete first run, one practice block and one mock, and answer the task questions in `TEST-PLAN.md` section 8.
- Every issue rated "blocked" is fixed; the top 5 "confused" issues are fixed or recorded in DECISIONS.

**US-18 Accessible.**
- All journeys complete with the keyboard only (Tab and Enter); focus is always visible.
- The verdict is announced once per answer; the timer at 5 and 1 minutes.
- Letter keys work only inside the answer group and can be switched off (D-35).
- Everything works at 200% zoom; nothing is clipped or covered.
- Automated axe checks show zero serious or critical issues on every screen.

### v1.0
**US-19 Get the app.**
- The README links to the web app and to its "Get the Windows app" page; both work.
- The installer is reachable from inside the web app in 2 clicks.
- The Pages URL loads the app; the GitHub Release holds the installer and notes.

### Across milestones
**US-20 Settings and reset** (v0.3).
- Language, text size (3 steps), theme (Same as system, Light, Dark), minutes (10 to 120 in steps of 5), exam date, keyboard shortcuts, backup, Help & About, reset.
- Changes apply at once.
- Reset offers "Save a copy first" and needs a typed word in any case.

**US-21 Updates and install prompts** (v0.5, v0.6).
- "New version ready" appears in the Today notice slot, never during a session.
- The install card appears only after 3 study days; "Not now" dismisses it for good.
- An update can carry one content notice, shown once (D-17).

## 5. Non-functional requirements
This table is the only budget gate (D-10). `TECH-DESIGN-FE.md` holds tighter team targets.

| Area | Requirement |
|---|---|
| **Offline** | Fully usable offline after the first complete load (web) or after install (Windows; the installer may download a Windows component once). Only the update check and the "report" link use the network. |
| **Privacy** | No account, no telemetry, fonts self-hosted. Allowed hosts: the app's own origin, and in the Windows app the GitHub Releases host for the update check. Data lives in IndexedDB; backup is a local file. The owner's data is never in the repo. |
| **Old laptop** | Reference: 2 cores, 4 GB RAM, Windows 10, 1366×768. Cold start to an interactive screen in 3 s; answer to verdict in 100 ms. Measured with 4× CPU throttle, median of 5 runs; reported each milestone, gated at RC and v1.0. |
| **Compute** | With 20,000 stored answers: Today plan built in 500 ms, one answer applied in 50 ms, full replay in 2 s. Vitest benches with a 5× margin, in CI. |
| **Accessibility** | WCAG 2.1 AA contrast (checked from the tokens); 2px focus ring; 44px targets (answer buttons 56px); 3 text sizes; reduced motion honoured; 200% zoom; no horizontal scroll at 1024×640 or at 390×844. |
| **Size** | Initial JS at most 300 KB gzip; full offline cache at most 8 MB; Windows installer at most 15 MB. CI fails on a breach. |
| **Data safety** | Schema migrations are tested from every deployed version. A refused import changes nothing. `navigator.storage.persist()` is requested. The web address and the desktop origin are frozen once deployed (D-25). One window writes at a time. |
| **Content accuracy** | The ministry text is the authority. Help text is marked as help. SME veto applies. |

## 6. Success metrics (no analytics)
- **Engine gates** (engine gain, calibration, E, unreachable date, daily targets, "Book the exam"): as defined in `TEST-PLAN.md` section 5.
- **Usability round**: zero "blocked" issues open.
- **Content**: audits pass as in `EXAM-AND-CONTENT.md` section 8.
- **Parity**: golden parity green in CI.

## 7. v1.0 release criteria
All must hold; the Tester can veto.
1. Every story US-01 to US-22 is accepted by the PO.
2. All gates in `TEST-PLAN.md` section 5 pass on the release commit (run by `release.yml`).
3. Full e2e suite green on the built web app; the Windows smoke green on the installed app.
4. No open blocker in the tester's go/no-go report; no open SME veto; the SME line on the exam list is filled.
5. Size and compute budgets pass in CI; timing budgets pass in the RC and v1.0 reports.
6. Tag `v1.0.0`, the GitHub Release with installer and updater manifest, and the Pages site are live and downloadable.
7. Release notes list the known risks (unsigned installer, figure licensing, AI-written help text, checked on simulated learners only, figure statements not usable with a screen reader alone) and the post-v1 backlog (code signing, 2024 list, described figures and read-aloud, simple-Italian glossary, more languages).
