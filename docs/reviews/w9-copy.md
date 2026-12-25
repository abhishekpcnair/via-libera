# W9 P-COPY: goal card, mock flow, review screens and UI strings (`w9/copy`)

Branch `w9/copy` from `origin/main` at `0aa7cda`. Package from the v0.9 RC triage (`docs/test-reports/v0.9-rc-triage.md`,
section P-COPY). Owner FE with UX; the SME accepts every EN and IT string (D-82). Per D-80 the shared decision files
are written by the integrator only, so the D-82 entry is drafted here.

## What changed, per item

| Item | Change | Where |
|---|---|---|
| B-03 (card) | While the goal is a first guess (`firstGuess`, fewer than 5 study days) the card is soft: the "First estimate" tag and one line (`review.goal.firstGuess`), no state word, no reason line, no buttons. The Result says "It is too early to judge your date" (`first-run.result.goalFirstGuess`) with no state and no options link. "Even 120 minutes a day" (`review.goal.noMinutes`) shows with `behind` only and now says what "safe" means. `tight` no longer says "may not be ready": it says the date can work but is not safe. | `GoalCard.tsx`, `Result.tsx`, `Progress.tsx`, `Today.tsx` |
| M-01 | "Ask to move" asks first: a group labelled by "Change the date here only after your driving school has moved your exam." with "I asked my driving school: set the date to …" (focused) and Cancel (focus back to the move button). The move is announced in the live region; a note "Your exam date is now …" takes the focus and offers Undo (announced, restores the old date) and OK. Same on Today and Progress. | `GoalCard.tsx`, `Today.tsx`, `Progress.tsx` |
| M-02 | A mock started from a plan step hides `mock.confirmEarly` on the confirm screen and `mock.earlyNext` in the debrief. Its first debrief shows the baseline line. An early fail from Practice links to the plan with a text button. | `Mock.tsx`, `Debrief.tsx` |
| M-04 (hint) | `word.hint` names the keyboard and, in IT, "evidenziata". `word.hintSave` (no "what it means") is added for words with no meaning; wiring it in `Session.tsx` is P-SESSION's (listed in `tools/check-i18n.contract.json`). | `en.json`, `it.json`, contract |
| M-05 (line) | `mock.confirmEnglish` shows in EN only. | `Mock.tsx` |
| M-06 | The first Today hint adds "In practice, word meanings show after you answer." | `hint.next` |
| M-07 | Errori and Stats say "Today's plan includes N of them; the rest is optional extra review." when more are due than the plan holds (N = the size of today's `due` steps). | `Mistakes.tsx` (`PlanShare`), `Stats.tsx`, `statsView.ts` (`plannedReviews`), `stats.ts` |
| M-09 | A topic with fewer than `TOPIC_OWN_MIN` = 20 of the learner's own answers shows "Too few answers yet" and no rule estimates. | `stats.ts` |
| M-10 (mock) | The mock focuses statement 1 on mount, so V and F work at once (D-70). | `Mock.tsx`, `mock.spec.ts` |
| M-11 (Settings) | A successful save calls `markBackupSaved()`; a cancelled save does not. | `Settings.tsx` |
| M-17 | `review.move.trap` in SME wording: trap words change the meaning but alone do not say true or false; "Today's practice includes statements with trap words." | strings |
| m-06 | Result headline on the exam scale: "In a 30-question exam today you would make about …". | strings |
| m-07 | IT "Errori: {count}. Li trovi in Errori e li ripassi nei prossimi giorni." | strings |
| m-08 | "same topic" / "sullo stesso tema". | `sameRule.title` |
| m-09 | Debrief topic line only when one topic holds 2 errors or more and more than half of them; else the spread line; one error: neither. Rules line lists only rules with 2 errors or more ("more than once"). | `Debrief.tsx` (`debriefLines`) |
| m-10 | Stats days, weeks and charts start at the first answer day; "Days with 1 minute of study or more: {days} of {total}" and "No day with 1 minute of study or more yet." | `stats.ts`, `Stats.tsx`, strings |
| m-11 | Trap gate line as progress to a share: "Right on statements with trap words: {have} in 100 (goal: at least {need})", plus one note line that the goal follows the learner's errors on statements without trap words. | `Progress.tsx`, strings |
| m-12 | Unknown hash routes go to `#/today`, `#/words` to `#/mistakes/words`, with a history replace. | `router.ts` |
| m-13 | Welcome marks the current language in both languages ("In uso / Current"), each part with its `lang`. | `Welcome.tsx` |
| m-14 | Setup offers "Larger text" with the Settings control (`ChoiceGroup`, `SIZE_OPTIONS`), applied at once. | `Setup.tsx`, `Settings.tsx` |
| m-15 | SME wording: `review.road.bookRule`, `review.move.book` ("almost all fresh statements"), `reason.explore`, `stats.practice.honest`. | strings |
| m-16 | Help "Already taken the exam?" after Booking. | `Help.tsx` |
| m-17 | Hand-in dialog: "All 30 answered · 8:52 left" or "5 of 30 answered · 8:52 left". | `Mock.tsx` |
| m-18 | Mistakes rows were already described by their statement (since `ee22500`); the topic toggle now is too. | `Mistakes.tsx` |
| m-19 | Own caption keys for the topics and guess tables. | `Stats.tsx` |
| m-20 | See M-04. | `word.hint` |
| m-21 | Settings links `min-width: var(--tap)`. | `Settings.module.css` |

## D-82 draft (for the integrator: `docs/DECISIONS.md` and `docs/it/DECISIONS.md`)

> **D-82 (W9 P-COPY): goal card, mock flow, review screens and UI strings.** Accepted by the SME (every EN and IT string
> below), UX (thresholds and flows), FE, Tester. (1) While the goal is a first guess (under 5 study days) the goal card
> and the Result are soft: "First estimate" and one line, no state word, no buttons, no options link; "Even 120 minutes
> a day" goes with `behind` only and says what safe means; `tight` says the date can work but is not safe. (2) Moving the
> exam date takes two steps (ask, then "I asked my driving school: set the date to …" or Cancel), is announced, and can
> be undone. (3) A mock started from the plan is never called early; its first debrief is the baseline. (4) UX
> threshold: a Stats topic needs 20 of the learner's own answers (`TOPIC_OWN_MIN`, the M2 stop count) before its
> estimate and rule rows show; under it, "Too few answers yet". (5) Debrief: the topic line needs 2 errors or more and
> more than half of them; the rules line lists only rules with 2 errors or more. This supersedes D-78's one-error rules
> line. (6) Errori and Stats say how many due mistakes today's plan includes. (7) Stats axes start at the first answer
> day. (8) The trap gate reads as a share right with a goal, and its note says the goal follows the errors on
> statements without trap words. No gate limit changes.

### SME acceptance of the strings (EN and IT)

Every string below was read in both languages against the exam rules, the notes and `traps.json`. All accepted.

| Key | Status | Note |
|---|---|---|
| `sameRule.title` | changed, accepted | "topic"/"tema" is what the broad subs are |
| `hint.next` | changed, accepted | |
| `reason.explore` | changed, accepted | |
| `mock.handInAll`, `mock.handInSome` | new, accepted | middle dot as in the UI-SPEC example |
| `mock.baseline` | new, accepted | |
| `mock.weakRules_one`, `_other` | changed, accepted | "more than once" matches the 2-error filter |
| `settings.help.retake`, `settings.help.retakeBody` | new, accepted | second attempt at least a month after the first, within 6 months of the application (D-81 window); attempts left from the school |
| `daily.session.endErrors_other` | IT changed, accepted | no article before a number |
| `review.mistakes.planIncludes_one`, `_other`, `review.mistakes.planNone` | new, accepted | |
| `review.road.bookRule`, `review.move.book` | changed, accepted | "almost all fresh statements" restores the D-05 freshness condition |
| `review.check.trapRate`, `review.check.trapRateNote` | changed / new, accepted | see disagreement 1 |
| `review.move.trap` | changed, accepted | SME audit wording |
| `review.goal.behind`, `review.goal.tight`, `review.goal.noMinutes` | changed, accepted | "ready" (D-49) and "safe" (booking level at the top of the hours) kept apart |
| `review.goal.firstGuess` | new, accepted | |
| `review.goal.moveAsk`, `moveConfirm`, `moveCancel`, `moved`, `undo`, `undone`, `movedDone` | new, accepted | IT uses `{date:il}` (no `al` article form exists); IT Undo is "Annulla la modifica" so it differs from Cancel "Annulla" |
| `first-run.setup.textSize` | new, accepted | same words as the Settings control |
| `first-run.result.range`, `about_one`, `about_other`, `many` | changed, accepted | one scale (a 30-question exam) |
| `first-run.result.goalFirstGuess` | new, accepted | does not contradict the hours range above it |
| `word.hint`, `word.hintSave` | changed / new, accepted | IT "evidenziata" as the triage asks; EN keeps "underlined" (what EN shows) |
| `stats.practice.days`, `daysNone`, `chart`, `summary` | changed, accepted | "1 minute of study or more" is the `STUDY_DAY_MS` rule (≥ 60 s), more exact than the triage's "more than 1 minute" |
| `stats.practice.honest` | changed, accepted | |
| `stats.topics.tableCaption`, `stats.guess.tableCaption` | new, accepted | |

## Decisions and disagreements

1. **m-11 wording.** The triage said the trap target "follows the exam bar". The SME corrected it: in the code the
   target follows the learner's error rate on statements without trap words, not the exam bar. The note line says that.
   PO accepted; no gate change.
2. **m-09 supersedes D-78's one-error rules line.** With every rule at 1 error the old line overstated "rules you got
   wrong most". UX and SME agreed to drop the line under 2 errors. The integrator should mark the D-78 point superseded.
3. **B-03 on Result too.** The triage named the card; FE and UX applied the same soft rule on the first-run Result,
   because a "Tight"/"Not reachable" verdict and an options link there would bring back the same week-one swing.
   Tester agreed; `goal-fit.spec.ts` and `exam-date.spec.ts` now assert the soft Result and soft Progress card, and a
   new journey checks the full card and the two-step move after 5 study days.
4. **The soft card has no state word.** UX: a state word is advice; the triage's "only the soft text" is read
   literally. SME agreed.
5. **M-09 threshold = 20.** UX set it to the 20 answers of the M2 stop, so the Stats threshold and the plan agree.
   Calibration owner to check shrinkage on low counts post-v1 (triage section 4).
6. **Files outside the P-COPY list, string-only.** `tests/ui/i18n-dates.test.ts` (the IT `behind` sentence),
   `tests/e2e/flows.ts` (`result()` headline regex, m-06) and `tests/e2e/fit.spec.ts` (the same-topic label, m-08).
   Each follows a string this package owns; no logic changed.
7. **Left for others.** `word.hintSave` wiring in `Session.tsx` (P-SESSION or the integrator; listed in the contract).
   M-11 restore part is P-ENGINE's. M-05 facade part is P-ENGINE's.
8. **Undo label.** "Annulla" is taken by Cancel in the confirm row; the IT Undo is "Annulla la modifica" so the two
   are never read as the same control. UX accepted.

## Checks

- `npm run typecheck`, `npm run lint`: clean. `node tools/check-i18n.mjs --strict`: 822 keys, 0 errors, 0 warnings.
- `npm test`: 55 files, 887 passed, 8 skipped. Vitest reported one "Timeout calling onTaskUpdate" worker RPC error
  under machine load (load average about 28); no test failed. No engine change, so the calibration gates were not run.
- e2e on an own `vite preview` (port 4397, `PW_LOCAL=1 PW_BASE_URL=…`): `mock`, `stats`, `goal-fit`, `exam-date`,
  `first-run`, `first-run-back` all green (15 tests). `fit.spec.ts` (touched for the label): 3 of 3 green; its
  "largest text 1024x640" case failed once under load on the card-readable scroll check and passed alone on rerun.

## Release notes (draft)

- EN: The goal card no longer gives advice in the first days: until 5 study days it says the estimate is a first
  guess. Moving the exam date now asks first and can be undone. Mocks offered by the plan are no longer called early.
  Mistakes and Stats say how many due mistakes today's plan includes. Clearer wording on the Result, the mock debrief,
  the trap-word goal and Stats; larger text can be chosen during setup; Help explains a retake.
- IT: Nei primi giorni la scheda dell'obiettivo non dà più consigli: fino a 5 giorni di studio dice che la stima è una
  prima stima. Spostare la data dell'esame ora chiede conferma e si può annullare. Le simulazioni proposte dal piano non
  sono più dette "presto". Errori e Statistiche dicono quanti errori da ripassare include il piano di oggi. Testi più
  chiari su Risultato, riepilogo della simulazione, obiettivo delle parole trappola e Statistiche; il testo più grande
  si sceglie già all'inizio; l'Aiuto spiega cosa fare dopo un esame non superato.

## UI-SPEC lines (for the integrator)

- 5.3 Result: under 5 study days the goal line is `first-run.result.goalFirstGuess`, no state, no options link.
- 5.4 Today / 5.10 Progress goal card: soft first-guess card; two-step move with Cancel; moved note with Undo and OK,
  focus on the note text, both changes announced.
- 5.8 Mock: statement 1 takes focus; hand-in dialog status line; confirm screen hides "early" for a plan step and
  "English meanings" in IT. Debrief: baseline line for the first plan mock; topic and rules lines need 2 errors.
- 5.9 Errori and 5.14 Stats: plan-share line; Stats from the first answer day; topics under 20 own answers "Too few".
- 5.1 Welcome: bilingual current marker. 5.2 Setup: Larger text. 5.12 Help: retake section.
