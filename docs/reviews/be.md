# Review: back end (model, store, content pipeline, CI)

Reviewer: Back-end engineer. Docs reviewed: PLAN, PRD, EXAM-AND-CONTENT, UI-SPEC, TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN.
Several objections are against my own design (TECH-DESIGN-BE). Facts marked "checked" were counted on `patente-src` on 20/12/2026.

Severity: **blocker** = cannot build or ship as written; **major** = wrong result, data risk or an untestable gate; **minor** = fix in the doc.

## Blockers

### B1. Three different bank sizes, and the build fails on the real bank
- PRD: 6,953 of 7,139 (186 excluded). PLAN: 186. EXAM-AND-CONTENT: 146 excluded, 9 duplicates, 6,984. TECH-DESIGN-BE §7: "fail on a duplicate qid".
- Checked: `quiz.json` has 7,139 rows, 7,130 unique qids, 146 rows with `q[6]=0`, 9 duplicate pairs, 3,572 true. The SME numbers are right. My own rule would fail the build on the 9 pairs.
- The pairs are not harmless: 6 of 9 sit in two different subtopics, one in two chapters (15 and 16). "Keep the first row" silently picks the chapter that the quota uses.
- **Proposal**: v1 bank = 6,984. PRD and PLAN risk line change to 146. `build-content` dedupes from an explicit `content-src/dedupe.json` (qid → kept chapter:subtopic, chosen by the SME), fails on any duplicate not listed there, and fails on a duplicate whose text or answer differs. The manifest records the three counts.

### B2. The public site is deployed from `main` from day one, with no smoke test
- `main.yml` deploys to Pages on every push after `check` and `build`. No journey runs before the deploy, and the PR check does not even build.
- Pages is production. A learner who opens a 0.x build gets an IndexedDB schema we must migrate forever ("migrations are tested from every released version"), and the service worker offers them every broken push.
- **Proposal**: (1) Pages deploys only from version tags, starting at v0.5, in `release.yml` after `smoke`. (2) `main.yml` builds and uploads the site as an artifact only. (3) `pr.yml` adds `vite build` and the size check. (4) Until v0.5 the Dexie schema may still be reset; "additive only" starts with the first deployed tag.

### B3. Backup drops `dk` and has no agreed event shape
- `Ev` has `dk` ("Non lo so") and the store row has `day`. The backup tuple has 8 fields and neither. After a restore, `replay` treats every "Non lo so" as a normal wrong answer, so ability and E differ. That breaks US-07 ("engine state survives export and import unchanged") and US-03.
- **Proposal**: backup v1 event = `[sid, seq, qid, ok, ms, changed, mode, ts, dk]` (9 fields, `dk` 0/1). `day` is stored on the session only and events take their session's day. Validation adds `dk` and lists the allowed modes instead of "≤ 4 chars". A golden backup fixture with a `dk` event is in `tests/store/fixtures/` from v0.1.

## Major

### M1. Difficulty priors: SME and BE describe two different formulas and two different files
- SME: rating `r` 1–5, `(r − 3) × 0.4`, per-feature weights, clamp ±1.5, "0 = average statement", output "`r` per subtopic and a one-line reason".
- BE: rating −2 to +2, `w0` set so a new learner has E = 6, output `{b0[], trap[]}` aligned with the row order of `quiz.json`.
- Order alignment is fragile: the 155 dropped rows shift every index.
- **Proposal**: source is `content-src/sme-ratings.json` (`{ "c:s": { r, why } }`, 656 entries, SME-owned). Output is `content/priors.json` `{ version, items: { qid: [b0, trap] } }`, keyed by qid. `b0` uses the SME formula as written and is centred at 0. The E = 6 baseline moves to the learner prior (`g.mu` chosen so that mean P(wrong) = 0.2). `trap` = 1 for `neg`, `abs` and `lim`. `content:check` fails when a subtopic has no rating.

### M2. No guessing in the model: wrong E, inflated reviews
- Every statement is true/false, so a learner who knows nothing is right half the time. The design has no rule for it.
  - "Non lo so" is scored as wrong for E. In the exam the same learner guesses and is right about half the time, so the Result headline overstates errors (UI OQ7).
  - A lucky guess on a review is graded Good. "Closed at stability ≥ 21 days with right answers on 2 different days" is passed by guessing one time in four.
  - `P = R + (1 − R)·σ(θ − b)` gives P ≥ R for every tracked item. Tracked items are exactly the ones the learner got wrong, so E is biased low: the dangerous direction.
- **Proposal**: (1) A `dk` answer updates θ as wrong but enters E as 0.5. (2) An item closes after right answers on 3 different days, one of them on its true/false sibling when one exists. (3) The recall formula is not fixed in the design. Two candidates, the current one and `P = max(σ(θ − b), 0.5 + 0.5·R)` (a forgotten item falls back to a guess, not to skill), are run on the simulator and the better-calibrated one on tracked items is kept. A gate is added: ECE on tracked items alone ≤ 0.08. (4) The simulator's truth model includes guessing and a persona that guesses instead of using "Non lo so". (5) UI OQ4: offer "Non lo so" in practice too; it is the cleanest signal we get. Not in mocks.

### M3. Gates are defined four ways
| Gate | PLAN | PRD | TECH-DESIGN-BE | TEST-PLAN |
|---|---|---|---|---|
| Learners | — | 200, 4 types | 200 (40 on PR), 6 personas | 500, 5 profiles |
| Engine beats port | lower E | in ≥ 80% of runs | on the mean and in 5 of 6 personas | lower E |
| ECE bins | — | — | 10 equal-mass | 10 equal-width, from day 3, per-profile ≤ 0.08 |
| Unreachable date | flagged | zero misses | precision and recall ≥ 0.8 | always warned |
| Daily targets | about 80% | ≥ 80% | 75–85% | — |
- "Zero misses" cannot be met by any forecast of a noisy learner. "≥ 80% of single runs" is noise-dominated and nobody has measured it.
- **Proposal**: TEST-PLAN §5 is the only gates table; PRD §6 and BE §8 link to it. Values: 6 personas (the BE list, which covers the PRD and TEST-PLAN lists); 300 learners for a gate run, 40 for a quick run; equal-mass bins, day 3 on, overall ≤ 0.05 and per persona ≤ 0.08; engine beats port on the mean and in 5 of 6 personas, with the per-run share reported only; unreachable: recall ≥ 0.9 and precision ≥ 0.75 with truth = "simulated learner has true E > 3 on the exam day"; daily targets 75–90% of days. The 80%-of-runs figure is set after the first measurement, not before.

### M4. Calibration gates never run in CI, yet they gate the release
- PRD §7: "all gates pass on the release commit". `release.yml` `verify` runs only "the checks". TEST-PLAN keeps calibration local and manual. BE says "main runs use 200" but `main.yml` has no such job.
- **Proposal**: `release.yml` `verify` runs the full gate run (ubuntu, a few minutes, no Windows cost). `pr.yml` runs the 40-learner quick run only when `src/model/**`, `content/priors.json` or `tools/simulate/**` change. The gate table is written to the job summary so the tester's report can link to it.

### M5. Store contract with the UI is missing, and two tabs can corrupt data
- FE needs a synchronous `subscribe()`/`getSnapshot()`; Dexie is async. BE does not define it. FE also says the model "recomputes when the store version changes"; a full `replay` of 20,000 events per answer cannot meet 50 ms.
- The PWA window and a browser tab can be open together. Both write `events` with the same `[sid+seq]` and both overwrite `kv.ability` from stale memory.
- **Proposal** (added to BE §5):
  - `openStore(): Promise<Store>` loads everything once into an immutable in-memory `Snapshot {version, events, sessions, tests, prefs, words, ability, items}`.
  - `store.answer(ev)` runs `update()` on the cached ability (one step, not a replay), swaps the snapshot, then writes one Dexie transaction. A failed write rolls the snapshot back and raises a store error for the Error card.
  - Full `replay` runs only on first open after an engine or bank change, and after import.
  - One writer: a Web Lock (`navigator.locks`, name `via-libera-writer`). A second tab gets a read-only screen: "Via Libera is open in another window." No BroadcastChannel sync in v1.
  - Also exported, because the UI spec needs them: `inspectBackup(file)` (answers, last date; writes nothing), `resetAll()` (Dexie plus the `localStorage` mirrors).
  - Bench in Vitest (reported, not gated on CI hardware): `replay` of 20,000 events, `buildPlan`, `passBand`. `passBand` (200 samples × 6,984 items) is computed for Result, Today and Progress only, never per answer.

### M6. Performance and size budgets disagree, and timing gates on CI will flake
- PRD: 2 cores, 4 GB; JS ≤ 300 KB; cache ≤ 8 MB; plan in 500 ms; "CI fails on a breach", measured in Playwright with 4× throttle. FE: 4 cores, 8 GB; JS ≤ 170 KB; precache ≤ 7 MB; rebuild ≤ 50 ms. BE CI has no budget job at all.
- **Proposal**: one table, in PRD §5, with the FE numbers for size (170 KB JS, 7 MB precache, 15 MB installer) and the PRD machine. Sizes are a hard gate in `pr.yml` (script over `dist/`). Timings are measured locally by the tester on the throttled profile and reported; they are not a CI gate, because shared runners vary by 2–3×. Checked: today's content is about 2.4 MB of JSON plus 2.5 MB of figures, so 7 MB holds with the Italian packs.

### M7. US-16 and "an update from 0.6.0 to 0.6.1 is proven" have no job that tests them
- `release.yml` smokes the web build on ubuntu. Nothing installs the NSIS file, drives the installed app or performs an update. "No admin prompt on the CI runner" proves nothing: the runner is an administrator.
- **Proposal**: a `windows-verify` step in the `windows` job:
  1. Run the setup with `/S`; assert the app is under `%LOCALAPPDATA%` and no machine-wide key was written (that is what "per user, no admin" means in a test).
  2. Start the app with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`; Playwright attaches over CDP and runs journey 1 shortened (seeded check) and journey 3, with the network adapter rule "no requests except the updater host".
  3. Update proof at v0.6 only, as a manual workflow: install the published 0.6.0, seed progress, let the updater take 0.6.1, assert the version and the event count. The result is attached to the test report.
- TEST-PLAN and PRD §7.3 name these steps so the criterion has evidence.

### M8. Parity is proven only on one private file, on one machine
- The parity test is skipped in CI and needs the owner's `db.json`. The v0.1 "done when" then rests on a local run nobody can repeat. The legacy code also calls `Math.random()` and `Date.now()` directly (20 calls between lines 1700 and 2260), so "same seed" works only if the port consumes random numbers in the same order as the original.
- **Proposal**: (1) Golden files: run the original page code in the Node `vm` (with `Math.random` and `Date.now` stubbed) on 20 synthetic histories from the simulator, and commit only the outputs (`tests/model/golden/*.json`: block ids, modes, sizes, E, milestone). No source code and no personal data enter the repo. CI compares the port against them. (2) Random draws are compared as sets under quota, not qid by qid; deterministic blocks are compared exactly. (3) The owner-history run stays local, and the tester records the output hash in the report.

### M9. Personal-app leftovers are in the public schema and the app bundle
- `cards` table ("legacy import only"), `src/store/legacy.ts`, modes `sd`/`v`/`g`/`f`/`x`, `cards` in the backup format. With "additive only" these stay forever. No public user has a `db.json`.
- BE §7.3 builds `lang/en/notes.json` "from the bank", which is the owner's personal notes; SME §7 says notes are rewritten and `notes.en` is rebuilt from `notes.it`.
- **Proposal**: the `db.json` converter is a Node script, `tools/legacy-to-backup.mjs`, that writes a normal backup file. No `cards` table, no `cards` key in backup v1, no `legacy.ts` in `src/`. `buildMistakes` takes cards as an argument only in the parity test. Unknown modes are kept and ignored, like unknown qids. `build-content` never reads `bank/notes.json`; notes come from `content-src/notes.{it,en}.json`. The privacy guard scans the whole repo tree in `check` (content, fixtures, golden files), not just the content output.

### M10. Goal planner: the options and the numbers do not fit together
- "Exactly two options" (PRD, TEST-PLAN property) against UI 5.11 (two buttons plus "Keep it as it is") against BE ("above 180 minutes only `moveTo`").
- UI offers "Study 50 minutes a day", but Setup and Settings allow only 15, 30, 45, 60.
- `dailyTarget` sizes the day to the 20th percentile of what the learner really does, while `planGoal` promises a date from the minutes they typed. A learner who sets 30 and does 15 is told "on track" until it is too late. That breaks "honest".
- **Proposal**: minutes are any multiple of 5 from 10 to 120. `planGoal` uses effective minutes = the lower of the setting and the measured daily mean over the last 14 calendar days (skipped days count as 0), once 5 study days exist; the status carries both numbers so the UI can say "You planned 30 minutes; you are doing about 15." `unreachable` returns `addMinutes` (omitted above 120) and `moveTo`; the criterion becomes "up to two options, never a lower bar". "Keep it as it is" stores `goalKeptAt`; the card returns after 7 days or when the gap grows.

### M11. Web storage: the address must be frozen, and the backup nudge is too late
- FE freezes the Tauri origin. The same holds for the web app: progress is tied to `https://<user>.github.io` and the precache to `/via-libera/`. A repo rename, a user rename or a custom domain hides every learner's progress. That origin is also shared with every other Pages project of the same account.
- `persist()` is asked "after the first finished session" (BE) or "after the Check" (FE). The backup card comes after a week; Safari can evict script storage after 7 days without a visit, and phones are in scope "as-is".
- **Proposal**: a release rule in DECISIONS: web origin and base path are frozen from the first deployed tag; a move ships with an export prompt on the old address first. `persist()` once, after the Check (or the first finished session, whichever is first); the result is stored. When it is refused or unsupported, the backup card appears after the 3rd study day instead of week 1. Help says that the web app and the Windows app keep separate progress and that a backup file moves it.

### M12. Content pipeline: two different tools share one name
- BE: `content:build` needs `../patente-src`, writes the committed `content/`, and CI only runs `content:check`. FE §9: "`tools/build-content` writes hashed files into `dist/content/`" at build time. CI has no source folder, so the FE version cannot run there.
- **Proposal**: `content:build` (offline, from source, output committed) stays as in BE. Hashing and copying `content/` into `dist/content/` is a Vite build step that reads only `content/` and `manifest.json`. The bank version the store keys on is the manifest hash of `quiz.json` plus `priors.json`. `package.json` gets the two script names (today it has one `content` script).

## Minor

### m1. Coverage rules for language packs disagree
- BE: fail under 99% per file. TEST-PLAN: IT and EN cover the same ids. SME: `en` and `why` cover all ids. `lang/it/` does not exist before v0.4.
- **Proposal**: `meaning`, `why.en` and `why.it` need 100% of the 6,984 ids. `manifest.json` lists the packs each milestone requires, so `content:check` passes at v0.1 without Italian packs. The model exposes `hasWhy(qid, lang)`; the UI hides Why when it is false.

### m2. The Check can start before the figures are cached
- FE §9 loads figures in the background; UI 5.3 then "skips the statement from scoring" on a missing figure. Sign chapters are all figures, so a slow first load biases the starting estimate.
- **Proposal**: the Check intro card waits for the figure precache (2.5 MB) with a plain progress line; "Begin" enables when it is done. `nextCheckItem` takes an `available(qid)` filter as a fallback, and a skipped item writes no event.

### m3. Two test properties are false as written
- "E and pass chance move in opposite directions": not true for a Poisson-binomial when chapters move in different directions.
- "A correct answer never lowers θ": undefined across `decay`, and review modes do not touch θ at all.
- **Proposal**: "lowering one chapter's P(wrong) with the others fixed lowers E and does not lower pass chance"; "at the same `now`, a correct non-review answer does not lower the posterior mean of `g + ch + sub` for that subtopic, and a wrong one does not raise it".

### m4. Round-trip and merge wording in TEST-PLAN cannot pass
- "A database equal to the original, table by table" fails on `itemState`, `kv.lastBackupAt` and `kv.deviceId`. "Bad files are refused whole" conflicts with BE "a bad event rejects its session".
- **Proposal**: equality is on `events`, `sessions`, `tests`, `prefs`, `words`, and on ability and item state after `replay` at the same `now` (tolerance 1e-9). A file that fails the shape or version check is refused whole; a session with a bad event is skipped and counted, and the report is shown to the learner in plain words. `mode: "replace"` is dropped from v1: Reset then Restore does the same and has one code path.

### m5. US-05 range has no API and no screen
- PRD: under 60 answers the estimate is a range. UI 5.4 always shows one number. A finished Check has exactly 60 answers, so the rule applies only to learners who left early.
- **Proposal**: `expected` returns `{ mid, lo, hi }`. The UI shows "about 6 to 9 errors" whenever `hi − lo > 2`, whatever the answer count. PRD takes that wording.

### m6. Small facts
- Ported checks: PLAN and PRD say 44. Checked: 43 call sites in `modeltest.js`, 27 in `guidecheck.js`. PRD should say "all ported checks" and the tester fixes the number.
- `LADDER` is `[1,3,7,14,30]` in the source; PLAN says 1/3/7/14.
- Figures total 2.5 MB, not "about 6 MB"; 6 MB is the whole precache.
- PRD US-13 omits the full audit of sign chapters that PLAN and the SME require.
- `M0` needs 120 answers and the Check gives 60. Proposal: `M0` is done when the Check is finished or skipped with 60 answers.

### m7. Pure model and the calendar
- The model takes `now` only, but "2 different days", `day` and daily targets need the learner's local date.
- **Proposal**: every entry point takes `clock: { now: number; tzOffsetMin: number }`; `dayOf(ts, clock)` is the only date function. Elapsed time is clamped at 0 so a changed device clock cannot produce a negative interval.

### m8. Over-engineering to cut or defer
- FSRS `refit` on the device: keep the function, ship it off unless the simulator shows a gain in log-loss for the fast-forgetter persona. It is the least testable part of the engine.
- PLAN gives "each weak subtopic" a stability; BE tracks items only and lets `decay` cover subtopics. Keep the BE version and record the change in DECISIONS.
- `kv.deviceId` and `deviceId` in the backup: no rule uses it. Drop it; one less identifier in a file users may share.
- `ts-fsrs`: keep only if it adds under 15 KB gzip; else port the two formulas we use (about 80 lines) with its test vectors.

### m9. CI details
- TEST-PLAN and PLAN list the PR paths as `src/**`, `content/**`, `package*.json`; BE adds `tools/**`, `tests/**`, the config files and the workflow file. TEST-PLAN §3 should take the BE list.
- The release `smoke` job downloads Chromium; "nothing is downloaded" holds only locally. Cache `~/.cache/ms-playwright` by the Playwright version.
- The installer needs the network once for the WebView2 bootstrapper on a machine without WebView2. Help says so; PRD "no internet after the first load" stays true for the web app only.
- PLAN says the updater key is "generated by CI setup"; BE generates it once in WSL and stores it with `gh secret set`. Same intent; DECISIONS records the BE wording.

## Wave 3 follow-up: DEF-07, the precision limit is not reachable by tuning

Run on 22/12/2026 on the tuning seeds only (`--sets goal --n 30`, seed bases 1000 and 5000; 360 learners, 4,889 cases). The held-out base 1,000,000 was not used. `src/model` is not changed.

### What the data says
- The balanced goal set puts exam dates at 0.3 to 2.2 of each learner's true ready day, half of them between 0.75 and 1.3. Flagging every date gives precision 0.605; the planner today gives 0.610.
- The hours forecast at the probe is too wide to split those dates. The true hours to the ready day divided by `hours.mid` runs from about 0.5 to 1.3 (10th to 90th percentile) within one persona on day 14; the log error has a spread of 0.93.
- Threshold sweep on `planGoal` (top, middle or mean of the range; start, slope and cap of the far-date margin; 6,825 settings), with recall ≥ 0.95 and no clear case missed: best precision 0.611. Without the clear-case rule: 0.644.
- A third status ("tight": the middle estimate fits, the top does not) keeps every unreachable date off "on track", but the "unreachable" status itself reaches only 0.62 to 0.66.
- A refitted forecast (log hours from E, its range, answers, probe day and minutes) halves the error spread (0.45). Trained on one seed base and tested on the other, it reaches precision 0.64 to 0.69 at recall 0.95, and misses 11 to 26 clear cases. It does not reach 0.7 either, and it is fitted to the simulator, which shares the engine's model shape.

### Proposal (needs a DECISIONS entry that the Tester and the SME accept; the limit stays 0.7 until then)
1. Keep 0.7, and give BE a model task: a better hours forecast (the refit above as a start), judged on held-out seeds, with the clear-case rule kept at 100%.
2. Or change what the gate measures, not the number: precision on dates outside 0.8 to 1.25 of the true ready day, where the forecast can be expected to decide; inside that band report only, and show those learners a "tight" status rather than "on track" or "out of reach".
- No code changes until the Tester and the SME pick one. BE will not edit `LIMITS` or the goal set without that entry.
