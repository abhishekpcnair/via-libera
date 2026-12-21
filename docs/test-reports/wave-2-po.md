# PO sign-off: wave 2 (v0.2.0, v0.3.0, v0.4.0)  (21/12/2026, commit 581ce7e)

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-45), `docs/test-reports/wave-2.md` (tests run on `ef1e24d`; `581ce7e` adds only the report and one dev dependency).

## Verdict

| Version | Tester | SME veto | PO sign-off | Tag |
|---|---|---|---|---|
| v0.2.0 Learning engine | NO-GO | Lifted on the quota table; the mock count is still owed | **No** | None |
| v0.3.0 Redesign and first run | NO-GO | None raised, but no review of the fixed screens yet | **No** | None |
| v0.4.0 Two languages | NO-GO | No audit of the Italian help exists, so no SME statement | **No** | None |

- **No version is signed off. No tag was made.** I agree with the Tester on all three.
- The Tester's veto stands: 2 open S1 (DEF-18, DEF-07).
- The work itself is accepted as progress on `main`: 10 defects closed, all suites green, the engine beats the ported planner, calibration is inside the limit, and the round-3 review blockers are fixed.
- Sign-off is by version, in order. v0.3.0 and v0.4.0 cannot be tagged before v0.2.0.

## Why not, by version

**v0.2.0**
- Unreachable date: precision 0.610 against the limit 0.7; 98% of reachable dates are flagged (DEF-07). A planner that calls almost every date unreachable is not usable, so I will not lower the limit to pass.
- One learner's own study notes are in the public repo and in the build (`content/lang/en/notes.json`), against D-18 (DEF-18). This blocks every tag.
- D-02 still asks for the 61-mock count (DEF-05). I accept the audit's proposal to amend D-02; the amendment is not written yet, and this task does not cover DECISIONS.
- `package.json` is still at `0.0.0`; `release.yml` would stop on any tag.

**v0.3.0**
- Blocked by v0.2.0 and DEF-18.
- "Personal content cut" is not met while DEF-18 is open.
- UX, PO and SME have not reviewed the fixed screens.

**v0.4.0**
- Blocked by v0.2.0, v0.3.0 and DEF-18.
- No SME audit file for `why.it`, `notes.it`, `traps.it`; no polarity check; figure statements not checked with the figure open (DEF-19, D-13). The figures "102 / 6,513" that were passed around have no source and are not accepted.
- No lint rule for hard-coded strings (DEF-20).
- English has no rules for a topic (DEF-21, US-22).

## PO decisions in this report
- The limit for unreachable-date precision stays at 0.7. Any change goes through DECISIONS with the Tester and the SME, as the Tester asks.
- US-22 for English stays in v0.4.0. `notes.en` is rebuilt from `notes.it`; this also closes the content side of DEF-18.
- DEF-18: the file leaves the tree and the build now. Whether the git history of the public repo is rewritten is the repo owner's call, not the team's.
- DEF-23 and DEF-24 do not block a tag.

## Conditions for sign-off
As in the Tester's "Conditions for GO". In short:

| Version | Needed |
|---|---|
| v0.2.0 | DEF-18 fixed with a guarding test; DEF-07 precision ≥ 0.7 with recall ≥ 0.95 on held-out seeds; D-02 amended; version set to 0.2.0 |
| v0.3.0 | v0.2.0 tagged; review of the fixed screens with no blocker; version 0.3.0 |
| v0.4.0 | v0.3.0 tagged; SME audit files with zero Class A; polarity check; lint rule on as an error; English rules; `docs/it/DECISIONS.md` up to date; version 0.4.0 |

## Carried to v0.5
Wave 2 stays open, so the three versions themselves carry over. v0.5.0 is the first tag that deploys; none of the items below may still be open then.

| Item | Owner | Ref |
|---|---|---|
| Remove the learner's notes from `content/` and `build-content`; test that fails if they return; owner decides on git history | BE, SME, owner | DEF-18 |
| Unreachable-date precision to at least 0.7 | BE | DEF-07 |
| Amend D-02 from the quota audit; mock count when the data exists | PO, SME | DEF-05 |
| SME audit of `why.it`, `notes.it`, `traps.it`; polarity check; figures seen open | SME, BE | DEF-19 |
| Lint rule for hard-coded strings, as an error | FE | DEF-20 |
| `notes.en` rebuilt; English rules for a topic | SME | DEF-21 |
| Full gate run and gate table in `release.yml`; reliability plot | BE | DEF-22 |
| Full journeys: mock time-out, reopen around the deadline, network log, prefilled issue, offline journey 5; smoke set of journeys 1, 3 and 5 | Tester, FE | DEF-25 |
| `docs/it/DECISIONS.md`: add D-43 to D-45 | PO | DEF-15 |
| Review of the fixed screens by UX, PO and SME | UX, PO, SME | |
| Versions in `package.json` and `src-tauri/Cargo.toml` set in each tagged commit | BE | |
| Watch the "Dark" click; reserve height for mistake thumbnails | FE | DEF-23, DEF-24 |
| Not tested yet: 1366x625, 390x844, 200% zoom, screen reader, offline and install, MIT list page | Tester | |

## Risks, not accepted
- All gate numbers come from simulated learners that share the engine's model shape.
- The Italian explanations have no recorded audit.
- Exam counts per topic rest on two documents, not on counted sheets.
- No test with real learners.
