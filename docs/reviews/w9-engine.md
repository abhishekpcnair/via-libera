# P-ENGINE review: DEF-07 early-read margin and the replay engine fixes (`w9/engine`)

Owner BE. Acceptance: Tester and SME (gates, D-81), UX (goal copy effect). Decision number reserved by D-80: **D-81**.
Branch `w9/engine` from `origin/main` 0aa7cda. Code frozen at `5fe2475` for every gate run below. Items: B-01, B-03
(engine part), M-05 (facade part), M-08 (`ruleName` part), M-11 (restore part), M-13, M-14, M-18 to M-21, m-01 to m-05.

The integrator copies the D-81 entry into `docs/DECISIONS.md` and `docs/it/DECISIONS.md`, and the release-note lines
into `docs/RELEASE-NOTES.md`. This file is the package's only doc (D-80: shared docs are written by the integrator).

## 1. What changed

| Item | Change | Where |
|---|---|---|
| B-01 DEF-07 | `EARLY = { days: 20, m: 1.5 }`. `Curve.early` is true below 20 study days; `HoursRange.early` is true for a fitted curve (5 to 19 study days). `margin(L, early) = farMargin(L) × (early ? 1.5 : 1)` is used in `planGoal` `fits()` and in `minutesToAdd` only. The hours themselves (Result's "About {lo} to {hi} hours") do not change. | `goals.ts`, `api.ts` (goal hold keeps `early`; a hold from before reads the live flag) |
| B-03 engine | A first guess (fewer than 5 study days) that is not on track has no `moveTo` and no `addMinutes`, so the facade's `needMinutes` and `moveTo` are null. `moveTo` is never later than `addMonths(today, THEORY_WINDOW_MONTHS = 6)`; past it no date is given. `GoalStatus.moveTo` is optional. | `goals.ts`, `api.ts` |
| M-05 facade | `MockDebriefItem.meaning`: the English meaning (EN users), as practice gives it; null in Italian. | `api.ts` |
| M-08 engine | `ruleName()` reads `content/lang/{lang}/rules.json` (`{ "chapter:sub": "name" \| null }`) when the manifest lists it: a string replaces the bank name, null falls back to the topic, a missing key or file keeps the bank name. | `api.ts` (`loadPack`) |
| M-11 restore | A successful restore calls `markBackupSaved()`: Today's "Save a copy" reminder counts from the restore day. | `api.ts` |
| M-18 V1 | Legacy `sd` answers become engine mode `i`: level evidence at weight 0.3 (`importWeight`), extra idle-day drift after imported evidence (`importDrift` 4), no learning step, no FSRS card, not a study day, not in n, pace or mocks; item δ moves at the same weight. | `types.ts`, `ability.ts`, `legacy.ts` |
| M-19 V2 | Learner-fitted recall weight (`opts.recallFit`, groups `'open'`): a grid 0 to 1 by log-loss on the learner's own repeat answers, in two groups (open mistakes, the rest); it moves from 1 only after 30 repeats and a 2-nat gain. Passed to `joinRecall` in `expected.ts` and `select.ts`. | `ability.ts`, `expected.ts`, `select.ts` |
| M-20 V5 | Legacy tests without app mock answers are `imported: true, fresh: false`; `appBookingMocks` and `countedMocks` (M4) skip them, the chart keeps them. `upgradeLegacyRows()` (the legacy reader's read-time upgrade): stored `sd` answers read as `i`, and a stored test with no `imported` flag and no app mock answers reads as imported. Nothing is written back. | `legacy.ts`, `booking.ts`, `api.ts` |
| M-21 V6 | A restore with 60 or more answers and `checkState: 'none'` sets `'done'`. Imported answers count toward the 60 a first mock needs. | `api.ts`, `select.ts` |
| m-01 V7 | A legacy app mock is dated by the Europe/Rome day of its first answer. | `legacy.ts` |
| m-02 | `formatReport(r, { reduced })`: a reduced run (fewer than 50 learners per gate persona, and not `--strict`) prints "reported (reduced run)", never pass or FAIL. | `sim.ts`, `simulate.mjs` |
| m-03 | Report-only row: unreachable dates with true E over 1.8 and at most 1.9, by state, next to the on-track misses. | `sim.ts` |
| m-04 | `goals.test.ts`: `early` in the Curve, 19 and 20 study days, first guess, the margin helper, B-03 cases, `addMonths`. | tests |
| m-05 | Stress row alone with `STRESS_STRICT=1`, quiet machine: section 4. | record |
| Version | `ENGINE_VERSION` v0.9.0 → v0.9.1 (the plan is rebuilt on the day of the update). No stored-format change. | `index.ts` |

V3 and V4 stay off: `EXPECTED_TUNE.passAvg` is false, and `plo`, `phi` and `passMid` are simulator diagnostics only
(the shipped pass and the Result range are unchanged). The prototype was made against `w6/engine` 45e01ca and was
ported onto main by a three-way apply plus hand merges in `ability.ts` (Stats' `onPredict` hook kept, called before the
recall fit), `expected.ts` (Stats' per-chapter and pass ranges kept; one Poisson-binomial per draw serves both) and
`api.ts` restore (the goal-hold reset kept).

One file outside the package list was touched: `tests/model/engine/audit.test.ts` (no package owns it). Its goal
check now reads `margin(left, g.hours.early)` instead of `farMargin(left)`, and its options check allows a missing
`moveTo`. Both follow the engine change; nothing else in it changed.

## 2. D-81 draft

### D-81 P-ENGINE: the DEF-07 early-read margin, no early goal options, the theory-exam window, and the replay engine fixes (amends D-49, D-50, D-68, D-71; closes B-01, B-03 engine part)
- **Issue**: B-01: held-out bases 3,000,000 (2 of 1543) and 11,000,000 (3 of 1519) showed unreachable dates on track,
  all read on day 14. B-03: in week 1 the goal card told a beginner to move the exam about 7 months and that "even 120
  minutes" would not do. The replay (V1, V2, V5 to V7) found imported paper answers ignored, an optimistic recall join,
  paper tests counted as booking mocks, a starved plan after a restore, and mocks dated by the device day. M-13: every
  held-out base was spent. M-14: where the margin applies.
- **Views**:
  - BE first proposed the margin on `hours.hi` (the private patch). UX and the SME objected: it widens every early
    hours range shown and makes the clash with Result worse (D-80).
  - UX: with the margin in `fits()`, the no-date window end ("ready between {lo} and {hi}") also moves later on an
    early read, because D-50 makes the window end the first date that passes the same test. UX accepts this: the
    alternative (window without the early margin) breaks D-50, since a date at the window's end could then show
    "tight". Result's hours range does not move.
  - SME: the theory exam must be passed within 6 months of the licence application, with at most two attempts. The
    app does not know the application date. The application is on or before today, so no date later than today + 6
    months can be inside the window. That makes today + 6 months the loosest safe cap. The SME asks that the card
    says nothing about the window itself (P-COPY wording).
  - Tester: the margin must be judged on a base named before its run, with frozen code, and 3,000,000 and 11,000,000
    must pass too. No limit moves.
  - BE: early reads that fail only because of the early margin get the reason `studyDays`, not `margin` ("the date
    is far away"), because the date need not be far. UX accepts; "only a few days" is mild at 15 study days, and
    P-COPY may soften the line.
- **Decision**:
  - **Early-read margin**: `EARLY = { days: 20, m: 1.5 }`, applied through `margin(L, early)` in `planGoal` `fits()`
    and in `minutesToAdd` only, for a fitted curve (5 to 19 study days). The first guess keeps its own wide range
    (`wHi` 2.0) and gets no early margin. The hours range, its `lo`, `mid` and `hi`, and the "not reachable" split
    (`mid` against k × days left) are unchanged. The no-date window end and `moveTo` use the same `fits()`, so D-50
    holds: a date on or after the window's end is on track.
  - **No options from a first guess**: below 5 study days a date that is not on track has no `moveTo` and no
    `addMinutes` (state and reason are kept). P-COPY shows the soft "Prima stima" card (D-82).
  - **Theory-exam window**: `THEORY_WINDOW_MONTHS = 6` from today (calendar months). A `moveTo` past it is not given.
    A date that is not on track can then have no option at all; the card shows its "no minutes" line only (P-COPY).
    This amends D-49's "one or two options, never zero".
  - **Reasons**: an early read on track without the early margin gets `studyDays`; a far date that fits plainly keeps
    `margin`. The no-date window reason follows the same rule.
  - **Replay fixes**: V1, V2, V5, V6 and V7 as ported in section 1, with synthetic regression tests. V3 and V4 off, V8
    not done (D-80).
  - **Held-out process (M-13)**: the judged strict set is tuning bases 1000 and 5000, spent held-out bases 3,000,000
    and 11,000,000, and the new held-out base 15,000,000 (named in D-80 before any run, never run before, run once
    with code frozen at `5fe2475`). Every other spent base (1,000,000; 2,000,000; 4,000,000; 6,000,000; 7,000,000;
    9,000,000; 13,000,000) is rerun for the record. `node tools/simulate.mjs --n 50 --seed-base <b> --sets
    gate,guess,stress,bar,goal,book,lapse,import --goal-n 30 --book-n 30 --workers 18 --strict`, one base at a time,
    never next to an e2e run of this package.
  - **Not changed**: `LIMITS`, the gate rows, `NOT_REACHABLE_K` (1.2), `FAR`, `PACE_Z` and the booking rule. No stored
    format changes; `ENGINE_VERSION` v0.9.1.
- **Results**: every row of the gate table passes on all 12 bases, with no limit change (section 3 of
  `docs/reviews/w9-engine.md`). Unreachable dates shown on track: 0 on every base, including 3,000,000 (0 of 1545),
  11,000,000 (0 of 1519) and the new held-out 15,000,000 (0 of 1504). On 15,000,000: precision of "not reachable"
  0.7306, its recall 0.7699, clear cases shown "not reachable" 0.8060, with finite hours 0.9564, tight share 0.3582,
  "Book the exam" true pass 0.973. The lowest margins over all bases: precision 0.7195 (1,000,000; limit 0.7), recall
  0.7473 (1000; 0.7), clear 0.7657 (2,000,000; 0.75), finite clear 0.9564 (15,000,000; 0.95), tight share 0.3912
  (6,000,000; 0.45). Near-bar band (true E over 1.8 to 1.9): 0 on track on every base. Stress row alone with
  `STRESS_STRICT=1`: replay 186 ms, the slowest view (limit 500). DEF-07 closes as an S1 when the Tester accepts.
- **Acceptance**: Tester (held-out process, results), SME (6-month cap, no options from a first guess, imported
  answers' weight is a model setting, not a content claim), UX (margin placement and the window end, the
  `studyDays` reason). Provisional until all three accept on the integrated branch.
- **Why**: the margin makes the on-track test more careful exactly where two or three weeks of answers cannot see a
  learner slow down, without changing the hours a learner is shown. A beginner gets no rebooking advice from a guess,
  and never a date the exam rules make impossible.

### Italian (for `docs/it/DECISIONS.md`)

### D-81 P-ENGINE: margine per le letture precoci di DEF-07, nessuna opzione dalla prima stima, finestra dell'esame di teoria e correzioni del replay al motore (modifica D-49, D-50, D-68, D-71; chiude B-01 e la parte motore di B-03)
- **Problema**: B-01: sulle basi di verifica 3.000.000 (2 su 1543) e 11.000.000 (3 su 1519) alcune date irraggiungibili
  risultavano in linea, tutte lette al giorno 14. B-03: nella prima settimana la scheda dell'obiettivo diceva a chi
  comincia di spostare l'esame di circa 7 mesi e che "neanche 120 minuti" sarebbero bastati. Il replay (V1, V2, da V5 a
  V7) ha trovato le risposte cartacee importate ignorate, un richiamo troppo ottimista, le prove cartacee contate come
  simulazioni per la prenotazione, un piano affamato dopo un ripristino e simulazioni datate con il giorno del
  dispositivo. M-13: tutte le basi di verifica erano già usate. M-14: dove si applica il margine.
- **Pareri**: BE proponeva il margine su `hours.hi`; UX e SME si sono opposti perché allarga ogni intervallo di ore
  mostrato all'inizio (D-80). UX accetta che la fine della finestra senza data si sposti più avanti nelle letture
  precoci (D-50 resta valida); le ore del Risultato non cambiano. SME: l'esame di teoria va superato entro 6 mesi dalla
  domanda; l'app non conosce la data della domanda, che è oggi o prima, quindi oggi + 6 mesi è il limite più largo
  sicuro. Tester: giudizio su una base nominata prima, con il codice congelato; anche 3.000.000 e 11.000.000 devono
  passare; nessun limite cambia.
- **Decisione**: `EARLY = { days: 20, m: 1,5 }` tramite `margin(L, early)` solo in `fits()` di `planGoal` e in
  `minutesToAdd`, per una curva stimata (da 5 a 19 giorni di studio). Prima di 5 giorni di studio nessun `moveTo` e
  nessun `addMinutes`. `moveTo` mai oltre oggi + 6 mesi (`THEORY_WINDOW_MONTHS`); oltre, nessuna data. Motivo
  `studyDays` per una lettura precoce che sarebbe in linea senza il margine. Correzioni V1, V2, V5, V6, V7 con test
  sintetici; V3 e V4 spente, V8 non fatta. Basi giudicate: 1000, 5000, 3.000.000, 11.000.000 e la nuova 15.000.000
  (una sola esecuzione, codice congelato a `5fe2475`); le altre basi già usate rieseguite per registro. `LIMITS`, le
  righe dei controlli, `NOT_REACHABLE_K`, `FAR`, `PACE_Z` e la regola di prenotazione non cambiano.
- **Risultati**: tutte le righe passano su tutte le 12 basi, senza cambiare alcun limite. Date
  irraggiungibili mostrate in linea: 0 su ogni base, anche 3.000.000 (0 su 1545), 11.000.000 (0 su 1519) e la nuova
  15.000.000 (0 su 1504). Su 15.000.000: precisione di "non raggiungibile" 0,7306, richiamo 0,7699, casi chiari 0,8060,
  con ore finite 0,9564, quota "tempi stretti" 0,3582. Riga di stress da sola con `STRESS_STRICT=1`: replay 186 ms
  (limite 500). DEF-07 si chiude come S1 quando il Tester accetta.
- **Accettazione**: Tester, SME, UX; provvisoria finché tutti e tre accettano sul ramo integrato.

## 3. Gate runs

Code `5fe2475` (frozen copy in a detached worktree), one base at a time, 18 workers, every run `--strict` and exit 0:
`node tools/simulate.mjs --n 50 --seed-base <b> --sets gate,guess,stress,bar,goal,book,lapse,import --goal-n 30
--book-n 30 --workers 18 --strict`. 512 to 714 s a base. Judged: 1000, 5000, 3,000,000, 11,000,000 and 15,000,000
(run once, last, on the same frozen code). For the record: 1,000,000; 2,000,000; 4,000,000; 6,000,000; 7,000,000;
9,000,000; 13,000,000. Other packages' processes shared the machine (load 10 to 30) but no e2e run of this package ran
next to a gate run.

| Base | Failed rows | Unreachable on track | Precision "not reachable" | Recall "not reachable" | Clear shown "not reachable" | Finite clear | Tight share | Near-bar band (m-03) | Book true pass | ECE | Stress ms (in the run) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1,000 | 0 | 0 of 1500 | 0.7356 | 0.7473 | 0.7883 | 0.9717 | 0.3705 | 245: on track 0, tight 89, not reachable 156 | 0.969 | 0.0143 | replay 202, answer 15, expected 140, plan 89, goal 115 |
| 5,000 | 0 | 0 of 1499 | 0.7332 | 0.7738 | 0.8042 | 0.9821 | 0.3510 | 252: on track 0, tight 70, not reachable 182 | 0.970 | 0.0152 | replay 217, answer 18, expected 116, plan 78, goal 114 |
| 1,000,000 | 0 | 0 of 1516 | 0.7195 | 0.7731 | 0.7926 | 0.9780 | 0.3408 | 245: on track 0, tight 71, not reachable 174 | 0.972 | 0.0149 | replay 283, answer 20, expected 111, plan 87, goal 112 |
| 2,000,000 | 0 | 0 of 1518 | 0.7376 | 0.7516 | 0.7657 | 0.9682 | 0.3719 | 248: on track 0, tight 78, not reachable 170 | 0.971 | 0.0147 | replay 223, answer 18, expected 103, plan 82, goal 107 |
| 3,000,000 | 0 | 0 of 1545 | 0.7233 | 0.7547 | 0.7675 | 0.9687 | 0.3575 | 277: on track 0, tight 82, not reachable 195 | 0.976 | 0.0145 | replay 198, answer 19, expected 114, plan 76, goal 107 |
| 4,000,000 | 0 | 0 of 1531 | 0.7452 | 0.7603 | 0.7907 | 0.9715 | 0.3676 | 258: on track 0, tight 83, not reachable 175 | 0.970 | 0.0148 | replay 231, answer 16, expected 106, plan 69, goal 111 |
| 6,000,000 | 0 | 0 of 1508 | 0.7593 | 0.7553 | 0.7951 | 0.9754 | 0.3912 | 258: on track 0, tight 96, not reachable 162 | 0.972 | 0.0151 | replay 211, answer 17, expected 107, plan 72, goal 104 |
| 7,000,000 | 0 | 0 of 1518 | 0.7389 | 0.7477 | 0.7841 | 0.9644 | 0.3856 | 277: on track 0, tight 100, not reachable 177 | 0.973 | 0.0148 | replay 191, answer 18, expected 110, plan 70, goal 100 |
| 9,000,000 | 0 | 0 of 1515 | 0.7335 | 0.7630 | 0.7964 | 0.9689 | 0.3645 | 255: on track 0, tight 93, not reachable 162 | 0.975 | 0.0158 | replay 212, answer 16, expected 108, plan 69, goal 108 |
| 11,000,000 | 0 | 0 of 1519 | 0.7331 | 0.7630 | 0.8022 | 0.9762 | 0.3687 | 270: on track 0, tight 94, not reachable 176 | 0.966 | 0.0145 | replay 233, answer 17, expected 106, plan 70, goal 115 |
| 13,000,000 | 0 | 0 of 1527 | 0.7262 | 0.7505 | 0.7815 | 0.9782 | 0.3621 | 262: on track 0, tight 84, not reachable 178 | 0.976 | 0.0141 | replay 196, answer 16, expected 104, plan 71, goal 105 |
| 15,000,000 | 0 | 0 of 1504 | 0.7306 | 0.7699 | 0.8060 | 0.9564 | 0.3582 | 245: on track 0, tight 87, not reachable 158 | 0.973 | 0.0144 | replay 200, answer 18, expected 109, plan 72, goal 107 |

Every row of the gate table passes on every base (failed rows 0). The stress column is the timing measured at the end
of each run, under the load above; section 4 has the run alone.

Before this package (`origin/main` 0aa7cda, RC calibration re-check): 3,000,000 had 2 of 1543 and 11,000,000 had 3 of
1519 unreachable dates shown on track, all day-14 reads. Day-14 reads on the judged held-out bases now:
3,000,000 0 of 820, 11,000,000 0 of 803, 15,000,000 0 of 800 unreachable on track.

Report-only sets (synthetic learners; no real-history number):

| Base | Confuser (V2): repeat calibration slope | slope on items missed before | Import (V1), history ignored: E − true E / MAE / one mock in range at first opening | Import, mode 'i' |
|---|---|---|---|---|
| 1,000 | 0.981 | 0.786 | +5.09 / 5.088 / 52% | -0.11 / 0.332 / 90% |
| 5,000 | 0.952 | 0.763 | +5.13 / 5.130 / 50% | -0.11 / 0.328 / 92% |
| 1,000,000 | 1.052 | 0.830 | +5.09 / 5.087 / 45% | -0.16 / 0.330 / 93% |
| 2,000,000 | 1.004 | 0.797 | +5.21 / 5.210 / 47% | -0.18 / 0.349 / 88% |
| 3,000,000 | 0.967 | 0.781 | +5.11 / 5.111 / 46% | -0.16 / 0.329 / 91% |
| 4,000,000 | 1.012 | 0.823 | +5.04 / 5.037 / 48% | -0.12 / 0.324 / 91% |
| 6,000,000 | 1.063 | 0.807 | +5.18 / 5.178 / 50% | -0.14 / 0.330 / 89% |
| 7,000,000 | 1.068 | 0.868 | +5.08 / 5.077 / 51% | -0.16 / 0.335 / 93% |
| 9,000,000 | 0.989 | 0.791 | +5.22 / 5.218 / 48% | -0.15 / 0.357 / 92% |
| 11,000,000 | 1.091 | 0.877 | +5.21 / 5.205 / 46% | -0.17 / 0.338 / 91% |
| 13,000,000 | 1.052 | 0.848 | +5.11 / 5.109 / 49% | -0.11 / 0.325 / 89% |
| 15,000,000 | 0.962 | 0.700 | +5.09 / 5.087 / 49% | -0.15 / 0.330 / 90% |

The confuser's overall repeat slope is inside 0.8 to 1.2 on every base. The slope on items missed before is under 0.8
on 6 of 12 bases (lowest 0.700 on 15,000,000): the weak spot the replay already named (re-ask errors still
under-predicted), post-v1 (triage section 4). Imported histories: E at the first opening goes from about +5.1 errors too
high to about -0.1 to -0.2.

## 4. Stress row alone (m-05)

`STRESS_STRICT=1 npx vitest run tests/calibration/stress.test.ts` from the frozen worktree, alone (no gate or e2e run of
this package; load average 9 from other processes): median of 3, replay 186 ms, answer 14, expected 107, plan 60, goal
105, limit 500. Pass.

## 5. Tests and checks

- `npm run typecheck`, `npm run lint`: clean. `node tools/check-i18n.mjs --strict`: 800 keys, 0 errors, 0 warnings
  (no string added).
- `npm test`: 57 files, 895 passed, 8 skipped. The reduced calibration table now prints "reported (reduced run)" (m-02).
- New and changed tests: `goals.test.ts` (early field, 19 and 20 study days, first guess, margin, the same date on
  track at 20 and not at 19, a property over 2000 random cases, a hold without `early`, B-03 first guess, the 6-month
  cap with a property, `addMonths`), `replayFixes.test.ts` (M-18 synthetic learner with 30 paper mocks and 60 topic
  sheets, M-21 imports toward the first mock, M-19 no move under 30 repeats or on right re-asks), `legacy.test.ts`
  (V7 23:30 Rome answer, `upgradeLegacyRows`), `parity.test.ts` (imported test never counts), `legacyRestore.test.ts`
  (V6 restore, M-11 restore marks the copy saved, M-05 debrief meanings EN and IT, M-08 rules.json names, null and
  fallback).
- e2e on this package's own build and `vite preview` port 4417 (`PW_LOCAL=1 PW_BASE_URL=http://127.0.0.1:4417/`,
  3 workers), after the gate runs, never next to them: `exam-date`, `first-run`, `backup`, `mock`, `stats` (3),
  `language-pack` (3), `language`, `practice` pass (12). **`goal-fit.spec.ts` fails 4 of 4, as expected from B-03**:
  each case reads the goal card on a first guess (the check is the only study day, also a week later) and waits for
  "Ask to move your exam to about …", which the engine no longer gives before 5 study days. The spec is P-COPY's
  (B-03 card part): it needs the soft "Prima stima" card for these cases, or seeded study days so the curve is fitted.
  The server was stopped after the runs.

## 6. Backward compatibility and release notes

- No stored-format change. `ENGINE_VERSION` v0.9.1 re-derives the state from the events and rebuilds the day's plan
  on the day of the update.
- Learners with 5 to 19 study days see more conservative goal figures: a date close to the line can move from on
  track to tight, the minutes option can be higher, the no-date window can end later. The hours on Result do not
  change.
- In week 1 (fewer than 5 study days) a date that is not on track has no "Ask to move" date and no minutes option.
  No suggested date is more than 6 months away.
- Histories restored from the old app with paper-sheet answers (`sd`) change E on the next load (that is the fix).
  Paper tests restored earlier stop counting toward "Book the exam" and "Mock-ready" without a re-import.
- A restore resets the "Save a copy" reminder.

Release-note lines (EN):
- More careful goal figures in the first weeks: until you have studied on 20 days, a date has to fit with a bigger
  margin before it shows as on track. The hours on Result do not change.
- In your first days the goal card no longer suggests moving your exam or studying more minutes, and it never
  suggests a date more than 6 months away.
- If you restored a history from the old app with paper tests, your expected errors now count those answers, and paper
  tests no longer count toward "Book the exam".

In italiano:
- Stime dell'obiettivo più prudenti nelle prime settimane: finché non hai studiato in 20 giorni, una data deve
  rientrare con un margine più ampio per risultare in linea. Le ore nel Risultato non cambiano.
- Nei primi giorni la scheda dell'obiettivo non suggerisce più di spostare l'esame o di studiare più minuti, e non
  suggerisce mai una data oltre 6 mesi.
- Se hai ripristinato uno storico dalla vecchia app con prove su carta, gli errori attesi ora tengono conto di quelle
  risposte, e le prove su carta non contano più per «Prenota l'esame».

SME check of new strings: this package adds no UI string. The release-note lines above are new text: SME accepts the
EN and IT lines as written ("in linea", "Prenota l'esame" match the app's terms).

## 7. Open, for the integrator and other packages

- P-COPY (D-82): the card must handle `moveTo` null together with `needMinutes` null outside a first guess (the
  window cap): it shows the "no minutes" line only. The `studyDays` reason can now come at up to 19 study days.
- P-COPY (M-05 line): `MockDebriefItem.meaning` is there; Debrief can show it (EN only).
- P-CONTENT (M-08 data): `rules.json` format is `{ "chapter:subIndex": string | null }`, the key as in
  `missedSubs` (`3:12`), listed in the manifest under `lang/{lang}/rules.json`.
- P-COPY / integrator: `tests/e2e/goal-fit.spec.ts` (4 cases) must change with the B-03 card before the integrated
  e2e run (section 5). `exam-date.spec.ts` still passes.
- Shared docs (DECISIONS EN and IT, RELEASE-NOTES, TEST-PLAN if the gate command changes): integrator.
