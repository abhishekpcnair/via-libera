**English** · [Italiano](it/FINAL-REPORT.md)

# Final report: Via Libera v1.0.0 (25/12/2026)

Owner: PO, with the Tester (release-blocker veto), the SME (content veto), UX, FE and BE. Plan: `docs/PLAN.md`;
every decision: `docs/DECISIONS.md` (D-01 to D-87).

## 1. Links

| What | Where |
|---|---|
| Web app (GitHub Pages) | https://abhishekpcnair.github.io/via-libera/ |
| Windows installer, always the latest | https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe |
| Release v1.0.0 | https://github.com/abhishekpcnair/via-libera/releases/tag/v1.0.0 |
| Release notes (EN and IT) | `docs/RELEASE-NOTES.md` |
| Source | https://github.com/abhishekpcnair/via-libera |
| Problems and takedown requests | https://github.com/abhishekpcnair/via-libera/issues |

## 2. The v1.0.0 release

Released 25/12/2026 the v0.6.x way (`docs/test-reports/wave-5-po.md`, release procedure). **Tester: GO. SME: no veto
(no content change). PO: v1.0 signed off.**

- PR #5 (README EN and IT, release notes EN and IT, the cross-minor update proof, D-87): PR checks run 51782016920
  green, merged as `bec8c8e`, `Main` green on it (run 51782340190). Local checks on the branch: see section 4.
- Release commit `158c859` "chore: release v1.0.0" changes only `package.json`, `package-lock.json` and
  `src-tauri/Cargo.toml`. `Main` green on it (run 51782670328), then the annotated tag `v1.0.0`. No tag was moved.
- Release run 51783112122, every job green: release plan, engine gates (full run), web build and `@smoke`, Windows
  installer (draft Release), `windows-smoke` on the installed app, update rehearsal (local endpoint, 1.0.0 to
  1.0.1), publish, Pages, and the **update proof from the published 0.9.1** (job 160104853724).
- Release published 25/12/2026 12:58 UTC as Latest: `Via.Libera_1.0.0_x64-setup.exe` (3,582,907 bytes, sha256
  `d209f6b68ed0ce1c50fc2b2645f2b35c05e75bf067d9c7a587641d99ac160511`), its `.sig`, `latest.json` (`1.0.0`),
  `ViaLibera-setup.exe` (same bytes) and `SHA256SUMS`.
- The stable link `releases/latest/download/ViaLibera-setup.exe` answers 200 with 3,582,907 bytes; the stable
  `latest.json` says `1.0.0`.
- Pages: the live URL answers 200 and its bundle carries `1.0.0`. Live `@smoke` with the tag's specs (worktree at
  `v1.0.0`): **8 of 8 passed**.
- **Update proof (D-87)**: the published 0.9.1 installer, its SHA-256 checked against the v0.9.1 `SHA256SUMS`, was
  installed per user (HKCU `DisplayVersion` 0.9.1) and seeded with 50 answers. The 1.0.0 `latest.json` verifies
  against the v0.9.1 pubkey and a flipped byte is refused. After a restart About offered "Version 1.0.0 is ready.";
  "Update" installed it and the app relaunched by itself: About 1.0.0, HKCU `DisplayVersion` and ProductVersion
  1.0.0, the same 50 answers and the same Progress text, still per user.
- **An installed 0.9.0**: 0.9.0 was never published, so no learner has it (D-86). Its updater, endpoint and pubkey
  are the same as 0.9.1's (no app change between the tags), and the 1.0.0 `latest.json` and installer signature
  verify against the pubkey in `v0.9.0:src-tauri/tauri.conf.json` (`check-latest-json.mjs manifest`, run locally).
  So a 0.9.0 install is offered 1.0.0 the same way.
- About and Help show the version from the build: the web bundle and the installed app both say 1.0.0.
- No repository setting, secret or variable was changed.

## 3. What shipped, by milestone

| Milestone | Tag | What shipped | Record |
|---|---|---|---|
| v0.0 Inception | none | PRD, UI-SPEC, TECH-DESIGN FE and BE, TEST-PLAN, EXAM-AND-CONTENT, one review round by all six roles, the DECISIONS log, the public repo with path-filtered CI | `docs/test-reports/v0.0-po.md` |
| v0.1 Port | none (folded into v0.2) | the model and first screens ported from the lab app, the on-device store and backup, the ported checks as the Vitest gate | `docs/test-reports/wave-1-qa.md` |
| v0.2 Learning engine | `v0.2.0` | ability and difficulty model, spaced review, expected errors, the goal planner, the simulator and the calibration gates (TEST-PLAN section 5) | `wave-2.md` to `wave-4-po.md`, `engine-audit.md` |
| v0.3 Redesign and first run | `v0.3.0` | new design and navigation; Welcome, Setup, the adaptive check, Result and Today; personal content removed | `wave-4-po.md` |
| v0.4 Two languages | `v0.4.0` | every string in EN and IT, Why, notes and trap words in both languages, the language switch; SME audits in `docs/audits/` | `wave-4-po.md` |
| v0.5 Web | `v0.5.0`, `v0.5.1` | installable PWA on Pages, offline after the first load, no third-party requests; About, Licences, Privacy and the SmartScreen help | `v0.5-po.md`, `v0.5-live.md`, `wave-4-po.md` |
| v0.6 Windows | `v0.6.0` to `v0.6.3` | Tauri installer per user with no admin prompt, the signed updater, Windows smoke on the installed app, the update 0.6.1 to 0.6.2 proven on the real endpoint; v0.6.3 the first-visit progress bar from a learner's report | `wave-5.md`, `wave-5-po.md`, `figures-phone.md` |
| v0.9 RC | `v0.9.1` (`v0.9.0` left a draft, D-86) | the work of waves 6 to 8 (Stats, Back, rules steps, mock keys, one goal state) and the RC fixes: a 3-persona usability round (cut from 6 by the owner), full e2e, calibration re-check, content re-audit, accessibility pass; DEF-07 closed | `v0.9-rc-triage.md`, `v0.9-rc.md`, `docs/reviews/w9-*.md` |
| v1.0 Final | `v1.0.0` | the v0.9.1 app as the stable release; README EN and IT with both links, SmartScreen, privacy and sources; the update proof across minors (D-87) | this report |

## 4. Test and calibration evidence

- **Unit and engine**: `npm test` on the release tree: 59 files, 958 passed, 8 skipped. `tsc -b`, `eslint .` clean,
  `check-i18n --strict` 822 keys, 0 errors, 0 warnings.
- **End to end**: the full Playwright run on the `VL_RELEASE=1` build (own `vite preview`): 66 passed, 2 skipped (the
  deployed-site phone cases). The release run's `web` job runs the tag's specs (all but `@full`) on the release build.
- **Calibration gates** (TEST-PLAN section 5, D-49): the full gate run on held-out seeds runs in every release run and
  stops the release on a failed row. For v0.9 every non-timing row passed on all 12 bases, identical to the frozen
  engine run (`v0.9-rc.md` section 4). Calibration error (ECE) 0.014 to 0.016 against a limit of 0.05; the engine
  beats the ported planner on every base (true expected errors about 4.9 against 5.3 on base 1000). DEF-07
  (unreachable dates shown on track) is 0 on every base, closed in D-85. No limit was ever lowered to pass.
- **Timing row**: `tests/calibration/stress.test.ts` and the gates' timing row fail only under machine load; alone
  they pass (replay about 210 ms against 500).
- **Content**: SME audits of the Why, notes and trap-word files in both languages, with zero answer-contradicting
  errors open (D-13, `docs/audits/`), and the v0.9 content re-audit (D-84).
- **Windows**: per-user install with no admin prompt, smoke on the installed app and an update rehearsal in every
  Windows release run; the real update proven 0.6.1 to 0.6.2 (v0.6) and the real update 0.9.1 to 1.0.0 on the published endpoint (v1.0.0, D-87).
- **Accessibility**: the v0.9 RC pass (keyboard V, F and N, visible focus, touch targets, large text on a phone),
  fixes in D-82 and D-83.

## 5. Known risks

| Risk | Mitigation now |
|---|---|
| **Unsigned installer**: Edge and SmartScreen warn, and some learners will stop there. The Italian SmartScreen title was never seen on an Italian Windows, and no person has yet installed the app on a real PC (only CI runners). | Help, README and release notes give the steps ("More info", then "Run anyway"). Code signing is post-v1, it needs the owner's identity and payment. |
| **Figures**: the figures are original drawings made with AI help, not the ministry's. No licence or copyright is claimed on them, and their legal status was not checked by a lawyer. | Attribution in About and README, a takedown line (GitHub issues). |
| **AI-assisted help text**: meanings, Why, notes and word help were written with AI help and checked on samples; they can be wrong. | SME audits, the "Tell us on GitHub" report on each explanation, and the ministry text named as the only authority. |
| **Browser storage cleared by the user**: in the web app, clearing site data deletes all progress. | `persist()`, the backup reminder on Today, the warning in Settings, Help and README, and the Windows app as a separate store. |
| **The question list**: the app uses the 2021 ministry list; a 2024 list exists and was not in use at the last check. | About says so and tells the learner to ask the driving school. |
| **Estimates checked on simulated learners only**: no real-learner beta ran; the usability round used 3 simulated personas. | About says every number is an estimate; early weeks show a soft card (D-81). |
| **Open defects**: DEF-50 (no `cargo check` in PR CI), DEF-54 (live `@smoke` right after a deploy can fail its first load; the procedure waits for the bundle), DEF-56 (the Pages job's artifact lookup can need a rerun). None affects learners. | Recorded in `wave-5-po.md`; worked around in the release procedure. |
| **Known effects from the RC**: early learners who are behind rarely get "Ask to move" (D-81, D-85); the confuser slope is under 0.8 on 6 of 12 bases (report only). | Accepted by UX and the PO; on the post-v1 list. |
| **No legal opinion** on the use of the ministry's question text. | Attribution, "not affiliated with the Ministry", takedown contact. |

## 6. Post-v1 backlog

1. **Code signing** of the Windows installer (needs the owner's identity and a certificate).
2. **Android app via Tauri**, pending the feedback from the Reddit post; phones use the web app until then.
3. **The 2024 question list** as a second bank keyed by `qid`, switched on by an update once exams use it.
4. **A simple-Italian glossary** of the common technical terms (triage P1 M4).
5. **More interface languages**.
6. **A manual install on a real PC** by a person, and the Italian SmartScreen title.
7. **The v1 usability round** with the RC watch list (an interrupted first block shown as done, a topic end card that
   looked stuck, early learners and "Ask to move").
8. **CI**: DEF-50, DEF-54, DEF-56; a faster first-visit precache (a few parallel requests, one retry, D-65 "Later").
9. **Copy**: a better label for the mock "continues" cue (needs a new key); natural Italian names for all 656 rules.
10. **Model tasks**, each with its own held-out base: the confuser slope, the thin "not reachable" recall margin and
    the fast-forgetter forecast, goal-state hysteresis, check "I don't know" items and the due spread, the replay
    open items (weight of imported misses, re-ask errors, plan minutes on non-mock days).
11. **Smaller UX items** deferred in the v0.9 triage section 4 (Today's topic order note, a "kept" marker in Setup,
    the key hint under the first check item, Result's check line after a restart).
12. **Housekeeping**: the owner may delete the unpublished v0.9.0 draft Release by hand (the tag stays); old
    worktrees under `~/vl-wt/`.
