# Engine audit (Tester)

Scope: `src/model/engine`, `tests/calibration`, `tests/model/engine`. Independent of the engine report. No commit, no `npm install`.

## 1. Verdict

- **The gates pass, and they are computed as the code says.** Same numbers as the engine report on the tuning seeds, and a pass on seeds the engine was never tuned on (base 1,000,000).
- **The simulator is not rigged in its mechanics.** Both planners get the same hidden learner, the same days, the same minutes, and the truth is read at the same moment.
- **The gates are narrower than TEST-PLAN section 5, and three of the results do not hold outside the four gate personas.** These are the open risks, in order:
  1. The first E a learner sees (the Result after the check) is off by 1.6 to 4.9 errors, and the sign depends on how often the learner taps "Non lo so" (section 5.1).
  2. The "unreachable date" gate is close to empty: 597 of 600 gate cases are unreachable by a wide margin. On a balanced set the engine missed 3 of 17 (section 5.2).
  3. For learners near the bar the engine is no better than the ported planner, and for strong learners it is worse (section 5.3).
- **I fixed 5 bugs** (section 3). One of them matters for the gates: the simulator did not test the call the app will make.

My recommendation: **no blocker for v0.2 as an engine milestone; items 5.1 and 5.2 block any release that shows E or a reachable date to a learner** until the missing gate sets exist and pass.

## 2. What was run

| Run | Learners | Result |
|---|---|---|
| Unit: `npx vitest run tests/model tests/store` | | 210 passed, 1 skipped (20 new cases in `tests/model/engine/audit.test.ts`) |
| Types and lint: `tsc -p tsconfig.app.json`, `tsc -b`, eslint on engine and tests | | clean |
| Official gates, `CALIB_N=50`, seed base 1000 (tuning) | 200 | 78 of 78 |
| Official gates, seed base 5000 | 200 | 78 of 78 |
| Official gates, seed base 1,000,000 (held out, never used for tuning) | 200 | 78 of 78 |
| Truth changed in 8 ways (section 4.3) | 60 each | reported |
| 11 extra personas (section 5) | 20 to 24 each | reported |
| Degenerate inputs through every view (section 6) | | fixed or listed |

The extra personas and the changed truths ran from a throwaway harness outside the repo that patches `Truth` and adds personas at run time. Nothing from it is in the repo. The official runs are: `CALIB_N=50 CALIB_BASE=<base> npx vitest run tests/calibration`.

### Gate numbers on the final code

| Gate | Base 1000 | Base 5000 | Base 1,000,000 | Limit |
|---|---|---|---|---|
| Mean true E, engine vs ported planner | 5.068 vs 5.494 | 4.960 vs 5.381 | 5.110 vs 5.525 | lower |
| Paired difference, 95% interval | −0.43 (−0.45 to −0.40) | −0.42 (−0.45 to −0.40) | −0.42 (−0.44 to −0.39) | below 0 |
| Personas where the engine is better | 4 of 4 | 4 of 4 | 4 of 4 | ≥ 3 |
| ECE from answer 61 | 0.0429 | 0.0424 | 0.0422 | ≤ 0.05 |
| ECE per persona, max | 0.0473 | 0.0487 | 0.0498 | ≤ 0.08 |
| ECE on tracked items | 0.0535 | 0.0518 | 0.0551 | ≤ 0.08 |
| Log-loss vs running accuracy | 0.4261 vs 0.4488 | 0.4223 vs 0.4446 | 0.4294 vs 0.4525 | below |
| E vs mean of 20 mocks, MAE | 0.602 | 0.604 | 0.613 | ≤ 1.5 |
| E vs true E, MAE | 0.479 | 0.466 | 0.499 | ≤ 1.0 |
| Unreachable dates shown reachable | 0 of 198 | 0 of 200 | 0 of 199 | 0 |
| Unreachable recall / precision | 1.000 / 0.990 | 1.000 / 1.000 | 1.000 / 1.000 | ≥ 0.95 / ≥ 0.7 |
| Minutes, engine vs ported planner | 767 vs 760 | 777 vs 771 | 771 vs 766 | within 10% |

Extra numbers on the held-out seeds:
- The 10th to 90th range of E holds the true E in 92% of checkpoints (80% is the aim, so the range is a little wide).
- The mean of (predicted − observed) is −0.042 and every one of the 10 bins is below the line. The ECE is almost all one level shift: the engine predicts fewer right answers than the learner gives. The margin to the 0.05 limit is 0.008.

## 3. Bugs fixed

| # | File | Bug | Fix |
|---|---|---|---|
| 1 | `ability.ts` `applyEvent` | One answer row with a time that is not a number (NaN, missing, a string) made `replay` throw, so every screen would fail after a damaged backup or import. | The row is left out, like an unknown question. |
| 2 | `ability.ts` `applyEvent` | An answer time (`ms`) of NaN or below 0 turned that day's total into NaN for ever and put NaN into the pace. | Counted as 0 ms. The answer still counts. |
| 3 | `goals.ts` `effectiveMinutes` | The 14-day mean counted the days before the learner's first answer as skipped days. After 5 full days of 30 minutes the app would say "you study about 11 minutes" and call reachable dates unreachable. | The window starts at the first day with an answer (14 days at most). No change for the gate runs, where 14 days exist. |
| 4 | `goals.ts` `planGoal`, `index.ts` `goal`, `select.ts` `buildPlan` | An exam date that is not `YYYY-MM-DD`, or minutes that are NaN, threw `RangeError` or gave an empty plan with `slots: NaN`. | Unreadable date = no date. Minutes that are not a number = 0 (the plan keeps its minimum of 10 items). |
| 5 | `tests/calibration/sim.ts`, `index.ts` `plan` | The simulator called `buildPlan` directly. The app calls `engine.plan`, which added a fitted learning-rate scale that the gates never ran. With that scale on, the engine's gain on the held-out learners fell from 0.41 to 0.23 errors, "weak on signs" was no longer clearly better (−0.06, interval through 0), and strong learners lost 0.42 against the ported planner. | The simulator now calls `engine.plan`. `engine.plan` no longer adds the scale (a caller can still pass `ctx.rate`). The gate numbers did not move. A unit test keeps the two in step. |

Also:
- `select.ts`: the comments said reviews take up to 40% of the slots. The constant is 15%. The comments now say so.
- `sim.ts`: the reported "hours available" counted one day more than `planGoal` does. Report field only.
- `ability.ts`: two options, both off by default, so the BE can repeat section 5.1: `dkAsGuess` and `baseline`.
- `tests/model/engine/goals.test.ts`: one expected value changed with fix 3.

## 4. Is the simulator rigged?

### 4.1 Fair
- One seed builds one hidden learner. Both planners study that same learner.
- Same skipped days and the same minutes each day. Minutes differ by under 1.5% per persona.
- The engine pays for its 60-statement check on day one (about 22 of 30 minutes, with no learning). The ported planner has no check, and its diagnostic answers do teach. This is against the engine.
- The prediction is taken before the answer. The engine never reads the truth.
- Mocks teach at half rate for both. True E is read at the same time for both.

### 4.2 Shared assumptions that help the engine
- **Learning spreads over a subtopic.** In the truth a new statement teaches the whole subtopic, and more so when the learner did not know it. The engine's score makes the same bet. A planner built around repeating mistakes (the port) loses under this bet.
- **Truth difficulty is the shipped prior plus noise**, and the truth's trap flag is the engine's trap flag.
- **The truth has the engine's own shape**: overall + chapter + subtopic.
- **Answer time grows with length; learning does not.** The engine picks shorter statements and answers 12% more of them in the same minutes (1865 vs 1663).

### 4.3 What happens when those assumptions are changed
Held-out seeds, 15 learners per persona, 60 per row (the first row is the full 200). Difference = engine − ported planner in true E.

| Truth | Difference (95% interval) | ECE | E − true E | E MAE | Log-loss vs baseline |
|---|---|---|---|---|---|
| As shipped | −0.42 (−0.44 to −0.39) | 0.042 | +0.03 | 0.50 | below |
| Learning mostly per item | −0.45 (−0.48 to −0.42) | 0.025 | −0.38 | 0.68 | below |
| Learning only per item (no spread) | −0.13 (−0.15 to −0.12) | 0.057 | −0.89 | **1.04** | **above** (0.619 vs 0.608) |
| Learning only per subtopic | −0.41 (−0.46 to −0.37) | 0.037 | −0.16 | 0.49 | below |
| Same gain whether known or not | −0.54 (−0.59 to −0.50) | 0.034 | −0.30 | 0.52 | below |
| Difficulty unrelated to the priors | −0.42 (−0.46 to −0.37) | 0.038 | −0.08 | 0.47 | below |
| Difficulty opposite to the priors | −0.37 (−0.43 to −0.32) | 0.039 | −0.25 | 0.53 | below |
| No chapter or subtopic structure | −0.44 (−0.48 to −0.40) | 0.040 | 0.00 | 0.53 | below |
| Whole bank 0.8 harder | −0.63 (−0.68 to −0.57) | 0.043 | −0.10 | 0.47 | below |

Reading:
- The gain does not depend on the priors, the hierarchy or the gain shape. That part is solid.
- It does depend on learning spreading across a subtopic. Without any spread the gain is 0.13 and two gates fail. Real learners sit somewhere between the first and third rows; nobody has measured where.
- Whenever the truth differs from the engine's own model, E comes out too low (optimistic), never too high.

## 5. Findings not fixed

### 5.1 The Result's E depends on "Non lo so" (high)
E − true E at the end of each day, 24 learners per row, 30 minutes a day:

| Persona | Day 1 | Day 2 | Day 3 | Day 5 | Day 8 | Day 12 | Range holds truth, day 1 |
|---|---|---|---|---|---|---|---|
| novice ("Non lo so" on 40% of unknowns) | +1.59 | +0.76 | +0.55 | +0.36 | +0.28 | +0.06 | 79% |
| novice who never uses it | −1.37 | −1.36 | −1.20 | −1.13 | −0.93 | −0.44 | 38% |
| heavy "Non lo so" user (90%) | **+4.92** | +3.67 | +2.98 | +2.51 | +1.87 | +1.01 | 0% |
| guesser (weak, never uses it) | **−2.98** | −2.41 | −2.27 | −2.10 | −1.88 | −1.37 | 0% |
| returning learner (30%) | +1.46 | +0.99 | +0.91 | +0.68 | +0.61 | +0.33 | 63% |

- Two errors pull in opposite directions. "Non lo so" is scored as a wrong answer, but E is on the scale of forced answers, where not knowing is right half the time: this pushes E up. The model has no guessing term, so lucky guesses on the hard statements the check prefers read as skill: this pushes E down. At the gate personas' 30 to 40% they partly cancel. That is luck of the persona settings, not calibration.
- The gates look at days 10, 20 and 30 only. By then practice has washed most of it out.
- With 5 minutes a day it does not wash out: E is 1.9 too high after 30 days (ECE 0.087), or 0.9 too low for a learner who never uses "Non lo so".
- Tried: `dkAsGuess` on. The habit then stops mattering (novice −1.57, never-user −1.37, heavy user −1.18 on day 1) and returning and strong learners become accurate (−0.16, −0.20). But every weak learner is then about 1.3 too low on day 1, and a higher starting baseline (0.25, 0.30) does not repair it. Too low is the worse direction for an honest app, so the default stays as it was.
- **Needed**: a guessing term in the link (P = 0.5 + 0.5·σ(θ − b)), then re-tune. And the "Guessing" gate set of TEST-PLAN, plus an E gate at day 1, 2 and 5. This is a BE and SME decision (D-06).

### 5.2 The unreachable-date gate is close to empty (high)
- In the three gate runs 597 of 600 dates are truly unreachable, with a median margin of 2.5 to 2.8 errors over the bar. A planner that always said "unreachable" would pass the gate. The 3 reachable cases split 1 shown on track, 2 flagged.
- A balanced set (novice, returning and strong learners, exam 7 to 120 days after day 14, 60 learners; 17 truly unreachable, 43 reachable):
  - **3 of 17 unreachable dates were shown as on track** (recall 0.82, limit 0.95). All three ended at a true E of 1.91 to 2.00 against the bar of 1.8, with 3 to 7 hours of slack in the plan.
  - Precision 0.54 (limit 0.7). 12 of 43 reachable dates were flagged.
- Across the 20-learner extra personas: no miss, but only 11 of 24 reachable dates were shown as on track.
- 17 cases is a small sample (the 95% interval for recall is about 0.59 to 0.94), so this is not proof of a failed gate. It is proof that the gate as run cannot tell.
- **Needed**: gate cases with exam dates drawn around each learner's true ready date, and the missing sub-gate "every case needing more than 1.5 × the available hours is flagged". I did not re-tune the hours range on 17 cases.

### 5.3 The engine's gain disappears near the bar (high)
Held-out seeds, 20 learners each, equal minutes:

| Persona | True E day 30, engine | Ported planner | Difference (95% interval) |
|---|---|---|---|
| gate personas | 4.3 to 5.9 | 4.7 to 6.3 | −0.37 to −0.47 |
| returning | 2.61 | 2.76 | −0.15 (−0.20 to −0.10) |
| strong, 45 minutes | 1.30 | 1.12 | **+0.18 (+0.15 to +0.21)**, engine better for 1 learner in 20 |

- No gate persona gets within 2.5 errors of the bar in 30 days, so the gates say nothing about the weeks before the exam, which is where the product matters most.
- Likely causes: open mistakes only come back through reviews, reviews are capped at 15% of the slots, and a mock every 2 days takes 20 of the minutes.
- **Needed**: the "returning" persona of TEST-PLAN in the gate, a strong persona, and a review share that grows as E falls.

### 5.4 The gates are a subset of TEST-PLAN section 5 (high, for the go/no-go)
| TEST-PLAN | In the code |
|---|---|
| 6 gate personas, 300 learners; gain in 5 of 6 | 4 personas, 200 learners; 3 of 4. Missing: returning, irregular |
| Guessing set (heavy "Non lo so", guesser) | missing; see 5.1 |
| Stress set (wrong priors, other forgetting, no hierarchy) | missing; section 4.3 covers most of it |
| Log-loss also below legacy `chapterRates` | missing |
| Unreachable: all cases over 1.5 × hours flagged | missing |
| Daily targets met on 75 to 90% of days | missing |
| "Book the exam": 85% pass a mock | missing |
| `tests/calibration/personas.ts`, held-out seeds owned by the Tester | no file; seeds chosen by `CALIB_BASE` |

My numbers for the missing personas, with the gates that apply:
- irregular (skips 55% of days): gain −0.37, ECE 0.053, E MAE 0.75. Pass.
- heavy "Non lo so": ECE 0.063, E MAE 0.61 at days 10 to 30. Pass there; fails at day 1 to 8 (5.1).
- guesser: ECE 0.025, **E MAE 1.02** (limit 1.0), range holds the truth 23% of the time. Fail.

### 5.5 Medium
- **Short days.** Under 20 minutes a day the plan never offers a mock. So the overall skill is never updated after the check (only the check and mocks move it), and "Book the exam" (3 mocks) cannot be reached from the plan.
- **Review backlog.** A learner at 80% right for 20 days has 322 tracked mistakes, 237 due, 0 closed, and gets 11 reviews a day. An all-wrong learner: 2377 tracked, 2287 due. Mistakes are also kept out of new blocks, so most are never seen again. The simulator does not punish this (4.2). The comparison with the ported planner is not valid below 30 minutes: at 15 minutes the port used 271 minutes against the engine's 395.
- **A learner who does not learn from feedback.** Pure coin-flipper with no learning: E shows about 9.4, truth is 15. Slow learner (35% rate): fine (MAE 0.50). The engine adds a learning step after every practice answer and trusts item memory after a wrong answer (0.90 a day later, 0.80 after 3 days, against 0.68 from skill alone).
- **Level shift in the predictions** (section 2): −0.042. A novice on held-out seeds is at 0.0498.

### 5.6 Low
- **Clock set forward.** One answer stamped years ahead moves `lastTs` there. Every later answer is then booked on that day, study days stop counting and no review comes due. The engine cannot see this; the store should refuse an answer more than a day ahead of the device clock.
- **Summer time.** `replay` uses one time-zone offset for the whole log. After a clock change, answers given near midnight can move to another day, so a replay can differ from the live state.
- **Long days.** A plan holds at most 200 new items, about 85% of a 120-minute day.
- **A date like 30 February** is accepted and read as 2 March.

## 6. Degenerate inputs

Every case below goes through P(correct) for all 6984 items, E, the goal (no date, today, tomorrow, 10 years, past) at 5, 30 and 120 minutes, and the plan. Now covered by `tests/model/engine/audit.test.ts`.

| Case | Result |
|---|---|
| No answers | E 5.9 (1.8 to 11.0). Tomorrow: unreachable, one option (move the date). 10 years: on track, also at 5 minutes. Plan: the check. |
| All right, 30 days | E 0.62, the floor is 0.6. Nothing tracked. Any date on track. |
| All wrong, 30 days | E 12.2 (see 5.5; the true value is 15). Near dates unreachable with one option. Plan still fills. |
| "Non lo so" on the whole check | 60 items enter review as "new to you". Same invariants. |
| Exam today | Unreachable unless E is already under the bar; never an "add minutes" option. |
| Exam tomorrow, 5 minutes | Unreachable, move date only. |
| Exam in 10 years | On track. |
| 5 minutes a day, 60 days | Plan of 11 items, 1 review, no mock. Target 5 minutes, 12 answers. |
| One day a week | Effective minutes 4.3 of 30. Honest. |
| Every answer in 0 ms | No study days are counted (under 1 minute a day), so the goal stays a "first guess" for ever. Not reachable in the app. |
| Row with a broken time or duration | Was a crash or NaN. Fixed (section 3). |
| Unknown question or mode | Left out, as designed. |
| Exam date "garbage", minutes NaN | Was a crash. Fixed. |
| Live state against a replay of the same log | Equal in all 10 histories. |

No NaN or Infinity and no P outside 0.02 to 0.98 in any case after the fixes.

## 7. Next steps, by owner

- **BE + SME**: decide the guessing term (5.1). Until then the Result should show the range, never one number.
- **Tester (me)**: write `tests/calibration/personas.ts` with the 6 gate personas, the Guessing and Stress sets and the held-out seeds; add balanced exam dates, the 1.5 × hours rule, a day 1/2/5 E gate, daily targets and "Book the exam".
- **BE**: review share by stage and mocks under 20 minutes (5.3, 5.5); store guard against a clock set forward (5.6).
- **PO**: D-07 says TEST-PLAN section 5 is the only gate definition. The v0.2 report must say which gates ran (section 5.4) and not "all gates pass".
