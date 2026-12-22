# Test report: wave 3 (v0.2.0, v0.3.0, v0.4.0)  (22/12/2026, commit f36efdc)

Run by the Tester in WSL (`~/via-libera`, node 22.11) on commit `f36efdc`, which is also `origin/main`. CI on that commit is green (1 min 20 s).

The working tree was clean at the start (`git status` empty). Nothing under `src/`, `content/` or `tests/` was changed by this run.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.2.0** | **NO-GO** | The same gate still fails: unreachable date, precision 0.610 against 0.7 (DEF-07). No engine change since wave 2. Version is still `0.0.0`. No PO sign-off. |
| **v0.3.0** | **NO-GO** | v0.2.0 is not tagged. The round 2 review blockers are fixed (D-48), but no review of the fixed screens is recorded. |
| **v0.4.0** | **NO-GO** | v0.3.0 is not tagged. New S1: the English rules ship four wrong rules that the SME already fixed in Italian (DEF-26). `docs/it/DECISIONS.md` lacks D-47 and D-48 (DEF-15). |

- No tag was made. The repo has no tags.
- Tester veto: **2 open S1** (DEF-07, DEF-26).
- No PO sign-off exists for any of the three versions.
- A tag would still stop in CI: `release.yml` checks the tag against `package.json`, which says `0.0.0` (`src-tauri/Cargo.toml` too). The full gate run in `release.yml` would also stop it (DEF-07).
- Progress since wave 2: 8 defects closed, 1 lowered, 4 new.

## "Conditions for GO" from wave 2

### v0.2.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | Learner's notes out of `content/` and `build-content`, with a guarding test (DEF-18) | Done (D-46). `build-content` no longer reads them. The new `lang/en/notes.json` is a different file (not the bank file, no "you missed"). `content.test.ts` guards it. `git log --all` shows the path only from `f2ffdb1` | Yes |
| 2 | Unreachable-date precision ≥ 0.7, recall ≥ 0.95, no miss on clear cases, held-out seeds (DEF-07) | **1.000 / 0.610.** Same numbers as wave 2. No commit touched `src/model` since. No DECISIONS entry changes the limit, and `LIMITS.goalPrecision` is still 0.7 | **No** |
| 3 | PO amends D-02 (DEF-05) and signs off | D-02 amended on 22/12/2026. No PO sign-off | Half |
| 4 | Version 0.2.0 in `package.json` and `src-tauri/Cargo.toml` | Both `0.0.0` | **No** |

### v0.3.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | v0.2.0 tagged | Not tagged | **No** |
| 2 | UX, PO and SME review this round's screens and raise no blocker | Round 1 raised 1 blocker (fixed, D-47). Round 2 raised 4 (fixed, D-48, commit `f36efdc`). A third capture of the fixed build exists (`test-results/w3-r3`, 848 screens), but **no review of it is recorded** in DECISIONS or anywhere in the repo | **Not shown** |
| 3 | PO sign-off; version 0.3.0 | Neither | **No** |

### v0.4.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | v0.3.0 tagged | Not tagged | **No** |
| 2 | SME audit files for `why.it`, `notes.it`, `traps.it`, zero Class A; polarity check exists and its flags are reviewed (DEF-19) | Three audits in `docs/audits/`. Zero Class A left open in each. `tests/model/why-polarity.test.ts` runs in `npm test`: 0 flags. See "Content" | Yes |
| 3 | Lint rule for hard-coded strings on as an error (DEF-20) | `i18n/no-hardcoded-strings` is `error` for `src/ui`; lint passes; `tests/ui/i18n-lint.test.ts` proves it fires | Yes |
| 4 | English rules ship, or US-22 for English is moved (DEF-21) | They ship: 74 rules, 25 topics with rules in the English captures. **But four of them state a wrong rule** (DEF-26) | **No** |
| 5 | `docs/it/DECISIONS.md` up to date (DEF-15) | Holds D-43 to D-46 and the D-02 amendment. D-47 and D-48 are missing | **No** |
| 6 | PO sign-off; version 0.4.0 | Neither | **No** |

## "Done when" from PLAN (as changed by DECISIONS)

### v0.2.0 Learning engine

| Criterion | Evidence | Pass? |
|---|---|---|
| The engine beats the ported planner: lower true E after the same minutes | 4.881 vs 5.260; better in 6 of 6 gate personas and in 12 of 12 persona runs | Yes |
| Calibration error ≤ 0.05 | ECE 0.0156 | Yes |
| The goal planner flags dates that cannot be reached | 0 of 1,515 unreachable dates shown as reachable. 968 of 987 reachable dates are flagged too: precision 0.610, limit 0.7 | **No** (DEF-07) |
| Quota audit (D-02 as amended) | Table accepted on two documents; SME veto S-03 lifted. The count on the 61 mocks stays owed and is listed open | Yes |
| Golden parity on 20 synthetic histories (D-36) | `golden.test.ts` passes | Yes |
| PO sign-off | None | No |

### v0.3.0 Redesign and first run

| Criterion | Evidence | Pass? |
|---|---|---|
| Screens at 1280x800 and 1024x640 pass UX and HCI review | Two wave 3 rounds, 5 blockers, all fixed. No recorded review of the fixed screens | Not shown |
| At most 4 actions to the first check statement; a plan after any exit from the check (D-03) | `first-run.spec.ts` passes | Yes |
| Personal content cut | Tree, build and history are clean (D-46) | Yes |
| Three inline hints (D-30) | In the `w3-r3` captures, both languages and sizes | Yes |

### v0.4.0 Two languages

| Criterion | Evidence | Pass? |
|---|---|---|
| All strings extracted | `check-i18n`: 470 keys in both files, 0 errors, 0 warnings | Yes |
| No hard-coded strings (lint rule) | On as an error; passes | Yes |
| `why.it`, `notes.it`, `traps.it` | `why.it` 6,984 of 6,984; 74 rules; trap classes present | Yes |
| SME audit, zero answer-contradicting errors (D-13) | Italian: done, zero Class A open. English Why of figure statements: no audit file (DEF-28) | Italian yes; English no |
| Language switch | `language.spec.ts` passes | Yes |
| Rules for a topic in both languages (US-22) | Both ship. English has 4 wrong rules | **No** (DEF-26) |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | 21 s |
| `npm run lint` | pass, 0 warnings | 0 | | 23 s |
| `npm run check-i18n` | 470 keys | 0 | | |
| `npm test` (31 files: model, engine, store, calibration quick set, UI, tokens, lint rule, polarity) | 506 | 0 | 7 | 40 s |
| Gate run, full: `node tools/simulate.mjs --n 50 --seed-base 1000000` (870 learners, 22 workers) | 25 rows | **1** (goal precision) | | 462 s |
| Speed, 20,000 answers, run alone (`STRESS_STRICT=1`) | replay 175 ms, answer 14, E 118, plan 49, goal 114 | 0 | | 3 s |
| `vite build` | pass | | | 8 s |
| `VL_RELEASE=1 vite build` | stops, as D-48 wants: no `listCheckedOn` | | | |
| Playwright in the repo (15 files, 27 tests) | 27 | 0 | 0 | 2.5 min |
| CI on `f36efdc` | success | | | 1 min 20 s |

- Skipped in `npm test`: 6 gate cases that run only in the full set (run above with the simulator); the owner `db.json` case (file absent, never committed).
- The capture run was not repeated by me. The last one, `test-results/w3-r3` (git-ignored), was made on `f36efdc` at 03:12 to 03:24: 25 walks, 848 screens, 2 sizes, IT and EN, light, dark, Larger text, reduced motion, keyboard only. Its summary is used below and marked as such.

## Gates (fresh run, held-out seeds, base 1,000,000; 50 learners per persona)

| Gate | Value | Limit | Pass? |
|---|---|---|---|
| Mean true E, engine vs ported planner | 4.881 vs 5.260 | lower | Yes |
| Gate personas where the engine is better | 6 of 6 | at least 5 of 6 | Yes |
| Engine vs port near the bar (strong learner) | −0.05 (−0.07 to −0.04) | ≤ 0 | Yes |
| Engine vs port, every persona run | 12 of 12 ≤ 0 | all ≤ 0 | Yes |
| ECE from answer 61 | 0.0156 | ≤ 0.05 | Yes |
| ECE per persona, max | 0.0246 | ≤ 0.08 | Yes |
| ECE on tracked items | 0.0356 | ≤ 0.08 | Yes |
| Log-loss vs running accuracy | 0.3908 vs 0.4176 | below | Yes |
| Log-loss vs legacy `chapterRates` | 0.3908 vs 0.4350 | below | Yes |
| E vs mean of 20 mocks, MAE | 0.648 | ≤ 1.5 | Yes |
| E vs true E, MAE | 0.526 | ≤ 1.0 | Yes |
| Result E after the check vs true E, MAE | 1.091 (bias −0.54) | ≤ 1.5 | Yes |
| Daily targets met, per persona | 76% to 84% | 75–90% | Yes |
| Guessing set: ECE max | 0.0206 | ≤ 0.08 | Yes |
| Guessing set: E vs mocks / vs truth, MAE | 0.628 / 0.517 | ≤ 1.5 / ≤ 1.0 | Yes |
| Guessing set: Result E vs true E, MAE | 1.313 (guesser bias −1.50) | ≤ 1.5 | Yes |
| Stress set: ECE max | 0.0228 | ≤ 0.10, reported | Yes |
| Unreachable dates shown reachable | 0 of 1,515 | 0 | Yes |
| Clear cases (need over 1.5 × the hours) flagged | 941 of 941 | all | Yes |
| **Unreachable date: recall / precision** | **1.000 / 0.610** | ≥ 0.95 / ≥ 0.7 | **No** |
| "Book the exam": true pass chance when shown | 0.966 (shown to 41 of 90) | ≥ 0.85 | Yes |
| 20,000 answers, ms per call | replay 185, answer 18, E 116, plan 63, goal 118 | < 500 | Yes |

Per persona (true E engine vs port, ECE, daily targets met):
- novice: 4.815 vs 5.219, 0.0185, 82%
- returning: 2.678 vs 2.921, 0.0246, 79%
- weak reader: 5.968 vs 6.320, 0.0107, 76%
- weak on signs: 4.358 vs 4.694, 0.0206, 78%
- fast forgetter: 5.390 vs 5.858, 0.0105, 79%
- irregular: 6.076 vs 6.550, 0.0171, 84%

Every number equals wave 2. That is expected: the engine, the simulator and the seeds did not change.

The failing gate (goal set: 180 learners, 2,502 dates, 987 reachable):
- 968 of 987 reachable dates are flagged (98%). Near the boundary: 412 false alarms in 782 cases.
- Day 14: 530 of 530 reachable flagged, precision 0.606. Day 35: 438 of 457, precision 0.615.
- False alarms by persona: returning 288, weak on signs 264, novice 262, strong 122, irregular 32, fast forgetter 0.
- For the learner: a date they would reach is shown as out of reach, and the app asks for more minutes or a later date.

Other notes:
- The quick set inside `npm test` still prints "Daily targets 74% to 82%, FAIL" without asserting it. The full set passes. Reported only.
- The Result's range holds the true E in 71% of gate learners. Reported, not gated.
- Reliability plot: `--out-dir` writes `reliability.md` and `reliability.svg` (DEF-22 fixed). The last one on disk (`test-results/gates`, 01:35) shows the engine slightly too cautious at the top: bin 0.8–0.9 predicted 85.3%, right 87.0%; bin 0.9–1.0 predicted 92.6%, right 95.1%. No answers below 0.5.
- `release.yml` now has a `gates` job (full run, `--strict`, table and plot in the job summary). It has never run, as no tag exists.

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 159 KB | 300 KB | Yes |
| Full offline cache | 4.8 MB (443 entries) | 8 MB | Yes |

Timings not measured (gated at RC).

## Screens

Not captured again in this run, and not read by eye by me. From the `w3-r3` summary (848 screens on `f36efdc`):
- axe: 0 findings.
- Before an answer, statement, figure and answers fit on every measured statement (check, practice, mock; all text sizes).
- Keyboard walks complete (232 to 234 Tab presses); no focus finding. The "hidden skip link" rows in the sweep are a harness artefact, shown by a separate probe.
- Lettered figures in Dark were captured in the mock (D-48 fix).
- Rules cards show in English and Italian, each with the "written for this app" line.
- Mistakes rows: the cut statements are the intended fold (D-47).

Review blockers of wave 3, by the record in DECISIONS:

| Blocker | Fix | Test in the repo |
|---|---|---|
| Round 1: figure text ran out of its panel in other fonts (166 figures) | D-47 | `figure-text.spec.ts` passes |
| Round 2: figures unreadable in Dark | D-48 | `dark-figures.spec.ts`, `tokens.test.ts` pass |
| Round 2: About claimed the 2024 list "not yet in use" with no date | D-48 | Wording changed; `VL_RELEASE=1` build stops without the check file |
| Round 2: About claimed figures "checked against every statement" | D-48 | Wording changed |
| Round 2: Italian Words list lacked the "written for this app" line | D-48 | `layers.spec.ts` passes |

Still needed: UX, PO and SME look at the `w3-r3` screens and record "no blocker", or their findings.

## Windows
Not due (v0.6).

## Content

### The why.it audit figure handed to me

The figure passed to me for this report is:

```json
{"checked":0,"A":0,"B":0,"wrong":0,"miss":0}
```

It says nothing was checked. It does not match the repo, so I do not use it as the result. `docs/audits/why-it-2026-12-22.md` states:

```json
{"checked":6993,"A":18,"B":32,"wrong":4,"miss":7}
```

What I checked on the repo figure:
- 24 part reports and 24 fix files exist in `docs/audits/why-it/`.
- The per-part table adds up: 6,993 checked, 18 Class A, 32 Class B.
- The fix files hold 50 entries for 50 distinct ids. All 50 are in `content/lang/it/why.json` word for word.
- 6,993 is the rows with `checked=1`; 6,984 distinct ids, as in the bank (D-01).
- The polarity test runs in `npm test` and passes with 0 flags and an empty reviewed list.
- I did not re-read explanations myself in this run.

Limits of that audit, as it states them:
- In 19 of 24 parts the figure was "seen" by reading the SVG source, not a rendered picture. D-13 asks for the method to be stated, and it is. The SME owns whether that is enough.
- The audit was written before commit `8b68ceb`, which changed the text width in 166 figures and the hours line in 960, 964 and 965. The SME re-check of those figures is open (D-47).
- Open questions it raises: the answer key of row 6288 (`7d75e546ef`), and the Italian alt text of figure 53.

### Other packs
- **`notes.it`, `traps.it`**: `docs/audits/notes-traps-it-2026-12-22.md`. 175 items read in full. 4 Class A and 8 Class B found, all fixed. Zero Class A open.
- **`notes.en`: 4 Class A, open (DEF-26).** The English rules were shipped in `f2ffdb1` without the four fixes. Read by me against the Italian file:

| Rule | English says | Italian (fixed) says |
|---|---|---|
| 13 | "Pedestrian and bicycle in the same circle: pedestrians and cyclists use the same path." | Two signs: no line is one shared path; a vertical line is a cycle track beside the pavement |
| 22 | "Arm raised straight up: Everyone stops, as with yellow." | Stop before the crossing if you can without danger |
| 59 | "Illegal parking and a forgotten document do not take points away." | Some forbidden parking does take points (disabled bays, bus stops, bus lanes) |
| 62 | "In snow or on ice: high gears…" | Low gears downhill |

  The SME audit warned of this in its section 7. I did not check the 5 Class B fixes or the other 70 rules in English. No audit file covers `notes.en` or `traps.en`.
- **English Why of figure statements**: D-13 asks for both languages with the figure open. No audit file exists for English, and the figures are now this app's own drawings (DEF-28).
- **Quota**: accepted on two documents (D-02 amended). The count on the 61 mocks is owed.
- **Ministry list check**: `content/list-check.json` does not exist. About shows the neutral sentence of D-48. `release.yml` does not set `VL_RELEASE=1`, so a tag would build without the check (DEF-27).
- **Figures licence**: About names none, as the owner has not decided (D-47). `content/SOURCES.md` still lists `fig/*.svg` and `fig/index.json` under "Project licence (MIT)" (DEF-29). Not changed by me.
- **Personal data**: no file in `content/` holds "you missed" or the source learner's mock ids.
- MIT list page: not re-checked in this run.

## Defects

### Open

| Id | Severity | Title | Status |
|---|---|---|---|
| DEF-07 | **S1 Blocker** (gate fails) | Unreachable date: precision 0.610 against 0.7; 98% of reachable dates flagged | Open, unchanged. No work on it in wave 3. Owner: BE. Blocks v0.2.0 |
| DEF-26 | **S1 Blocker** (Class A, D-13) | `content/lang/en/notes.json` states 4 wrong rules (13, 22, 59, 62) that the SME fixed in `notes.it`. No audit of `notes.en` and `traps.en` | New. Owner: SME (carry the 9 Italian fixes into English, audit both English files), BE (a test that the fixed rules match in both languages). Blocks v0.4.0 |
| DEF-27 | Major | `release.yml` does not set `VL_RELEASE=1`, so the "no release without a dated list check" guard of D-48 is off on a tag. `content/list-check.json` is missing | New. Owner: BE (workflow), SME (the check). Due before v0.5.0 |
| DEF-28 | Major | D-13 parts still open: English Why of the 3,919 figure statements not audited with the figure open; SME re-check of the 166 figures changed in D-47 | New. Owner: SME. Due before v0.5.0 |
| DEF-15 | Minor | `docs/it/DECISIONS.md` stops at D-46; D-47 and D-48 are missing | Open again. Owner: PO. Blocks v0.4.0 (condition 5) |
| DEF-29 | Minor | `content/SOURCES.md` names the MIT licence for the figures, while About names none because the owner has not decided | New. Owner: PO with the repo owner |
| DEF-05 | Minor | The count on the 61 mocks is owed (D-02 as amended); listed open at every sign-off | Lowered from Major. Owner: SME, when the data arrives |

### Closed in this wave

| Id | Title | Evidence |
|---|---|---|
| DEF-18 | Learner's notes in the repo and the build | D-46; file rebuilt, guard test passes, history holds the path only from `f2ffdb1` |
| DEF-19 | No SME audit of the Italian help; no polarity check | Three audit files, zero Class A open, 50 fixes applied, polarity test at 0 flags. The English side moved to DEF-26 and DEF-28 |
| DEF-20 | No lint rule for hard-coded strings | Rule on as an error; lint passes; rule test passes |
| DEF-21 | English has no rules | 74 English rules ship and show. Their errors are DEF-26 |
| DEF-22 | Gate run not in `release.yml`; no plot | `gates` job with `--strict`, summary table and reliability plot. First real run comes with the first tag |
| DEF-23 | "Dark" click did not take once | Fixed in `f7209b2`; `settings.test.tsx` passes. Not seen again by me; I did not repeat the capture run |
| DEF-24 | Mistake thumbnails without reserved height | Fixed in `aec8c37`. Not re-measured by me |
| DEF-25 | Journeys were short forms | Now in the repo and passing: mock time-out with the 5:00 and 1:00 announcements, leave, reopen before and after the deadline, offline, the prefilled issue. Smoke set is first run, backup, offline (journeys 1, 3, 5). The throttled-network run of journey 5 was not checked |

Open blockers: **2**. Open majors: 2. Open minors: 3. Closed in this wave: 8.

## Not tested, and why
- The capture run and a by-eye read of the screens: not repeated; `w3-r3` used.
- 1366x625, 390x844, 200% zoom: not in the capture run.
- Screen reader: not possible in this setup.
- PWA install, one manual check: due at v0.5.
- Windows shell and updater: due at v0.6.
- The `gates` job and the smoke job on a real tag: no tag exists.
- English packs: only the four rules above were read.
- Owner history: file absent.
- Timings against the PRD budgets: gated at RC.
- Real learners: no test with real learners.

## Risks accepted
None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape. All gate numbers are on simulated learners only.
- Explanations in both languages were written with AI help. The Italian audit was also done by the team's SME role, mostly from SVG source.
- The exam counts per topic rest on two documents, not on counted exam sheets.
- No dated check of the ministry list page.
- No test with real learners.

## Conditions for GO

**v0.2.0**
1. Unreachable-date precision at least 0.7 with recall at least 0.95 and no miss on clear cases, on the held-out seeds (DEF-07). A change of the limit needs a DECISIONS entry that the Tester and the SME both accept.
2. Version 0.2.0 in `package.json` and `src-tauri/Cargo.toml` in the commit to be tagged.
3. PO sign-off.

**v0.3.0**
1. v0.2.0 tagged.
2. UX, PO and SME review the `w3-r3` screens (or a newer capture) and record no blocker.
3. PO sign-off; version 0.3.0.

**v0.4.0**
1. v0.3.0 tagged.
2. `notes.en` carries the Italian fixes; an SME audit file covers `notes.en` and `traps.en` with zero Class A (DEF-26).
3. `docs/it/DECISIONS.md` holds D-47 and D-48 (DEF-15).
4. PO sign-off; version 0.4.0.

**Before v0.5.0**: DEF-27, DEF-28, DEF-29, and the items wave 2 listed as not tested.

```json
{"v0.2.0":"NO-GO","v0.3.0":"NO-GO","v0.4.0":"NO-GO","blocking":["DEF-07 unreachable-date precision 0.610 < 0.7 (blocks v0.2.0, so all three)","DEF-26 notes.en ships 4 Class A wrong rules (blocks v0.4.0)","v0.3.0: no recorded review of the fixed screens","DEF-15 docs/it/DECISIONS.md lacks D-47 and D-48 (v0.4.0)","package.json and Cargo.toml version 0.0.0","no PO sign-off"]}
```
