# PO sign-off: wave 3 (v0.2.0, v0.3.0, v0.4.0)  (22/12/2026, commit 154ddbd)

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-48), `docs/test-reports/wave-3.md` (tests run on `f36efdc`; `154ddbd` adds only the report), `docs/test-reports/wave-2-po.md`.

## Verdict

| Version | Tester | SME veto | PO sign-off | Tag |
|---|---|---|---|---|
| v0.2.0 Learning engine | NO-GO | None standing (S-03 lifted, D-02 amended) | **No** | None |
| v0.3.0 Redesign and first run | NO-GO | None raised; no review of the fixed screens is recorded | **No** | None |
| v0.4.0 Two languages | NO-GO | Italian audits done, zero Class A open. English rules carry 4 Class A (D-13) | **No** | None |

- **No version is signed off. No tag was made. No version file was changed.** I agree with the Tester on all three.
- The Tester's veto stands: 2 open S1 (DEF-07, DEF-26).
- Sign-off is by version, in order. v0.2.0 is NO-GO, so v0.3.0 and v0.4.0 cannot be tagged, whatever their own state.
- `package.json` and `src-tauri/Cargo.toml` stay at `0.0.0` (`tauri.conf.json` reads its version from `package.json`). The version is set only in a release commit, and there is none.
- The work is accepted as progress on `main`: 8 defects closed, 1 lowered, all suites green, 5 review blockers fixed (D-47, D-48).

## Checked by me
- Repo: `main` = `origin/main` = `154ddbd`. No local tags, no tags on `origin`.
- `gh run list`: the last five runs of `Main` are all `success`; the newest is on `f36efdc` (1 min 20 s). No release run exists, as no tag exists.
- Nothing was committed or pushed by this task. This file is the only file written.

## Why not, by version

**v0.2.0**
- Unreachable date: precision 0.610 against 0.7; 968 of 987 reachable dates are flagged (DEF-07). The numbers equal wave 2, because nothing under `src/model` changed in wave 3.
- The limit stays at 0.7. No DECISIONS entry changes it, and I do not propose one: a planner that calls 98% of reachable dates out of reach is not usable.
- Met since wave 2: the learner's notes are out, with a guarding test (DEF-18, D-46); D-02 is amended (DEF-05 lowered to Minor, the 61-mock count stays owed).

**v0.3.0**
- Blocked by v0.2.0.
- The fixed screens (`test-results/w3-r3`, 848 screens on `f36efdc`) have no recorded review by UX, PO and SME. I did not review them in this task, so I do not record "no blocker" here.
- Met: first-run path, personal content cut, three inline hints.

**v0.4.0**
- Blocked by v0.2.0 and v0.3.0.
- `content/lang/en/notes.json` states 4 wrong rules (13, 22, 59, 62) that the SME fixed in Italian; no audit covers `notes.en` or `traps.en` (DEF-26). This is Class A under D-13.
- `docs/it/DECISIONS.md` lacks D-47 and D-48 (DEF-15). This is my item and it is not done; this task does not cover that file.
- Met: Italian audits with zero Class A open, polarity check, lint rule as an error, English rules exist, all strings extracted.

## PO decisions in this report
- No sign-off on any of the three versions.
- The unreachable-date limit stays at 0.7 (as in wave 2).
- The audit figure `{"checked":0,...}` passed to the Tester is not accepted. The repo figure in `docs/audits/why-it-2026-12-22.md` (6,993 checked, 18 A, 32 B, all 50 fixes applied) is the one of record.
- DEF-27, DEF-28 and DEF-29 do not block v0.2.0 to v0.4.0. They block v0.5.0, the first tag that deploys.
- Figures licence: no notice is added. The owner has not decided. DEF-29 (`content/SOURCES.md` names MIT for the figures) waits for the owner.

## Conditions for sign-off
As in the Tester's "Conditions for GO".

| Version | Needed |
|---|---|
| v0.2.0 | DEF-07: precision ≥ 0.7, recall ≥ 0.95, no miss on clear cases, held-out seeds; then version 0.2.0 in its own release commit |
| v0.3.0 | v0.2.0 tagged; UX, PO and SME review `w3-r3` or a newer capture and record no blocker; version 0.3.0 |
| v0.4.0 | v0.3.0 tagged; `notes.en` carries the Italian fixes; SME audit of `notes.en` and `traps.en` with zero Class A (DEF-26); `docs/it/DECISIONS.md` holds D-47 and D-48 (DEF-15); version 0.4.0 |

## Carried to v0.5
Wave 3 stays open, so the three versions carry over again. None of the items below may be open at v0.5.0.

| Item | Owner | Ref |
|---|---|---|
| Unreachable-date precision to at least 0.7 | BE | DEF-07 |
| Carry the 9 Italian fixes into `notes.en`; audit `notes.en` and `traps.en`; test that fixed rules match in both languages | SME, BE | DEF-26 |
| Recorded review of the fixed screens | UX, PO, SME | |
| `docs/it/DECISIONS.md`: add D-47 and D-48 | PO | DEF-15 |
| `release.yml` sets `VL_RELEASE=1`; `content/list-check.json` from a dated check of the ministry list | BE, SME | DEF-27 |
| English Why of the 3,919 figure statements audited with the figure open; SME re-check of the 166 figures changed in D-47; row 6288 answer key; alt text of figure 53 | SME | DEF-28 |
| `content/SOURCES.md` and About agree on the figures' licence, once the owner decides | PO, owner | DEF-29 |
| Count on the 61 mocks, when the data exists | SME | DEF-05 |
| Versions set in each release commit (`package.json`, `Cargo.toml`) | PO | |
| First real run of the `gates` and smoke jobs on a tag | Tester | DEF-22 |
| Not tested yet: 1366x625, 390x844, 200% zoom, screen reader, PWA install, throttled journey 5, MIT list page | Tester | |

## Risks, not accepted
- All gate numbers come from simulated learners that share the engine's model shape.
- The Italian audit saw most figures as SVG source, not as rendered pictures.
- Exam counts per topic rest on two documents, not on counted sheets.
- No dated check of the ministry list page.
- No test with real learners.
