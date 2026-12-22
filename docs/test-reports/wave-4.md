# Test report: wave 4 (v0.2.0, v0.3.0, v0.4.0, v0.5.0)  (22/12/2026, commit 2164f6d)

Run by the Tester in WSL (`~/via-libera`, node 22.11) on commit `2164f6d`, which is also `origin/main`. CI (`Main`) on that commit is green (1 min 53 s).

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-52), `docs/test-reports/wave-3.md`, `wave-3-po.md`, `v0.5.md`, `v0.5-po.md`, `docs/reviews/def-07-options.md`, `docs/reviews/w4-r1-*` to `w4-r3-*`, `docs/audits/`.

The working tree was clean at the start (`git status` empty): the v0.5 work of DEF-30 is committed and pushed. This run changed no file but this report. All logs are in `test-results/w4-final/` and `test-results/w4-r4/` (git-ignored).

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.2.0** | **GO** | Every gate passes on a fresh full run, exit 0 with `--strict`. DEF-07 is closed under D-49: all eight goal rows pass on seed bases 1000, 5000 and 1,000,000. |
| **v0.3.0** | **GO** | Three recorded review rounds. The one blocker left in round 3 is fixed (D-52) and passes the check its reviewers wrote; shown in a new capture, `w4-r4`. |
| **v0.4.0** | **GO** | Both Why files audited in full, every entry; notes, trap words and figures audited. Zero Class A open. All 279 Why fixes are in the shipped files, checked word for word. |
| **v0.5.0** | **NO-GO** | The app passes all four checks on a release build. The deploy would fail: the `github-pages` environment accepts deployments from branch `main` only, and the release workflow deploys from the tag (DEF-34). |

- A GO is the Tester's part only. Each tag still needs its release commit (version in `package.json` and `src-tauri/Cargo.toml`; `release.yml` stops when the tag and `package.json` differ) and the PO sign-off, in order.
- No tag was made. The repo has no tags, local or on `origin`. Versions are still `0.0.0`.
- Tester veto: **1 open blocker** (DEF-34, v0.5.0 only). DEF-07 is closed.
- Since the last reports: 5 defects closed, 9 opened (1 blocker, 1 major, 7 minor).

## Tester's confirmations asked for in DECISIONS

- **D-49**: confirmed. This includes the three rows that went beyond my ruling: the 0.75 floor for clear cases shown "not reachable" (I had ruled 0.70), the finite-hours row at 0.95, and the tight cap at 0.45. The condition "every blocking row passes on all three bases, from the repo, at exactly k = 1.3" is met (see Gates). `NOT_REACHABLE_K` is 1.3 and a unit test freezes it.
- **D-51** (amends D-49: the Result carries the sentence, "We will check again" and the link, not the option buttons): confirmed. It was my proposal. `first-run.test.tsx` and `goal-fit.spec.ts` cover it. The SME confirmed it in `w4-r3-sme.md`. D-51 is no longer provisional.
- **SME side of D-49**: the SME made her acceptance depend on the same rows on bases 1000 and 5000 in a Tester report (`w4-r2-sme.md`, section 6). This report carries them. Her notes accept "every D-49 row" and raise nothing against the 0.75 floor; no separate line on that row is recorded. I read it as accepted. The SME may overrule.
- No gate limit was changed by me. D-49 changed what the precision row counts; the number is still 0.7.
- The PO copies these confirmations into DECISIONS. That file is not in my task.

## "Done when" from PLAN (as changed by DECISIONS)

### v0.2.0 Learning engine

| Criterion | Evidence | Pass? |
|---|---|---|
| The engine beats the ported planner: lower true E after the same minutes | 4.881 vs 5.260; better in 6 of 6 gate personas, 12 of 12 persona runs | Yes |
| Calibration error ≤ 0.05 | ECE 0.0156 | Yes |
| The goal planner flags dates that cannot be reached (D-07, D-49) | 0 of 1,515 unreachable dates on track; "not reachable" precision 0.747, recall 0.733; all 8 rows pass on 3 seed bases | Yes |
| Hand-built unit cases of D-49 (each S1 if it fails) | `goals.test.ts`, "three states": 9 cases pass | Yes |
| Quota audit (D-02 as amended) | Accepted on two documents. The count on the 61 mocks stays owed (DEF-05) | Yes |
| Golden parity on 20 synthetic histories (D-36) | `golden.test.ts` passes | Yes |

### v0.3.0 Redesign and first run

| Criterion | Evidence | Pass? |
|---|---|---|
| Screens at 1280x800 and 1024x640 pass UX and HCI review | Rounds 1 to 3 recorded by UX, HCI, PO and SME. Round 3: UX and SME no blocker; HCI and PO one blocker, the same one. Fixed in D-52, passes the reviewers' own check, shown in `w4-r4` | Yes, see "Screens" |
| At most 4 actions to the first check statement; a plan after any exit from the check (D-03) | `first-run.spec.ts` passes | Yes |
| Personal content cut | Guard test passes (D-46) | Yes |
| Three inline hints (D-30) | In the captures, both languages and sizes | Yes |

### v0.4.0 Two languages

| Criterion | Evidence | Pass? |
|---|---|---|
| All strings extracted | `check-i18n`: 524 keys in both files, 0 errors, 0 warnings | Yes |
| No hard-coded strings (lint rule) | On as an error; lint passes | Yes |
| `why.it`, `notes.it`, `traps.it` | 6,984 of 6,984; 74 rules; trap classes present | Yes |
| SME audit, at most 2% errors after fixes, zero Class A (D-13) | Both Why files read in full, 6,993 rows each. Class A open: 0. Known errors left after fixes: 0 | Yes, see "Content" |
| Every Why of a figure statement checked in both languages with the figure open (D-13) | 3,921 figure rows in each audit; each part report says how the figure was seen | Yes |
| Language switch | `language.spec.ts` passes | Yes |
| Rules for a topic in both languages (US-22) | Both ship; English audited, 0 Class A | Yes |

### v0.5.0 Web

| Criterion | Evidence | Pass? |
|---|---|---|
| Installable from Edge/Chrome | `install.spec.ts` on a release build under `/via-libera/`: manifest valid, `start_url` and `scope` are `/via-libera/`, icons 192, 512 and maskable 512 are real PNGs, a service worker controls the page, Chromium reports no installability error. Headless only | Yes (one manual install owed) |
| Works offline after first load | `offline.spec.ts` on the same build: load, offline, reload, practise | Yes |
| No third-party requests (network log) | `network.spec.ts` on the same build: full journey, every request to the app's own origin | Yes, 0 third-party hosts |
| Release build | `VL_RELEASE=1 VITE_BASE=/via-libera/ VITE_APP_VERSION=0.5.0 npm run build`: exit 0. `content/list-check.json` is dated 22/12/2026 | Yes |
| PWA on GitHub Pages | Not deployed: `https://abhishekpcnair.github.io/via-libera/` returns 404. Deploys only from the tag (D-26), and that deploy would be refused (DEF-34) | **No** |
| About, licences, privacy, SmartScreen help page | In the build; the network journey opens each one. No licence or copyright notice on the figures | Yes |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | 6 s |
| `npm run lint` | pass, 0 warnings | 0 | | 6 s |
| `npm run check-i18n` | 524 keys | 0 | | |
| `npm test` (32 files) | 553 | 0 | 8 | 38 s |
| Full gate run: `node tools/simulate.mjs --n 50 --seed-base 1000000 --workers 22 --out-dir … --strict` (870 learners) | 31 rows | 0; **exit 0** | | 546 s |
| Goal set, base 1000 and base 5000: `--sets goal --n 30` (180 learners each) | 8 goal rows each | 0 | | 233 s, 237 s |
| `npm run build` | pass | | | 9 s |
| Release build, base `/via-libera/` | pass | | | 8 s |
| Playwright in the repo (17 files, 33 tests) | 33 | 0 | 0 | 3.1 min |
| Smoke set (`--grep-invert @full`) on a release build, base `/` | 10 | 0 | | 1.1 min |
| `@smoke` journeys on a release build, base `/via-libera/` | 5 | 0 | | 1.1 min |
| Capture run `w4-r4` (36 runs, 1,602 PNGs, 1,124 screens scanned) | 36 | 0 | | 14.6 min |
| CI `Main` on `2164f6d` | success | | | 1 min 53 s |

- Skipped in `npm test`: 7 gate cases that run only in the full set (run above), and the owner `db.json` case (file absent, never committed).
- The quick set inside `npm test` still prints "Daily targets 74% to 82%, FAIL" without asserting it. The full set passes (76% to 84%). Reported only.
- The two goal-set runs exit 1 under `--strict`. The cause is the tool, not a gate: rows of the sets that were not run print "0.000 vs 0.000, FAIL" (DEF-36). All goal rows pass.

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
| E vs mean of 20 mocks, MAE (days 10–30) | 0.648 | ≤ 1.5 | Yes |
| E vs true E, MAE (days 10–30) | 0.526 | ≤ 1.0 | Yes |
| E vs true E, MAE (days 1, 2, 5) | 0.966 | reported | |
| Result E after the check vs true E, MAE | 1.091 (bias −0.54) | ≤ 1.5 | Yes |
| Daily targets met, per persona | 76% to 84% | 75–90% | Yes |
| Cohort goal cases: unreachable shown reachable | 0 of 283 | 0 | Yes |
| Guessing set: ECE max | 0.0206 | ≤ 0.08 | Yes |
| Guessing set: E vs mocks / vs truth, MAE | 0.628 / 0.517 | ≤ 1.5 / ≤ 1.0 | Yes |
| Guessing set: Result E vs true E, MAE | 1.313 (guesser bias −1.50) | ≤ 1.5 | Yes |
| Stress set: ECE max | 0.0228 | ≤ 0.10, reported | Yes |
| "Book the exam": true pass chance when shown | 0.966 (shown to 41 of 90) | ≥ 0.85 | Yes |
| 20,000 answers, ms per call | replay 247, answer 18, E 141, plan 62, goal 128 | < 500 | Yes |

Every number outside the goal rows equals wave 3, as expected: only `planGoal` changed. Timings differ.

### Goal rows of D-49, on the three seed bases

| Row | Limit | Base 1,000,000 (held-out, judged) | Base 1000 | Base 5000 |
|---|---|---|---|---|
| Unreachable dates shown on track | 0 | 0 of 1,515 | 0 of 1,508 | 0 of 1,486 |
| Clear cases not shown on track | all | 941 of 941 | 962 of 962 | 957 of 957 |
| Recall of "not on track" | ≥ 0.95 | 1.000 | 1.000 | 1.000 |
| Precision of "not reachable" | ≥ 0.7 | 0.747 (1,110 of 1,486) | 0.764 (1,097 of 1,435) | 0.744 (1,083 of 1,456) |
| Recall of "not reachable" | ≥ 0.7 | 0.733 | 0.727 | 0.729 |
| Clear cases shown "not reachable" | ≥ 0.75 | 719 of 941 = 0.764 | 745 of 962 = 0.774 | 735 of 957 = 0.768 |
| Clear cases with finite hours shown "not reachable" | ≥ 0.95 | 403 of 411 = 0.981 | 378 of 392 = 0.964 | 381 of 387 = 0.984 |
| "Tight" share of all goal reads | ≤ 0.45 | 0.398 | 0.407 | 0.403 |

- The held-out figures equal those written in D-49. The "exact finite-hours figure" D-49 asked for is 403 of 411 = 0.981.
- All 24 cells pass. The thinnest margins: clear cases on the held-out base (0.764 against 0.75) and finite hours on base 1000 (0.964 against 0.95).

Reported with every gate run, as D-49 asks (held-out base):
- By probe day. Day 14: precision 0.776, recall 0.665, tight 48% of reads, 42% of tight truly unreachable. Day 35: 0.721, 0.812, 30%, 38%.
- Per persona, "not reachable" precision / recall, tight share: novice 0.784 / 0.797, 46%; returning 0.641 / 0.824, 39%; strong 0.429 / 1.000, 16%; irregular 0.954 / 0.632, 40%; weak on signs 0.723 / 0.821, 41%; fast forgetter 1.000 / 0.543, 46%.
- Tight dates that are truly unreachable: 41%. Clear cases shown tight: 222 of 941. Never-ready learners' dates shown tight: 214 of 530.
- Reachable dates: on track 19, tight 592, not reachable 376, of 987. At 1.4 × the ready day or later: 19, 270 and 85, of 374.
- The same date read the next day: 100 of 2,438 change state (4.1%). All 100 are between tight and not reachable. None crosses the on-track line in either direction.

What this means for the learner. It is a pass, not a clean result, as D-49 says:
- No date that cannot be reached is shown as fine.
- "Not reachable" is wrong about 1 time in 4.
- Only 19 of 987 reachable dates are shown on track. A learner with a comfortable date is still warned, now mostly with "tight". This is DEF-31.

The held-out base has now been read on every run since wave 2. D-49 already rules that any later change to k, the margin, the split or the forecast is judged on a new base named before the run.

Other notes:
- The Result's range holds the true E in 71% of gate learners. Reported, not gated.
- Reliability: slightly too cautious at the top. Bin 0.8–0.9: predicted 85.3%, right 87.0%. Bin 0.9–1.0: 92.6%, 95.1%.
- The `gates` job in `release.yml` has still never run on GitHub: no tag exists. Locally the same command exits 0. On a CI runner it will take much longer than here (22 cores locally; the job allows 300 minutes).

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 161 KB | 300 KB | Yes |
| Full offline cache | 4.9 MB (459 entries) | 8 MB | Yes |

`dist` of the release build is 5,252,301 bytes. Timings are not measured (gated at RC).

## Screens

### Recorded reviews (`docs/reviews/w4-*`)

| Round | Capture, commit | UX | HCI | PO | SME | Fixed in |
|---|---|---|---|---|---|---|
| 1 | `w4-r1`, `32145ef` | 3 blockers | 2 | 2 | 2 | D-50 |
| 2 | `w4-r2`, `09dc80b` | 2 blockers | 0 | 1 | 1 | D-51 |
| 3 | `w4-r3`, `1ba28a4` | 0 | 1 | 1 | 0 | D-52 |

- The blockers of rounds 1 and 2 are recorded as fixed on screen by the reviewers who raised them.
- Round 3 has one blocker, raised by HCI and the PO: after the Result link "See your options on Progress", the focused "Your goal" heading sat under the top bar (heading top at 0 or 1 in all 32 shots).
- Both reviewers wrote the acceptance for it: the heading wholly below the bar at both sizes and in both languages, and a Tester check that the heading's top is at or below the bar's bottom. The PO wrote: "With B1 fixed and shown in a capture, the PO accepts the screens."

### Capture `w4-r4` on `2164f6d` (holds D-52), run by me

Same scripts as `w4-r3`, nothing else changed: light, dark, Larger text, reduced motion, keyboard only, en and it, 1280x800 and 1024x640, plus the seeded states.

- **Round 3 blocker: fixed.** In all 32 `progress-goal-from-result-*` cases the focus is on the `h2` "Your goal" / "Il tuo obiettivo" and its top is at 80 px (1024x640) or 81 px (1280x800), under a bar of about 60 px. `goal-fit.spec.ts` asserts the same against the bar's real bottom at both sizes and in both languages, and passes.
- Seen by eye by me: `states/en-1024x640/B-goal/09`, `states/it-1280x800/B-goal/13` (heading in view above the yellow card, options under it) and `states/it-1280x800/C-mock/07` (the failed-mock line of D-52 under the ready date). I did not read the other 1,599 shots by eye.
- axe: 0 violations on 1,124 screens.
- Focus not obscured: 12,286 tab stops. The only one ever covered is the skip link (off screen under reduced motion on 88 screens, a corner under the header elsewhere), as in `w4-r2` and `w4-r3`. All four keyboard walks complete (232 to 234 Tab presses).
- Fit before an answer: 1,472 statement checks (check, practice, mock; all text sizes), 0 not fitting, 0 figures under 180 px.
- Why panel: every wrong answer has an open Why; no Why text under the Next button.
- Reduced motion: no running animation over 0.01 ms.
- Layout flags, both known or by design: Mistakes statements cut at two lines (by design); `largest/it-1024x640/33-debrief-all-open`, "Practise these 18" off screen with every Why open at Larger text (also flagged once in `w4-r2`; reported, minor).

### Why this is a GO and wave 3 was not

In wave 3 four blockers were fixed and nobody had looked at the result or said what "fixed" meant. Here the blocker's own reviewers wrote the check and gave it to the Tester, it passes, and a capture shows it. What stays open, and does not block:
- HCI and the PO have not recorded a look at `w4-r4`. The PO does that at sign-off. If either finds the fix lacking, this GO falls.
- The capture follows the link with a mouse click, so the focus ring on the heading is not drawn in the shots. With the keyboard: not checked by me.
- D-52 also changed things no reviewer has seen on screen: the failed-mock line (the SME's own text, word for word), the 182 px statement area in the short mock layout, ink back links, and the Italian `reason.due` "Errori che tornano oggi.". The last one is marked "SME to confirm" in D-52 and no confirmation is recorded. It is wording, not an exam fact.
- Capture gaps listed by the reviewers and still open: the goal "ready" state; Today on day 9 after "Keep my plan"; the goal card at Large and Larger text; an Italian date on the 1st; a crossing scene and a lettered panel at Larger text (owed to the SME for D-12).

## Content

### Why, Italian (`docs/audits/why-it-2026-12-22.md`)

```json
{"checked":6993,"A":18,"B":32,"wrong":4,"miss":7}
```

- Every checked row read, no sample. 3,921 figure rows. 18 Class A and 32 Class B, all fixed. No polarity error among them.
- Checked by me: 24 fix files hold 50 entries for 50 ids; all 50 are in `content/lang/it/why.json` word for word; the file has 6,984 ids, as the bank (D-01). The polarity test passes with 0 flags.

### Why, English (`docs/audits/why-en-2026-12-22.md`)

The figure handed to me matches the audit file:

```json
{"checked":6993,"A":53,"B":176,"fixed":229,"wrong":8,"miss":3}
```

- Every checked row read against statement, answer and figure. 3,921 figure rows. 53 Class A and 176 Class B, all fixed. A second SME rewrote 8 fixes and found 3 Class A the first had missed.
- Checked by me: 24 fix files hold 229 entries for 229 ids; all 229 are in `content/lang/en/why.json` word for word.
- Before the fixes the English file had 53 Class A in 6,993 (0.8%) and 229 errors of both classes (3.3%). Class B was above the D-13 level of 6 in 300 in 12 of 24 parts. After the fixes no known error of either class is open. PLAN and D-13 judge the state after fixes.
- `content/lang/en/why.json` holds 7,130 ids; the bank has 6,984. The extra 146 are the unverified statements, which the app never shows (D-01). Reported only.

### Notes, trap words, figures

| Audit | Checked | Class A | Class B | Open |
|---|---|---|---|---|
| `notes.it`, `traps.it` (`notes-traps-it-2026-12-22.md`) | 175 items | 4 | 8 | 0 |
| `notes.en`, `traps.en` (`figures-2026-12-22.md`, part 2) | 74 rules, 61 words, 5 classes, 34 trap words | 0 | 2 | 0 |
| The 166 figures changed in D-47 (`figures-2026-12-22.md`, part 1) | 166 figures, 1,309 statements, rendered in two fonts | 0 | 3 | 0 |
| All 413 figures against their statements (`content/SOURCES.md`) | 413 | | | 378 passed as drawn, 35 fixed, 0 open |

- Ministry list check: `content/list-check.json`, dated 22/12/2026. The release build passes with it and `release.yml` sets `VL_RELEASE=1`.
- Figures licence: none named in About or `content/SOURCES.md`. No notice was added. The owner has not decided.
- Personal data: no learner file in `content/`; the guard test passes.

### Limits of the audits, as I read them

- In the Italian audit a second reader found 7 of the 18 Class A; in the English one 3 of 53. A second pass still finds wrong rules, so some are likely left. Nobody has measured how many. The gate counts found errors after fixes and is met. A blind re-read of a fresh sample of 300 per file belongs to the content re-audit at v0.9.
- Most figures were "seen" as SVG source, not as a rendered picture (19 of 24 parts in Italian; each English part says which).
- All texts and both audits were made with AI help at build time. No driving instructor outside the team has read them.
- The portal PDF of the 2021 list was replaced on 21/09/2026 and has not been compared with the source (DEF-38).
- Answer-key questions raised by the audits are not settled (DEF-39).

## Defects

### Open

| Id | Severity | Title | Owner, due |
|---|---|---|---|
| DEF-34 | **Blocker for v0.5.0** | The `github-pages` environment has one deployment policy: branch `main`. The `pages` job of `release.yml` deploys from the tag ref, which matches no policy, so GitHub would refuse the deployment and the release run of `v0.5.0` would fail. Read by me with `gh api repos/…/environments/github-pages/deployment-branch-policies`. Fix: add a tag policy `v*.*.*` to that environment. A pushed tag is never moved, so fix it before tagging | BE with the repo owner; before the v0.5.0 tag |
| DEF-31 | Major, reported only (D-49 follow-up 1) | Reachable dates are still warned: 19 of 987 on track, 376 "not reachable"; at 1.4 × the ready day or later 19 and 85 of 374. The no-date window at the default profile is about eight months wide (D-51). Needs a measured target and a better far-date forecast, judged on a new held-out base | BE, SME informed; target before v1.0 |
| DEF-32 | Minor, reported only (D-49 follow-up 2) | "Not reachable" precision is 0.429 for the strong persona and 0.641 for returning | BE; before v1.0 |
| DEF-33 | Minor, reported only (D-49 follow-up 3) | Status flips: 4.1% of dates change state overnight, all between tight and not reachable, none across the on-track line. I do not call that high and ask for no hold rule. Stays in every gate report; the SME may ask for the rule | BE, SME |
| DEF-35 | Minor | TEST-PLAN section 5 still has the single pre-D-49 row for the unreachable date. D-07 calls that table the only definition; `LIMITS` and `gates.test.ts` already follow D-49 | Tester, in a task that names the file |
| DEF-36 | Minor | `simulate.mjs --sets goal --strict` exits 1: rows of the sets that were not run are printed as FAIL | BE |
| DEF-37 | Minor | In `release.yml` the smoke step builds again without `VL_RELEASE` and without the tag version (Playwright runs `vite build` unless `PW_NO_BUILD=1`), so the smoke set does not test the release build. Run by me on the release build: 10 of 10 pass | BE |
| DEF-38 | Minor | The list check's own caveat: the portal PDF changed on 21/09/2026 and was not compared with `official-ab-2021.json`. Some studied statements may no longer be asked. Their answers stay correct | SME; before v1.0 |
| DEF-39 | Minor | SME leftovers from the audits: answer-key questions on rows 6288, 2401, 2411 and 2602; the Italian alt text of figure 53 ("più grande"); "dosso" and "abbaglianti" translated differently in `gloss.json` and the notes; the English word sheet for "solo" repeats its gloss | SME |
| DEF-05 | Minor | The count on the 61 mocks is owed (D-02 as amended) | SME, when the data arrives |

### Closed since the last reports

| Id | Title | Evidence |
|---|---|---|
| DEF-07 | Unreachable date: precision 0.610 against 0.7 | D-49 (three goal states, k = 1.3). Fresh full run exits 0; all 8 goal rows pass on bases 1000, 5000 and 1,000,000; 9 hand-built unit cases pass; the three states are on screen with icon, word and options (rounds 1 to 3, `w4-r4`). Tester and SME acceptance as above. Its three follow-ups are DEF-31 to DEF-33 |
| DEF-27 | No dated ministry list check; release build failed | `content/list-check.json` of 22/12/2026; `release.yml` sets `VL_RELEASE=1`; the release build exits 0 |
| DEF-28 | Content audits owed | English Why audited in full, 229 fixes applied; 166 figures re-checked; `notes.en` and `traps.en` audited |
| DEF-29 | `SOURCES.md` named MIT for the figures | The licence cell of the figure rows is empty; About names none |
| DEF-30 | v0.5 work not committed | Committed and pushed (`2363036`, `4f19beb`, `7b30ad9`); `Main` green |

Open blockers: **1** (v0.5.0 only). Open majors: 1. Open minors: 8.

## Not tested, and why

- The live site: not deployed (404). The `@smoke` set against the live URL waits for the deploy.
- Install prompt in a real Edge or Chrome window: headless only. Owed once the site is live.
- The `gates`, smoke and Pages jobs on a real tag: no tag exists. The first tag is their first run.
- The focus ring on "Your goal" after pressing Enter on the Result link: the capture clicks with the mouse.
- A by-eye read of `w4-r4` beyond the three shots named above.
- 1366x625, 390x844, 200% zoom, screen reader, timings: as in wave 3.
- Windows shell and updater: due at v0.6.
- The owner history: file absent, never committed.
- Real learners: none. Every gate number comes from simulated learners that share the engine's model shape.
- Explanations: I checked that the fixes are applied, not that they are right.

## Risks accepted

None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape.
- "Not reachable" is wrong about 1 time in 4, and most reachable dates are still warned (DEF-31).
- Explanations in both languages were written and audited with AI help; a second pass still found Class A errors.
- The exam counts per topic rest on two documents, not on counted exam sheets.
- The 2021 list on the portal changed in September 2026 and was not compared (DEF-38).
- The figures have no licence yet; the owner has not decided.
- The gate job has never run on a CI runner.

## Conditions

**v0.2.0, v0.3.0, v0.4.0 (GO), in order, for each tag:**
1. A release commit with that version in `package.json` and `src-tauri/Cargo.toml`.
2. PO sign-off. For v0.3.0 the PO looks at `w4-r4` first, as the PO's round 3 note says, and the SME confirms the Italian `reason.due` text.
3. The PO records the Tester's confirmations of D-49 and D-51 in DECISIONS.
4. The release run of the tag is green before the next tag is pushed. It is the first real run of the `gates` and smoke jobs.

**v0.5.0 (NO-GO), to turn it:**
1. DEF-34: a tag policy on the `github-pages` environment, shown by the same `gh api` call.
2. v0.2.0 to v0.4.0 tagged and their release runs green.
3. The ministry list check repeated on the day of the release (D-17). Today's is dated 22/12/2026.
4. Then: release commit, PO sign-off, tag, release run green, the live URL serves the app, the `@smoke` set passes against it, one manual install in Edge or Chrome.

```json
{"v0.2.0":"GO","v0.3.0":"GO","v0.4.0":"GO","v0.5.0":"NO-GO","blocking":["DEF-34: github-pages environment allows deployments from branch main only; the Pages deploy from tag v0.5.0 would be refused"]}
```
