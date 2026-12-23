# w5-r3 review: Tester (v0.6 round 3: coverage, flakiness, gates, release readiness of v0.6.0)

Read at `dde0ce2` (main, Main CI green): the round-2 fixes (D-60, `docs/test-reports/v0.6-r2-fixes.md`), against
`docs/reviews/w5-r2-qa.md`, D-08, D-26, D-54, D-58, D-59, D-60, `docs/test-reports/wave-4.md`, `wave-4-po.md` and
`docs/reviews/parent-model-reuse.md`.

Run by me in WSL (node 22, `PW_LOCAL=1`), working tree clean before and after:
- `npm run typecheck`, `npm run lint`, `tsc -p tests/windows --noEmit`, `npm run check-i18n` (543 keys, 0 errors): clean.
- `npx vitest run`, 3 plain runs in a row: runs 1 and 3 had 47 files, 698 passed, 8 skipped. Run 2 had 2 timeouts while
  other jobs loaded the machine (load average 15.7 on 22 cores). See M5.
- `npx playwright test tests/e2e/windows-app.spec.ts --repeat-each 5`: 40 of 40, including the new negative-then-positive
  test and the M13 test. The W5 Help test had 5 of 5 this time.
- Full local e2e: 43 of 43 (5.4 min).
- I did not re-run the gates. `git diff 6fc217b..dde0ce2 -- src/model/engine tools` touches no gate code. `sameRule.ts`
  is new, but the simulator does not call it. My base 1,000,000 run from round 1 still holds.
- I stepped through `release.yml`, `release-plan.mjs`, `updater.ts`, `UpdatePanel.tsx`, `tests/windows/*` for the rc
  (`v0.6.0-rc.1`, rehearsal to `0.6.1-rc.1`), `v0.6.0` (rehearsal) and `v0.6.1` (proof from 0.6.0), phase by phase,
  against the updater's state rules. Nothing ran on Windows (D-26). There are no GitHub Releases yet
  (`gh release list` is empty), so `releases/latest/download/latest.json` answers 404 today.

## Verdict

**`v0.6.0-rc.1`: GO. `v0.6.0`: not yet. It follows the rc run, as D-59 says.**

- Round 2 B1, B2 and the gating majors M1 to M4, M10, M11 and M13: **closed** (table below).
- New blockers: none.
- Majors: 2 new ones (M14, M15). Both have to be settled before `v0.6.0` but do not stop the rc. The round-1 and round-2
  majors M5 to M9 and M12 are still open. Two of them have to be decided before `v0.6.0` (M8) or before `v0.6.1` (M12).
- Before I record GO for `v0.6.0`, I need: the rc run read against TEST-PLAN section 2, M14 decided, M8 decided, and the
  open UX and SME items D-60 lists closed by their owners.

## Round 2 findings

| R2 | Status | Evidence |
|---|---|---|
| B1 positive phase after the negative one; stale `pending` | Closed | `updater.ts:139-145` clears `pending` on any failure. `updater.test.ts` covers a bad signature then the right one, and a failure followed by nothing on offer. `tests/windows/about.ts:41-64` reads About's state before pressing. `update.spec.ts:56-57` restarts the app first. `windows-app.spec.ts:277-317` runs the whole sequence over the stand-in bridge, with the call log (`check:8, download:8:bad, check:9, download:9:ok, install:9`, then `check:10…` after the restart): 5 of 5. |
| B2 proof's launch check already found the update | Closed | Same helper and restart. `update.spec.ts:30-36` stores the launch state; both summaries print it (`release.yml:363`, `:566`). The updater fixes are in the code the 0.6.0 tag will ship. See m1 for a weakness in what the seed records. |
| M1 W2.6 made no check | Closed | `smoke.spec.ts:84-93`: clears `updateCheckedOn`, reloads with the firewall rule on, waits for the day to be stored again, then "Could not check", button "check", no alert, then practice and Today. `dropPref` edits the stored doc. The app merges each kv write into the stored doc (`api.ts:2183-2186`), so nothing writes the key back before the reload. |
| M2 request log missed every boot | Closed | `app.ts:101-105` attaches the listener, then reloads. `WINDOWS.md:57-59` says what is not logged. |
| M3 W2.5 fallback not measurable | Closed as asked, but see M14 | `release.yml:231-241`, `--repeat-each 5` with the pass count in the summary. |
| M4 WINDOWS.md claims | Closed | Lines 36-40, 52, 56-59, 94-96 in EN, and the IT section to match. `tauri-conf.test.ts` checks 1100×680 and 1024×640. One wording nit is in the minors (m3). |
| M10 PO docs | Closed | TEST-PLAN section 2 "Windows release steps" (`TEST-PLAN.md:87-116`) has one row per `release.yml` step name; I checked the names one by one. `:15` and `:125` follow D-54 and D-59. README and README.it link the stable installer. `RELEASE-NOTES.md` has v0.6.0. |
| M11 W3.3 could not fail for a broken updater | Closed (gap named) | `release.yml:246-251` curls the endpoint first; `smoke.spec.ts:124-141` needs "You have the latest version." on 200. On the rc and on v0.6.0 the endpoint is 404 (no Release exists), so the real HTTPS path is first tested by v0.6.1's `windows-smoke` W3.3, then by `update-proof`. `WINDOWS.md:113-115` says so. |
| M13 an older stored find offered | Closed | `updater.ts:84` and `isNewer` (`:153-174`). I checked the pre-release rules by hand: `0.6.1-rc.1 > 0.6.0-rc.1`, `0.6.0 > 0.6.0-rc.1`, `0.6.0-rc.2 > 0.6.0-rc.1`, `rc.1.1 > rc.1`. Unit test and e2e (`windows-app.spec.ts:319`). |

### The rc and v0.6.0 runs, traced

- **rc rehearsal**: seed (nothing served, so the launch check ends `offline`), then negative. The helper presses
  "Check for updates", B is offered and `updateFound` = `0.6.1-rc.1`. "Update" then fails on the signature in
  `download()`, before `closeForUpdate`. Then positive: restart, `isNewer(0.6.1-rc.1, 0.6.0-rc.1)`, About shows "Update"
  with "Version 0.6.1-rc.1 is ready.", and "Update" asks the new manifest. That path holds. If the steps cross UTC
  midnight, the launch check runs again and finds B as well, so the result is the same.
- **v0.6.0**: the same, with B = 0.6.1. W3.3 sees 404 and accepts "Could not check".
- **v0.6.1 proof**: `releases/latest` is 0.6.1 by then. The seed's launch check finds it, or, see m1, the reload cuts it
  short. The positive step handles both states (an "Update" button, or "Check for updates" to press).

## Blockers

None.

## Majors

### New

**M14 One W2.5 failure in 5 fails the tag, so the "2 in 5" fallback rule can never be applied** (`release.yml:234-241`,
`tests/windows/playwright.config.ts:13`, D-54 "Known risks", TEST-PLAN `:98`)
- **What**: `retries: 0` and `exit $code`. If any of the 5 runs fails, the step fails, so `windows-smoke` fails and
  `publish` is skipped. The summary and the `::warning::` at 2 or more failures come after the job is already red.
  Nothing says what 1 failure in 5 means. D-08's fallback (D-54: "journey 3's native dialogs fall back to D-08's
  reinstall check if they are flaky") has no path in the workflow.
- **Why it matters**: UI Automation over the Save and Open dialogs is the least proven step (round 1: "may need
  adjusting"). Running it 5 times makes a red run 5 times as likely. On the rc that is the measurement we want. On
  `v0.6.0`, one flake loses the version number: tags are never moved, so the fix goes forward to 0.6.1, and the plan
  then rehearses on 0.6.1 again.
- **Done when** (PO and Tester, DECISIONS line; this is a release-step rule, not a gate limit):
  - The rc keeps the step as it is, and I read the 5 results in the rc report.
  - Before `v0.6.0`, one rule is recorded. Either (a) the step fails the job only at 2 or more failures in 5, and
    1 failure is written to the summary and opens a defect; or (b) if the rc shows any W2.5 failure, `v0.6.0` runs
    W2.5 once and the D-08 reinstall check takes over the dialog part, as a known risk in `WINDOWS.md`.
  - Either way the D-08 reinstall check needs a step name and a TEST-PLAN row before it can be the fallback. Today it
    does not exist in `release.yml`.

**M15 `web` job runs the timing-bound unit tests, and they time out when the machine is loaded** (`release.yml:111`,
`tests/model/engine/draw.test.ts:43-50`, `tests/model/engine/audit.test.ts:146`; DEF-46 and DEF-47 family)
- **What**: in my run 2 of 3, `draw.test.ts` "every quota rule holds over 10,000 draws" hit its 180 s timeout. Its
  normal time is about 20 s. `audit.test.ts` "every answer wrong for 6 days" hit the 30 s default. Other jobs were
  loading the machine (load average 15.7). Runs 1 and 3 passed. Round 2 already saw the stress replay at 1,307 ms
  against 1,500 ms (M5).
- **Why it matters**: a red `web` job on a tag stops `windows`, so the tag is lost (no Windows jobs and, on a non-rc tag,
  no Pages). The 4-core runner is less loaded than this PC, so it is less likely there. But three tests in this family now
  depend on wall time, and none of them has a margin that I would bet a version number on.
- **Done when** (owner BE, with my M5): the tag's `web` job either runs `npm test` with a raised `testTimeout` for the
  `tests/model/engine` long cases, or it runs those cases with a fixed iteration budget instead of a timeout. The stress
  timing gets the margin DEF-46 asks for. Main CI keeps the strict timings and stays the place where they are watched.

### Open from rounds 1 and 2

| R | Where now | Needed by | Note |
|---|---|---|---|
| M8 proof hash lookup (DEF-48) | `release.yml:524`, `:423-429` | **decide before `v0.6.0`** | `gh run list --status success` needs the whole v0.6.0 run green. A red `pages` job after `publish` (as DEF-34 on v0.5.0) makes the v0.6.1 proof throw, and the `release-hashes` artifact expires after 90 days. There are two fixes. One is to upload `SHA256SUMS` as a Release asset, which only v0.6.0's own `publish` job can do. The other is to look the run up by `--status completed` plus the artifact name, which v0.6.1's workflow can do. Pick one before the tag. I prefer the asset. |
| M12 a failed proof leaves the next patch without one | `release-plan.mjs:58` | before `v0.6.1` | Unchanged. If the v0.6.1 proof is red, 0.6.2 sees two published releases and skips the proof with a `::notice::`. Either a rule plus a test case in `release-plan.test.ts`, or a D-59 line saying that the PO sets `VL_UPDATE_PROOF=true` the same day a proof is red. |
| M5 stress timing (DEF-46) | see M15 | before `v0.6.0` | Joined with M15. |
| M6 unhandled error (DEF-47) | | can ship | 0 of 3 this round. Still not explained. |
| M7 re-ask out of the gates (DEF-45) | TEST-PLAN section 5 | before `v0.6.0` | Still not written: `grep -n 're-ask\|errStep' docs/TEST-PLAN.md` finds nothing. D-58's finding (the slope is about 1.22 to 1.26 without the re-ask; the gates leave out the simulated re-ask) belongs in the gate table's notes. |
| M9 exact Progress compare (DEF-49) | `update.spec.ts:77` | can ship | Unchanged. An update that crosses local midnight changes the goal line. The rc run shows whether it matters. |
| Defect log | DEF-45 to DEF-49 | before `v0.6.0` | They are named in D-60 "Still open" but are in no defect register with an owner and severity (`grep -rln DEF-44 docs` shows where the register lives). |

## Minors

- **m1 The seed's "launch check" record can show a check that the reload cut short** (`app.ts:103-104`,
  `updater.ts:58-61`, `update.spec.ts:30-35`). The app starts its launch check as soon as the store is ready. `attach()`
  then reloads the page. If the Rust check is still running, the reload drops its JS promise: `updateCheckedOn` is
  already stored, `updateFound` is not. After the reload the same-day rule skips the check, About is idle, and the seed
  records `check: (no line)`. The proof still passes, because the positive step presses "Check for updates" then. But
  the B2 diagnostic ("did the launch check find it?") reads wrong, and the proof then does not take the path TEST-PLAN
  `:115` describes ("About offers this release"). Fix: in `attach()`, wait until `updateCheckedOn` is set and About is
  not "Checking…" before the reload, or record the launch state before the reload. This does not affect learners, who
  do not reload.
- **m2 Version fields of the release commit are not listed anywhere.** D-59 says "the release commit sets the version
  fields". `meta` checks only `package.json`, and the `windows` job reads `tauri.conf.json`, which points at
  `package.json`. `src-tauri/Cargo.toml:3` is still `0.5.1`. Tauri should take the exe's ProductVersion from the config,
  but `Assert-Install.ps1:27` fails on a mismatch, and that has not been seen on a runner yet. One line in TEST-PLAN or
  `docs/WINDOWS.md` naming `package.json`, `package-lock.json` and `Cargo.toml` (and `Cargo.lock`) would save an rc
  number.
- **m3** `WINDOWS.md:56` says "with all outbound traffic of the app blocked by the firewall". `Block-App.ps1` blocks
  only the app exe, where the Rust update check runs. The WebView2 processes are not blocked, and that the page asks
  for nothing outside comes from the W2.7 log instead. Say "the app's own update check blocked, and no request outside
  the app in the log" in EN and IT.
- **m4** The rc's B build is `0.6.1-rc.1`. Whether NSIS and the HKCU `DisplayVersion` take a pre-release version
  exactly as given is first seen on the rc. If it fails there, the rc is doing its job. Record the result in the rc
  report and do not hotfix the plan.
- Round-2 minors: unchanged. That covers `watchErrors` logging the refused URL, `eventCount` on a missing store, the
  7-Zip version, and the "FAIL" label in the small gate report: the "Daily targets met" row still prints FAIL in the
  report-only table of `npm test`.

## Backward compatibility and template impact

- Backward compatibility: web learners see only the stricter same-rule card (fewer cards, all on the rule). No gate row,
  `LIMITS` value, stored format or kv key changed. `updateFound` is now offered only when it is newer, which is additive.
  The frozen origin and the identifier are guarded on PR CI.
- Template impact: none. No other repo or template uses these files.

## What I need

For the rc tag (nothing blocks it):
1. A green Main run on the release commit, with the version fields (m2) set to `0.6.0-rc.1`.
2. The rc run's artifacts (`windows-smoke`, `update-rehearsal`, `release-hashes`) for the rc report. That report goes in
   `docs/test-reports/v0.6.0-rc.1.md` and is read row by row against TEST-PLAN section 2.

For `v0.6.0`, on top of a green rc report:
1. M14 decided and recorded.
2. M8 decided. If it is the asset, it must be in the v0.6.0 commit.
3. M15 and M5, M7, and DEF-45 to DEF-49 in the defect register.
4. The open UX and SME items from D-60 closed by their owners, including the Italian SmartScreen title on the rc run.
