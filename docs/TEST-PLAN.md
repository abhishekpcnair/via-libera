**English** · [Italiano](it/TEST-PLAN.md)

# Test plan

Owner: Tester. Applies to every milestone from v0.0 to v1.0. Decisions cited as D-nn are in `DECISIONS.md`.

## 1. Strategy: test by risk

| Area | What goes wrong | Depth |
|---|---|---|
| Backup, restore, migrations | The learner loses progress. Worst failure; cannot be undone. | Deep |
| Learning engine | Wrong plan, false "you are ready", unreachable goals hidden. | Deep |
| Content pipeline | Wrong answer key, missing figure, broken id. | Medium (build-time checks) |
| UI | Confusing or broken screen. Visible, easy to fix. | Light (6 journeys + layout checks) |
| Windows shell, updater | Install or update fails. | Light (`windows-smoke` on tag, update proof at v0.6 and RC) |

Rules:
- Logic is tested in `src/model` and `src/store`, never through the UI.
- Every bug fix lands with a test that failed before the fix.
- Test data is synthetic. The owner's `db.json` is used only locally for the v0.1 owner-history run and is never committed. No file from `patente-src` with personal data (`deck.psv`, `progress.json`) enters fixtures.
- All randomness takes a seed. A failing seed is printed and added as a fixed case.

## 2. Levels and tools

| Level | Tool | Where | Covers |
|---|---|---|---|
| Static | `tsc --noEmit`, ESLint (the no-hard-coded-strings rule is a warning from v0.1, an error from v0.4) | `src/**` | Types, i18n |
| Unit | Vitest | `tests/model/` | Each `src/model` module |
| Property | Vitest + `fast-check` | `tests/model/`, `tests/store/` | Invariants below |
| Bench | Vitest bench, 20,000-event fixture | `tests/model/bench/` | Compute budgets (D-10) |
| Store | Vitest + `fake-indexeddb` | `tests/store/` | Dexie schema, backup, migrations |
| Calibration | Vitest + `tools/simulate` | `tests/calibration/` | Gates in section 5 |
| Content | `content:check` | CI | 6,984 rows, 25 chapters, quota sum 30, 3,504 true, no duplicate id, every figure exists; `meaning`, `why.en`, `why.it` cover 100% of ids and no other id; every subtopic has a rating (D-01, D-14, D-19) |
| Tokens | Vitest | `tests/ui/` | Contrast pairs from `tokens.css`; every reason code has IT and EN strings |
| E2E | Playwright 1.48.2 | `tests/e2e/` | 6 journeys, layout checks, screenshots |

### Learning engine (deep)
- **Ported checks**: all checks of `tools/modeltest.js` and `tools/guidecheck.js` become Vitest cases and stay green from v0.1 on. The port PR maps each old check name to its case; the test report gives the count.
- **Golden parity** (D-36): the original page code runs locally in a Node `vm` on 20 synthetic histories. The synthetic inputs and the outputs (block ids, modes, sizes, E, milestone) are committed to `tests/model/golden/` and compared against the port in PR CI. Random draws are compared as sets under quota. The owner-history run is local; its output hash goes in the v0.1 report.
- **Unit**: `ability`, `fsrs`, `expected`, `select`, `goals`, `milestones`, `marks`, `draw`, each with hand-computed cases. Two hand-computed E cases are written before the code.
- **Property invariants**:
  - P(correct) stays in [0.02, 0.98]; no NaN or Infinity for any answer history, including empty.
  - At the same clock, a correct non-review answer does not lower the posterior mean of g + ch + sub for that subtopic; a wrong one does not raise it.
  - E is between 0 and 30; pass chance between 0 and 1. Lowering P(wrong) in one chapter with the others fixed lowers E and does not lower pass chance.
  - The exam draw is always 30 items with the quota table, no repeats; in a quota-2 chapter the two items have different subtopics and different figures.
  - Selection caps hold in every block: at most 40% reviews; new items from at most 2 subtopics, or one chapter; 10 items.
  - FSRS due dates are never in the past at scheduling time; stability is positive; a negative elapsed time is treated as 0.
  - The goal planner never lowers the target. An unreachable date returns one or two options, never zero. If effective minutes × days left is below the hours needed, the status is unreachable.
  - Same seed, clock and history give the same plan. Incremental engine state equals `replay` of the same log.
- **v0.2 comparison**: new engine against the ported planner on the same simulated learners (section 5), plus the ablation table.

### Backup, restore, migrations (deep)
- **Round trip**: export, clear, import. Equal: events by (sid, seq), sessions, tests, prefs, words, and ability, item state and E after replay at the same clock (tolerance 1e-9). The Today plan is the same at the same clock.
- **Golden backup**: a fixture with a "Non lo so" event from v0.1.
- **Merge**: importing the same file twice changes nothing. Sessions dedupe by id. Prefs merge key by key (the `server.py` rules). Import never replaces.
- **Restore over existing data**: nothing already on the device is lost.
- **Bad files**: truncated, not JSON, wrong shape, empty, 0 bytes, a file from a newer app version. Each is refused whole with a plain message and the database is unchanged. A file with one bad session imports the rest, and the report names what was skipped.
- **Inspect**: `inspectBackup` writes nothing.
- **Migrations**: one frozen fixture database and one backup file per schema version live in `tests/store/fixtures/`, from the first deployed version. Each release must open and import every older fixture and reach the current schema with the same event count and the same E. Also covered: a blocked upgrade (old tab open) and a database newer than the app.
- **Rule**: a PR that changes the Dexie schema or the backup format without a new fixture and migration test is rejected.
- **Interrupted writes**: a session closed midway keeps its answered events. A failed write rolls the snapshot back.
- **Two windows**: the second window gets the "already open" state and writes nothing.

### UI (light): the 6 journeys
Each starts from a fresh browser profile.
1. **First run**: language → date and minutes → check (60) → result → Today. Also: stop before 25 answers → Today with "Finish the check"; stop after 25 → Result with a range; at most 4 actions to the first statement. Smoke (short form: stop at 25).
2. **Study and mock**: practice block with verdict and Why, pause and resume, a text-size change → mock (30, timer, hand-in confirmation, time-out with `page.clock`, "Leave the mock", reopen before and after the deadline) → debrief. Run with the keyboard only (Tab and Enter).
3. **Backup**: save → reset → Welcome → "I have a saved copy" → restore → Today; progress and plan are back. Smoke.
4. **Language switch**: IT ↔ EN mid-study; progress kept; statements stay Italian; no English in mock or check. "This explanation looks wrong" hides the Why and sends nothing.
5. **Offline**: wait for "Ready to use without internet", go offline, reload, finish a practice block. The network log holds only allowed hosts (below). One run with a throttled network checks the check's "Begin" waits for figures. Smoke.
6. **Unreachable date**: exam date too close for the minutes set → plain warning with its options; the target is not lowered; "Study N minutes" changes the minutes; "Keep my plan" leaves the status line on Progress; a passed date asks for a new one.

Journeys assert on roles and visible text, not CSS classes. The check is driven by a seeded answer script so a run takes seconds.

**Accessibility tree assertions** (in journeys 1 and 2): verdict text in the live region once per answer; timer announced at 5:00 and 1:00; mock dot names; focus on "Next" after an answer; letter keys do nothing outside the answer group.

**Allowed hosts** (D-27): the app's own origin; in the Windows app, the GitHub Releases host for the update check only. Any other request is S1. The prefilled issue holds only statement id, pack name, language and app version (asserted).

### Playwright setup
- Runs in WSL only, against `vite preview` on WSL loopback. Not on Windows (loopback TCP is broken on this PC).
- `@playwright/test` is pinned to **1.48.2**, which matches the Chromium already at `~/.cache/ms-playwright` (`chromium-1140`), so nothing is downloaded locally. CI installs its own Chromium (`npx playwright install --with-deps chromium`), cached by Playwright version.
- Journey 5 needs the service worker, so e2e always runs against the built app.
- The installed Windows app is driven only in CI (`windows-smoke`, D-08).

## 3. What runs where

| When | What | Expected time |
|---|---|---|
| Local (WSL), by the tester | Full Vitest incl. calibration, all 6 journeys, layout checks, screenshots. Run for every PR that touches `src/model`, `src/store` or `src/ui`; the summary is attached per milestone tag. | 6–8 min |
| CI on PR (Linux) | `gate` job (required status): passes at once on docs-only changes, else needs `check`: typecheck, lint, Vitest `model` + `store` + benches, `content:check`, `vite build`, size check. Paths: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, the workflow files. A 40-learner calibration quick run, report only, when `src/model/**`, `content/priors.json` or `tools/simulate/**` change. Older runs cancelled; npm cache. | ~3 min |
| CI on main | Same checks, web build, size check, site uploaded as an artifact. **No deploy.** | ~4 min |
| CI on version tag | `verify` (checks + the section 5 gate run, table in the job summary) → `smoke` (journeys 1, 3, 5 on the built artifact) → `windows` build → `windows-smoke` (D-08) → `publish`; Pages deploy for tags from v0.5.0 that are not `-rc`. | ~30 min |
| Manual `e2e-manual.yml` | Full e2e (6 journeys), layout checks and the gate run. Required before RC and before the release. | ~12 min |
| Manual `update-proof.yml` | Windows update proof (D-08). At v0.6 and at RC. | ~25 min |

Timings against the PRD budgets (cold start, answer to verdict) are measured locally in WSL with 4× CPU throttle, median of 5 runs, reported each milestone and gated at RC and v1.0.

## 4. Screenshot and layout review
- FE ships a dev-only `#/dev/gallery` route that renders every screen and state from seeded fixtures.
- **Automatic checks** on every gallery entry at 1280×800, 1024×640, 1366×625 and 390×844, in IT and EN: no horizontal overflow, the primary button in the viewport, at most one filled button, answer buttons at least 56px high and on screen.
- **Fit fixture** (D-11): the longest statement with the tallest figure, at each of the 3 text sizes, at 1280×800 and 1024×640: statement, figure (at least 180px) and both answer buttons are on screen before the answer. At 1024×640 with 200% zoom nothing is clipped or covered.
- **By eye** (Tester, then UX), default states only, at **1280×800** and **1024×640**, IT and EN, light theme; dark theme for Practice, Mock and Today: no clipped or overlapping text, focus ring visible, VERO and FALSO look equal, green and red only in the verdict. The SME judges one crossing figure and one panel figure at 1024×640 at the largest text size.
- Saved to `tests/e2e/screens/<milestone>/` (git-ignored; a contact sheet is attached to the report). No pixel-diff gate in v1. Review each milestone from v0.3.
- Accessibility at RC: axe scan on each screen (no serious or critical issue), keyboard-only pass (journey 2), text size at all 3 steps.

## 5. Quality gates (the only definition, D-07)

PRD and TECH-DESIGN-BE point here and carry no numbers of their own.

**Data**: `tools/simulate` with fixed seeds, 30 study days per learner. The simulator's true parameters are hidden from the engine. The Tester owns `tests/calibration/personas.ts` and a held-out seed set that is never used for tuning; the gates run on it.

| Set | Personas | Learners | Use |
|---|---|---|---|
| Gate | novice, returning, weak reader (weak Italian), weak on signs, fast forgetter, irregular | 50 each = 300 | All gates |
| Guessing | heavy "Non lo so" user, guesser who never uses it | 50 each | ECE ≤ 0.08 and both E gates |
| Stress | priors wrong for one feature; a different forgetting curve with shifted priors; no hierarchy | 50 each | Reported; limit ECE ≤ 0.10 |
| Quick | the 6 gate personas | 40 in all | PR CI, report only |

| Gate | Definition | Limit |
|---|---|---|
| Calibration error (ECE) | P(correct) predicted before each answer against the outcome, 10 equal-mass bins, from the 61st answer on | ≤ 0.05 overall; ≤ 0.08 per persona; ≤ 0.08 on tracked (review) items alone |
| Log-loss | Against the learner's running accuracy, and against legacy `chapterRates` | Below both |
| E vs mocks | Mean of \|E − mean errors of 20 simulated mocks\| over the checkpoints | ≤ 1.5 |
| E vs truth | Mean of \|E − true simulated E\| | ≤ 1.0 |
| Engine gain | True E after equal minutes, new engine against the port | Lower on the mean and in at least 5 of 6 personas |
| Unreachable date | Truth: at the stated minutes the learner's true E on the exam date is above 1.8 | Recall ≥ 0.95, precision ≥ 0.7; every case needing more than 1.5 × the available hours is flagged (100%) |
| Daily targets | Share of study days on which the offered target is completed | 75–90% per persona |
| "Book the exam" | Share of learners shown this stage who pass a simulated mock at that point | ≥ 85% |

Notes:
- One 30-item mock with E near 3 has an absolute error of about 1.3 from chance alone. E against single mocks is reported, not gated.
- Reported, not gated: per-run share of engine wins; unreachable recall and precision per persona; how often the true weakest chapter is among the 3 shown on the Result (under 60% switches the Result to 6 fixed areas, D-04); the ablation table at v0.2 (D-22).
- A missed unreachable warning in a hand-built unit case is S1. A statistical miss inside the limit is not a defect.
- The owner's real history is run locally and reported only.
- A reliability plot and the gate table go in every report from v0.2.
- The gate run is part of `release.yml` (`verify`) and `e2e-manual.yml`. A failed gate is a blocker.
- The release notes say the engine was checked on simulated learners only.

## 6. Go/no-go report

One file per milestone: `docs/test-reports/<version>.md`.

```
# Test report: <version>  (<date>, commit <sha>)
Verdict: GO / GO with conditions / NO-GO

## "Done when" from PLAN (as changed by DECISIONS)
| Criterion | Evidence | Pass? |

## Results
| Suite | Passed | Failed | Skipped | Time |
(Vitest model, store, benches, calibration; e2e journeys 1–6; content checks; ported-check count)

## Gates (from v0.2)
| Gate | Value | Limit | Pass? |   + reliability plot, link to the CI run

## Budgets
Sizes (CI). Timings: median of 5, 4x throttle (gated at RC and v1.0).

## Screenshots and layout checks (from v0.3)
Sizes and languages reviewed; issues found.

## Windows (from v0.6)
windows-smoke run; update-proof log (v0.6, RC); one manual PWA install (v0.5).

## Content (SME)
Audit files and results. "MIT list page checked on <date>, source" (every deployed release).

## Defects
| Id | Severity | Title | Status |
Open blockers: <n>   Open majors: <n>

## Not tested, and why
## Risks accepted (who accepted)
## Conditions for GO, if any
```

Rules: a skipped test is listed with a reason. "Not tested" is never left empty without saying so. The PO signs off only on GO, or on conditions with an owner and a milestone. Every report lists "no test with real learners" under risks.

## 7. Defect severity

| Severity | Meaning | Examples |
|---|---|---|
| **S1 Blocker** | Data loss, wrong exam facts, privacy breach, or the app cannot be used | Restore loses or corrupts progress; a migration fails; wrong answer key or wrong exam rule (30 items, 20 minutes, 3 errors); a Why that contradicts the official answer or misdescribes a figure; a request to a host outside the allow-list; app does not start, install or work offline; a journey cannot be finished; a gate in section 5 fails; unreachable date not flagged in a unit case, or target quietly lowered; personal data in the repo |
| **S2 Major** | A main feature is wrong but there is a way around it, and no data is lost | Plan ignores a weak chapter; a thin or unclear Why; keyboard trap on one screen; clipped text at 1024×640; horizontal scroll at 390×844; a timing budget missed before RC; missing translation on a main screen |
| **S3 Minor** | Small, cosmetic, rare | Spacing, a typo, a slow fade |

Release rules:
- **S1**: blocks every milestone tag. Tester veto. No exceptions, no "known issue".
- **S2**: none open at RC or v1.0. Earlier milestones may carry an S2 if the PO accepts it in the report with a fix milestone.
- **S3**: goes to the backlog.
- Content accuracy defects are rated by the SME; an SME veto counts as S1.
- A flaky test is a defect (S2). It is fixed or deleted within the milestone, never retried into green.
- Defects are GitHub issues labelled `S1`/`S2`/`S3`, titled with what the user sees.

## 8. Simulated usability round (v0.9)

Six persona agents: Giulia (IT), Arjun (EN, weak Italian), Marco (low digital skill), Elena (keyboard-only), a returning learner, an EN first-timer. Each gets screenshots from a Playwright walk of first run, one practice block and one mock.

- Each screen comes with a task that has a checkable answer from the screenshot alone, for example: "What do you press next?", "Are you ready for your date?", "Where did your saved copy go?", "Did this mock count?".
- A wrong or unsure answer is a "confused" issue. A task that cannot be completed is "blocked".
- Clicks are counted, not seconds.
- Limits: agents do not get confused like people and cannot judge a screen reader. The report and the release notes call this a simulated round, not user testing.
