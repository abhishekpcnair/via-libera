# PO sign-off: wave 3 (v0.2.0, v0.3.0, v0.4.0)  (22/12/2026, commit 484df03)

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-48), `docs/test-reports/wave-3.md` (rerun on `3db4abf`; `484df03` adds only that report), `docs/test-reports/wave-2-po.md`.

This replaces the PO report written on `154ddbd`.

## Verdict

| Version | Tester | SME veto | PO sign-off | Tag |
|---|---|---|---|---|
| v0.2.0 Learning engine | NO-GO | None standing (S-03 lifted, D-02 amended) | **No** | None |
| v0.3.0 Redesign and first run | NO-GO | None raised; no review of the fixed screens is recorded | **No** | None |
| v0.4.0 Two languages | NO-GO | None standing on the shipped packs (Italian audits done, zero Class A open; DEF-26 closed) | **No** | None |

- **No version is signed off. No tag was made. No version file was changed. Nothing was committed or pushed.**
- My task allows a sign-off only where the Tester says GO. The Tester says NO-GO on all three, and I agree.
- The Tester's veto stands: 1 open S1 (DEF-07). It was 2; DEF-26 is closed.
- Sign-off is by version, in order. v0.2.0 is NO-GO, so v0.3.0 and v0.4.0 cannot be tagged, whatever their own state.
- `package.json` and `src-tauri/Cargo.toml` stay at `0.0.0` (`tauri.conf.json` reads its version from `package.json`). The version is set only in a release commit, and there is none.
- The work is accepted as progress on `main`: 10 defects closed in wave 3, all suites green, 5 review blockers fixed (D-47, D-48).

## Checked by me
- Repo: `main` = `origin/main` = `484df03`. Working tree clean before this file. No local tags, no tags on `origin` (after `git fetch --tags`).
- `gh run list`: the last six runs of `Main` are all `success`. The newest is on `3db4abf` (1 min 26 s). No run is listed for `484df03`, which changes one report file only. No release run exists, as no tag exists.
- DECISIONS ends at D-48. No entry changes the unreachable-date limit or what that gate measures.
- `docs/reviews/` and DECISIONS hold no review of the `w3-r3` capture.
- This file is the only file written.

## Why not, by version

**v0.2.0**
- Unreachable date: precision 0.610 against 0.7; 968 of 987 reachable dates are flagged (DEF-07). The numbers equal wave 2 and the first wave 3 run, because nothing under `src/model` changed.
- BE shows that tuning cannot reach the limit (`docs/reviews/be.md`, "Wave 3 follow-up": 0.611 at best with the clear-case rule kept; a refit reaches 0.64 to 0.69 and misses 11 to 26 clear cases).
- The limit stays at 0.7. I do not lower it. A planner that calls 98% of reachable dates out of reach is not usable.
- Everything else for v0.2.0 is met: engine beats the port, calibration, quota (D-02 amended), golden parity, notes out (D-46).

**v0.3.0**
- Blocked by v0.2.0.
- The fixed screens (`test-results/w3-r3`, 848 screens) have no recorded review by UX, PO and SME. I did not review them in this task, so I do not record "no blocker" here.
- Met: first-run path, personal content cut, three inline hints.

**v0.4.0**
- Blocked by v0.2.0 and v0.3.0. Nothing of its own blocks it now.
- Closed since the last PO report: `notes.en` carries the 9 Italian rule fixes and the trap-word fixes, with guarding tests (DEF-26); `docs/it/DECISIONS.md` holds D-47 and D-48 (DEF-15).
- The SME audit of `notes.en` and `traps.en` is no longer a v0.4.0 condition for the Tester (moved into DEF-28, due before v0.5.0). I accept that: no DECISIONS entry asks for it at v0.4.0, and no gate limit changes. The SME may overrule it.

## PO decisions in this report
- No sign-off on any of the three versions.
- The unreachable-date limit stays at 0.7 (as in wave 2).
- DEF-07 needs a decision before more BE work. Of BE's two ways on, I ask the Tester and the SME to rule on option 2 (precision measured outside 0.8 to 1.25 of the true ready day, a third "tight" status inside), under the Tester's three conditions: the learner in the band sees "tight", never "out of reach" or "on track"; "unreachable shown reachable" stays at 0 over all dates; false alarms inside the band are still reported. It changes what the gate measures, so it needs a DECISIONS entry that both accept. Until then it is a proposal and the gate fails. Option 1 (a better forecast under the gate as it is) stays open to BE.
- The audit figure `{"checked":0,...}` passed to the Tester is not accepted. The repo figure in `docs/audits/why-it-2026-12-22.md` (6,993 checked, 18 A, 32 B, all 50 fixes applied) is the one of record.
- DEF-27, DEF-28 and DEF-29 do not block v0.2.0 to v0.4.0. They block v0.5.0, the first tag that deploys.
- Figures licence: no notice is added. The owner has not decided. DEF-29 (`content/SOURCES.md` names MIT for the figures) waits for the owner.

## Conditions for sign-off
As in the Tester's "Conditions for GO".

| Version | Needed |
|---|---|
| v0.2.0 | DEF-07: precision ≥ 0.7, recall ≥ 0.95, no miss on clear cases, held-out seeds, or a DECISIONS entry accepted by the Tester and the SME that changes what the gate measures, and a pass under it; then version 0.2.0 in its own release commit |
| v0.3.0 | v0.2.0 tagged; UX, PO and SME review `w3-r3` or a newer capture and record no blocker (the English rule cards 13, 22, 39, 54 and 59 at 1024x640 included); version 0.3.0 |
| v0.4.0 | v0.3.0 tagged; version 0.4.0 |

## Carried to v0.5
Wave 3 stays open, so the three versions carry over again. None of the items below may be open at v0.5.0.

| Item | Owner | Ref |
|---|---|---|
| Unreachable-date gate: decision on BE's options, then the work, then a pass | Tester, SME, BE | DEF-07 |
| Recorded review of the fixed screens | UX, PO, SME | |
| `release.yml` sets `VL_RELEASE=1`; `content/list-check.json` from a dated check of the ministry list | BE, SME | DEF-27 |
| English Why of the 3,919 figure statements audited with the figure open; SME re-check of the 166 figures changed in D-47; SME audit of `notes.en` and `traps.en`; row 6288 answer key; alt text of figure 53 | SME | DEF-28 |
| `content/SOURCES.md` and About agree on the figures' licence, once the owner decides | PO, owner | DEF-29 |
| Count on the 61 mocks, when the data exists | SME | DEF-05 |
| Versions set in each release commit (`package.json`, `Cargo.toml`) | PO | |
| First real run of the `gates` and smoke jobs on a tag | Tester | DEF-22 |
| Not tested yet: 1366x625, 390x844, 200% zoom, screen reader, PWA install, timings, MIT list page | Tester | |

## Risks, not accepted
- All gate numbers come from simulated learners that share the engine's model shape.
- The Italian audit saw most figures as SVG source, not as rendered pictures.
- The English rules are checked only against the Italian ones.
- Exam counts per topic rest on two documents, not on counted sheets.
- No dated check of the ministry list page.
- No test with real learners.
