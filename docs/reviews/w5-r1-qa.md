# w5-r1 review: Tester (v0.6 round 1: coverage, flakiness, gates, release readiness of v0.6.0)

Read at `6fc217b` (main): Track W `3d83056..74fd76a`, Track E `72f6f71..6fc217b`. Read against `docs/PLAN.md`,
`docs/stories/v0.6.md`, D-08, D-26, D-49, D-53 to D-58, `docs/test-reports/wave-4.md`, `wave-4-po.md`,
`docs/reviews/parent-model-reuse.md` and the two track reports.

Run by me in WSL (node 22, 22 cores), working tree clean before and after:
- `npm run typecheck`, `npm run lint`, `tsc -p tests/windows`: clean.
- `npx vitest run`, 7 plain runs in a row: 41 files, 624 passed, 8 skipped. One of the 7 ended with "Errors 1 error" (see M6).
  Then 3 runs side by side: 2 of 3 failed the stress test (see M5).
- The release gate run exactly as `release.yml` runs it (`simulate.mjs --n 50 --seed-base 1000000 --strict`): exit 0,
  0 FAIL rows, 6 min 49 s. It reproduces Track E's figures for base 1,000,000 exactly. Log: `~/via-libera-sim/qa-r1/`.
- Not run: the full local e2e (Track E reports 35 of 35), anything on Windows (no runner here, and D-26 allows none
  outside tags).

## Verdict

**v0.6.0: NO-GO.** Five blockers. Four of them are work the stories require that is not on `main` yet. The fifth is a
gap in the release plan: if the first Windows tag fails, the next tag publishes without a rehearsal or a proof.

- Blockers: 5 (B1 to B5). Each one must be fixed before the `v0.6.0` tag, or before `v0.6.0-rc.1` if the PO takes R1.
- Majors: 10 (M1 to M10). M1 to M4 must be fixed before the tag, because without the fix a W2 or W6 acceptance can pass
  without testing anything. M5 to M10 can ship with an owner and a date.
- Track E: GO on the engine side. The gates hold and I reproduced them. Its "no blocker" report missed that S0 is Track E's
  story (B1).

## Tester rulings asked for in DECISIONS

| Entry | Ruling |
|---|---|
| D-55 (E1, E2) | Confirmed. The parity test (2,000 lists), `LegacyRates` to 1e-9, and 0 of 20 golden histories with a changed M5 are in the suite and pass. |
| D-56 (E3 fields, E4, E7) | Confirmed for what ships. The invariant "no qid answered today is in today's plan" and the same-day closing test pass. |
| D-57 ship gate | Confirmed as a gate. The slope row is badly posed (see the D-58 row), but it is the row we agreed, and it failed, so the flag stays off. |
| D-58 numbers | Confirmed for base 1,000,000 by my own run (true E 4.881 vs 5.260, ECE 0.0156, 0 of 1,515, 941 of 941, "not reachable" 0.747 / 0.733, finite hours 0.981, tight 0.398, book 0.966; timing measured alone, replay 181 ms). I did not re-run 1000, 5000 or 6,000,000. |
| D-58 hold 1 (`errStep` out of the release gates) | Accepted for v0.6.0 **with DEF-45** (M7). The app's re-ask is the same as in v0.5, so v0.6.0 is no worse. But this is now a known safety-row failure for learners who take the re-ask, so it cannot stay a footnote. |
| D-58 hold 2 (`unseenDraw` off) | Accepted. |
| D-58 verdict (`errSiblings` off) | Accepted. The judged run had the draw on, which the shipped configuration does not have. That does not matter while the flag is off, but the 2,000,000 result does not carry over to v0.9. |
| D-58 held-out bases | Accepted, with a condition for v0.9: 2,000,000, 3,000,000, 4,000,000 and 6,000,000 have all been read. The v0.9 re-tune names a base outside these in DECISIONS before its run. |

No gate limit was changed by anyone in v0.6. I checked `LIMITS`, `gates.test.ts` and the gate table against wave 4.

## Blockers

### B1 S0 is not on `main`
- **Where**: `src/platform/` does not exist. `src/app/api.ts:1589` still holds `INSTALLER_URL`. `Today.tsx` mounts no
  `UpdateNotice`, `main.tsx` has no `startUpdateChecks`, and the nine `update.*` keys are not in `en.json` / `it.json`.
- **What**: `docs/stories/v0.6.md` section 2 step 1 and D-53 make S0 Track E's first PR, merged before both tracks.
  Track E reports no blocker but did not ship it.
- **Why it blocks**: W3 and W5 sit on S0's files. Without them, `windows-smoke` step "W3.3" (`release.yml:247-248`) and
  both update jobs click "Check for updates" and "Update", which do not exist. A tag today fails on purpose and the
  Release stays a draft. The tag cannot be moved, so that version number is gone.
- **Done when**: S0 merged with its acceptance ("no visible change on the web, all suites green"), and UX and the SME have
  confirmed the strings on the PR.

### B2 W3 updater is not built
- **Where**: `src/platform/updater.ts`, `UpdateNotice.tsx`, About "Version X" and "Check for updates", plus
  `updater.test.ts` and `UpdateNotice.test.tsx`. None of them exist.
- **Why it blocks**: W3 acceptance 1 and 2 are the only tests of the "never during a session", "once a day" and
  "close the store before install" rules. No Windows job can see those rules. Both update jobs need the UI to run at all.
- **Done when**: W3 acceptance 1 to 5 pass on Linux CI, and the web bundle check shows the updater is not in the web
  bundle (acceptance 5).

### B3 W5 installer link and its unit test
- **Where**: `src/app/api.ts:1589` is `${REPO_URL}/releases/latest`, not `…/releases/latest/download/ViaLibera-setup.exe`.
  Help has no numbered steps and no Updates line. `src/platform/windows.test.ts` does not exist.
- **Why it blocks**: `publish` proves that the stable URL returns the file (`release.yml:429-441`), but the app does not
  link to that URL. Help's "Get the Windows app" would still open a Release page. W5 acceptance 1 and 3 have no test.
- **Done when**: W5 acceptance 1 to 4 pass. The 1024×640 EN and IT capture of Help is on the PR.

### B4 `src/platform/tauri-conf.test.ts` (W2.9) is missing
- **What**: the in-app half of W2.9 only checks the origin on the runner after the build (`smoke.spec.ts` "W2.9"). Nothing on
  PR CI fails if `identifier`, the origin or `useHttpsScheme` changes.
- **Why it blocks**: D-25 and D-54 freeze the origin from 0.6.0. If it changes, every user's IndexedDB disappears after
  an update: that is data loss, the worst failure in TEST-PLAN. A tag run would catch it only after the change is merged,
  and by then the change may already be in a tag.
- **Done when**: the test exists, runs in `npm test`, and fails on each of the three changes (show the three red runs on
  the PR).

### B5 If the first Windows tag fails, the next tag skips both the rehearsal and the proof
- **Where**: `release.yml:55-57` runs the rehearsal only when `patch = 0` or the tag is an `-rc`. `release.yml:58-62` runs the
  proof only on `patch = 1` (or with `VL_UPDATE_PROOF`), and only when an earlier published release ≥ 0.6.0 exists.
  `gh release list` is empty today: v0.5.x made no GitHub Release.
- **Failure case**: `v0.6.0` is the first run of about 20 steps that have never run (W's "only provable on a tag run"
  list). Say one of them fails and the draft stays. The fix ships as `v0.6.1`. That tag has `patch = 1`, so there is no
  rehearsal, and there is no earlier published release, so the proof is skipped with a warning. `publish` then makes
  0.6.1 the first public Windows release without any update path tested. The milestone also has no clear way to close:
  the proof would need 0.6.2 plus a repo variable set by hand.
- **Done when**: the rehearsal runs whenever no published, non-draft release of this `major.minor` exists yet (read with
  `gh release list`), not on `patch = 0`. The proof runs on the first tag after that release exists. One plan simulation
  each for "0.6.0 failed, then 0.6.1" and "0.6.0 published, then 0.6.1" goes in the PR. See also R1.

## Majors

### Fix before the tag (otherwise the acceptance can pass without testing anything)

**M1 W2.6 offline check passes even with no check at all** (`smoke.spec.ts:70-88`)
- The test asserts only that nothing is shown. The stub updater shows nothing anyway. After W3 the test still proves
  nothing: W2.4 has already launched the app that day, and the once-a-day rule (`updateCheckedOn`, stories line 152)
  means the relaunch in W2.6 makes no check.
- Fix: before the relaunch, clear `updateCheckedOn` with plain IndexedDB or kv access in the page, as `eventCount` does.
  After the block, assert the check really ran and ended in `offline` or `failed`: the kv date is set again, or a state
  hook the test can read. Then assert that no notice is shown. The same applies to the launch check in W3.3.

**M2 W2.7 "allowed hosts over the whole run" misses every request made at startup** (`app.ts:98`)
- The `request` listener is attached only after `attach()` finds the page, and only while a spec is running. The app is
  started in W2.4 and again in W2.6 (plus the second launch in W2.8), and each boot's first load, fonts and service-worker requests come
  before the listener. The steps between specs are not logged either.
- Fix: start the app with `--log-net-log=<VL_OUT>\netlog.json` added to `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` (Chromium
  writes from the start of the process) and check the hosts in that file in W2.7. Or, at the least, call `page.reload()`
  once after attaching in W2.4 and W2.6 so that the boot path is logged.

**M3 The W2.5 fallback rule cannot be measured** (stories line 141)
- "2 failures in 5 trial runs on the rehearsal tag" needs 5 runs. A tag runs once, and D-26 forbids a dispatch run.
- Fix: in `windows-smoke`, run W2.5 with `--repeat-each 5` (about 3 more minutes), fully reset between runs. Record the
  pass count in the summary. The fallback rule is then read from that one job.

**M4 `docs/WINDOWS.md` claims that the tests do not back** (W6 acceptance)
- `WINDOWS.md:36`: "1100 by 680 to start … Tested: the window size at start". The test checks only ≥ 1024 × 640
  (`smoke.spec.ts:29-30`). Either assert 1100 × 680 (inner size, with a 2 px tolerance) or change the line.
- `WINDOWS.md:37`: "brings the open window to the front". Only the process count is tested. Mark the focus as
  not tested.
- `WINDOWS.md:50`: "Nothing is sent anywhere" contradicts line 67 (the app asks GitHub once a day). Change it to "No study
  data is sent anywhere".
- `WINDOWS.md:55`: "the request log of the whole smoke run". Not true until M2 is fixed.
- `WINDOWS.md:67-68`: "once a day", "sends no study data", "never during a session" carry no Tested or Not-tested mark.
  They are tested by W3 unit tests that do not exist yet (B2). Name them once they exist.
- `WINDOWS.md:71`: "on x.y.0 tags". It also runs on `-rc` tags, and after B5 on the first tag of a minor.
- `WINDOWS.md:77`: "Offline … Tested". Not true until M1 is fixed.

### Can ship with an owner

**M5 The stress test's timing is wall-clock inside the parallel suite** (`tests/calibration/stress.test.ts:15`). New: DEF-46.
- In a plain `npm test` replay took 1,027 ms against the non-strict limit of 1,500 ms. With 3 suites side by side, 2 of 3
  failed at 1,898 ms. The `web` job runs `npm test` on every tag on a 4-core runner. One slow neighbour test can stop a
  release. Track E saw the same thing in the gate row (603 ms under load against 500).
- Fix (owner BE): keep the timing assertion out of the default `npm test` unless `STRESS_STRICT=1`, or put the file in its
  own Vitest project that runs on its own. The gate row is already timed after the pool, measured alone (181 ms in my run),
  and stays the blocking measure.

**M6 An unhandled error in 1 of 7 plain `npm test` runs.** New: DEF-47.
- The first of 7 runs at `6fc217b` ended with "Errors 1 error". All tests passed, but Vitest exits non-zero on an
  unhandled error, so on CI the job fails. I did not capture the trace: the run was piped to `tail`. The other 6 plain
  runs were clean.
- Fix (owner Tester, then BE or FE): run `npx vitest run --reporter=verbose` 10 times with the full log kept, find the file,
  and fix the leak (most likely an unawaited timer or promise in a UI or harness test). Until then a red `web` job on a
  tag gets one re-run of that job before anyone debugs it.

**M7 The release gate never simulates the re-ask the app ships.** New: DEF-45, S1 for v0.9.
- `select.ts:94` has `errStep` set to false in the release gate runs (D-58 hold 1). With it on, base 1,000,000 shows 3 of
  1,511 unreachable dates as on track. The limit is 0, and this is the row that exists so that nobody is told "you are
  ready" when they are not. All 3 reads come from one fastForgetter learner.
- The app already ships this re-ask in v0.5.1, so v0.6.0 makes nothing worse. It is still the first time
  a safety row has been seen failing under a behaviour the app really invites.
- Owner BE, SME informed. Target before the v0.9 RC: either the release gate runs with `errStep` on and every blocking row
  passes on a new held-out base, or the re-ask stops moving the on-track inputs (for example, re-asked answers update
  the subtopic in mode `'w'` only, as D-57 does for siblings), proven by the same run. TEST-PLAN section 5 must say
  plainly that the gate learners do not take the re-ask until then.
- The calibration slope near 1.0 in the D-57 off arm comes from the re-asked answers. Without them the engine's slope is
  1.22 to 1.26 on every base (1.257 in my run). The v0.9 entry measures the slope row without review modes and sets its
  limit then (report only now).

**M8 `update-proof` depends on the whole earlier run being green and on a 90-day artifact** (`release.yml:519-521`,
`release.yml:424`). New: DEF-48.
- `gh run list --status success` needs every job of the v0.6.0 run to succeed. If `pages` fails after `publish` (it did
  for v0.5.0, DEF-34), or one job is re-run, the hashes still exist but the proof cannot find them and fails. The artifact
  also expires after 90 days.
- Fix (owner BE): look up the run that has the `release-hashes` artifact (`gh api …/actions/artifacts?name=release-hashes`
  filtered on `head_branch`), not the run with `--status success`. Also upload `SHA256SUMS` as a Release asset before the
  undraft, so the hash survives with the release. The artifact can stay as the second copy. If the PO keeps the 90 days,
  record "v0.6.1 within 90 days of v0.6.0" as a decision.

**M9 The proof's identical-Progress check can fail on a correct update** (`update.spec.ts:58`). New: DEF-49.
- In the rehearsal, A and B are the same code, so the Progress text must match. In the proof, 0.6.0 and 0.6.1 are
  different builds. The stories allow 0.6.1 to carry fixes found on 0.6.0, and a fix to any Progress string, or a new
  `ENGINE_VERSION` (D-21 plan rebuild), changes the text with no data lost. The proof would fail, and the milestone would
  wait for 0.6.2.
- Fix (owner BE): add a check that does not depend on the app's code. Compare a SHA-256 over the `events` rows
  (qid, ok, ts, mode), read with plain IndexedDB, before and after. Keep the Progress check exact in the rehearsal. In the
  proof, require it only when `ENGINE_VERSION` and the `progress.*` strings did not change between the two tags, and say
  in the summary which check decided.

**M10 PO docs that must land before the tag.**
- TEST-PLAN rows for every `release.yml` step named W2.x, W3.3 and W4a / W4b. I give the row text in the PO docs PR.
- The README line, the RELEASE-NOTES line (per user, unsigned, how updates work) and the PRD US-15 edit (D-53).
- The Tester and SME confirmations in D-55 to D-58, and the still-open wave 4 confirmations (D-49, D-51, D-52; carried
  from `wave-4.md`).
- Without the TEST-PLAN rows I cannot map the tag run's log to acceptances for the GO.

## Recommendation for the PO (R1)

Tag `v0.6.0-rc.1` first, once B1 to B5 and M1 to M4 are fixed. The plan step already treats it as a Windows tag
(core ≥ 0.6.0). The rehearsal runs, `publish` marks it a pre-release (never `latest`, so no user gets it as an update), and
Pages skips it. It costs about 85 runner minutes and spends no public version number. Every "only provable on a tag" item
in W's list runs once before 0.6.0 exists: draft download, `mt.exe`, the NSIS string search, CDP to WebView2, the dialogs,
NSIS with an `-rc` version, and the relaunch keeping CDP. This is within D-26 (Windows only on tags ≥ v0.6.0). The PO
records it with the release sequence in D-54.

## Coverage I checked and found sound

- `check-latest-json.mjs`: key id, the `Ed` and `ED` forms, the trusted-comment signature, version, URL with the
  space-to-dot asset name, and signature equality. The flipped-byte control in `update-proof` uses the `verify` mode and
  fails as it should. No key material is printed.
- The secrets are read only in `windows` (`release.yml:181-182`) and `update-rehearsal` (`release.yml:295-296`).
  `pages` waits for `publish` whenever Windows runs (`release.yml:450`). A failed smoke keeps the draft.
- DEF-37: the web job builds with `VL_RELEASE=1` and the tag version, checks `dist/`, then smokes with `PW_NO_BUILD=1`.
  It can be closed when the first tag run's log shows it.
- The rehearsal's negative control serves A's signature for B's file. That is the right forgery: the file is real and the
  signature is valid for another file.
- Track E: the controls fail the way they should (running accuracy AUC 0.53, under 0.65; a random planner loses; the sham
  arm shows no gain), and the same-day invariant holds over 5 seeds.

## Minors (no ID, fix when the file is touched)

- `app.ts:150-167` `eventCount`: if the database does not exist yet, `indexedDB.open` creates an empty one, and the
  `transaction('events')` throw inside `onsuccess` leaves the promise unresolved until the test times out. Reject when
  `objectStoreNames` lacks `events`.
- `update.spec.ts` seed and positive phases compare Progress, which shows dates relative to today. A job that crosses
  UTC midnight fails falsely. Note it in the summary, or move the clock check into the assertion message.
- `Assert-Installer.ps1:28-33`: the raw byte fallback will not find a string inside the LZMA-packed NSIS script. If 7-Zip
  cannot open `[NSIS].nsi`, the step fails, which is the safe side. Write the 7-Zip version to the log.
- The `gates.test.ts` small report (2 learners per persona) printed "Daily targets met 74% to 82% | FAIL" under load. It
  is report-only at that size, but a FAIL word in a passing log misleads. Label the small run "smoke, not the gate".
