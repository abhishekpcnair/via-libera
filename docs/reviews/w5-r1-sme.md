# w5-r1 review: SME (v0.6 round 1: error review, same-rule card, booking, Italian and English wording)

Read at `6fc217b` (main): Track W `3d83056..74fd76a`, Track E `72f6f71..6fc217b`. Read against `docs/PLAN.md`,
`docs/stories/v0.6.md`, D-05, D-06, D-34, D-53 to D-58, `docs/reviews/parent-model-reuse.md` and the wave 4 reports.

Scope: code, strings and the bank. I read `src/app/api.ts`, `src/app/booking.ts`, `src/model/engine/select.ts`
(`errorReview`, `TUNE`), `goals.ts` (`bookingMocks`, `bookTheExam`), `src/ui/shared/SameRule.tsx`, `Session.tsx`,
`Debrief.tsx`, the new keys in `src/i18n/{en,it}.json`, `content/lang/it/notes.json`, and `docs/WINDOWS.md` (EN and IT).
I also ran a pairing check on `content/quiz.json` (below). This round has no screenshots. The card's fit and focus are
covered by `fit.spec.ts` and `verdict-focus.spec.ts` in the Track E run (35 of 35).

## Verdict

- **Blockers: none.** Nothing that ships on in v0.6.0 states a wrong exam fact or a wrong answer.
- Majors: 4. Two are on the same-rule card, which ships on (M1, M2), and should be fixed before the v0.6.0 tag. Two are on
  the sibling error review, which ships off (M3, M4). They must be fixed before `TUNE.errSiblings` may be turned on.
- Minors: 4.

## Rulings (the SME confirmations that D-55 to D-58 ask for)

| Item | Ruling |
|---|---|
| D-55 Debrief line, `en.json:158-159`, `it.json:158-159` | Confirmed as written. It shows only when n > 0, `_one` and `_other` are right, and "da giusta a sbagliata" is correct Italian. |
| D-55 / E1 M5 through `bookTheExam` | Confirmed. The D-05 bar is unchanged: E ≤ 1.8, range top ≤ 3.0, and the last 3 counted mocks, on 3 days, each with 2 errors or fewer. Blanks count as errors and abandoned mocks are left out (D-34). Old rows with n < 30 do not count. The mock confirm line ("30 statements, 20 minutes … 3 errors at most") still matches the exam. |
| D-56 heading "True, on the same rule" / "Vera, sulla stessa regola" | Confirmed, but only with M1 fixed. Without M1 the heading claims a link the card often does not have. |
| D-56 card as a reading, not a question | Confirmed. The card writes no event, never shows in the check or a mock, and VERO is shown in ink. |
| D-56 / E4 no same-day re-ask, `lastWrongDay` | Confirmed. A right answer on the miss day earns no closing credit, so D-06 closing is otherwise unchanged. |
| D-57 mode `'w'`, D-06 closing unchanged | Confirmed. |
| D-58 the two holds (`unseenDraw` off, `errStep` out of the gate runs) | Accepted. Booking stays on D-05, so holding the draw costs no exam rule. Freshness for booking (ruling #9) is still my entry to write, with the draw. |
| D-58 verdict `errSiblings` off | Accepted. See the note under M3. |
| D-57 reason sentence and the Debrief button | Wording is fine (one minor, m2). They do not ship while the flag is off. |

## Pairing check (evidence for M1)

For every checked FALSO statement, I paired it with each checked VERO statement of the same `chapter:sub` (the pool
`sameRuleFor` draws from), 44,387 pairs in all:

- 12 of 655 subtopics have fewer than 2 VERO statements, so no card is shown there. That is right.
- When the missed statement has a figure, the sibling has a different figure in 7% of pairs. The card shows the sibling's
  own figure, so this is fine.
- When the missed statement has no figure, **14% of the 19,100 pairs share no content word**. In broad subtopics this is
  the norm: "Psicologia traffico" 794 of 1,378 pairs, "Obbligo regolazione" 125 of 504, "Comportamento conducente" 88 of
  126, "Inquinamento strade" 131 of 165.
- Examples from a seeded sample:
  - Missed: "Salvo diversa segnalazione, il limite massimo di velocità nei centri abitati è di 60 km/h …" (FALSO).
    The card shows "La velocità deve essere diminuita in caso di forte vento laterale".
  - Missed: "Chi guida un veicolo deve usare il clacson nei centri abitati …" (FALSO). The card shows a statement about
    keeping right when turning right.

## Majors

### M1. The same-rule card often shows a statement on a different rule (ships on)

- **Where**: `src/app/api.ts:1033-1037` (`sameRuleFor`), heading `en.json:66` and `it.json:66`.
- **What**: the sibling is any VERO statement of the same ministry subtopic, drawn at random. Subtopics such as "Diminuzione
  velocita", "Guida veicolo" and "Psicologia traffico" hold many unrelated rules. One figureless pair in seven shares no
  content word.
- **Why it matters**: the card says "True, on the same rule" right under a wrong verdict. A learner who missed the 60 km/h
  item reads a crosswind rule and looks for the link. That teaches nothing, and it can suggest a link that does not exist.
  This is the low-literacy and weak-Italian persona's exact trap. A contrast that is not a contrast is worse than no card.
- **Fix**:
  - When the missed statement has a figure, prefer siblings with the same figure.
  - Otherwise rank by shared content words with the missed statement (any simple overlap measure on the Italian text,
    stop words out), and require at least one shared content word.
  - If no sibling qualifies, return null and show no card.
  - Add a unit test with the two examples above: today's pool must not produce the unrelated sibling.

### M2. The fallback pool can show the answer to one of the learner's open mistakes (ships on)

- **Where**: `src/app/api.ts:1035-1036`.
- **What**: when every VERO sibling has been seen or shown, `from = pool` takes any of them. That includes tracked, not
  closed mistakes, and items shown as a reading in the last 14 days.
- **Why it matters**: D-06 closing needs spaced, unaided right answers. A reading that hands the learner the answer to an
  open mistake a few days before it is due weakens that retrieval, and can help close it falsely. This is the same reason
  I vetoed the looser closing rules in the ruling. Showing the same reading again within 14 days adds nothing.
- **Fix**: in the fallback, leave out items with `tracked && !closed` and items in `shownMap()`. If nothing is left, return
  null. Add a unit test: with every sibling an open mistake, there is no card.

### M3. Error review rule card: in Italian, the title is the chapter's first note, often a different rule (ships off)

- **Where**: `src/app/api.ts:1567-1569` (`ruleCards`).
- **What**: `notes.rules.find((r) => r.ch.includes(c))` takes the first Italian note of the chapter. Every chapter has 2 to
  4 notes. Examples:
  - A miss on "Divieto sosta" (chapter 2) gets "Segnali di divieto · forma, divieto di transito, senso vietato".
  - A miss on "Curva pericolosa destra" (chapter 1, danger signs) gets "Passaggio a livello · che cosa trovi", because
    that note is shared by chapters 0 and 1 and comes first.
  - A miss on "Distanza sicurezza" (chapter 11) gets "Da km/h a metri al secondo".
  In English the title is the chapter name, which is less wrong but is not "the rule".
- **Also**: E6 asks for the note itself (`notes.it`) on the IT card. The card shows only the title plus up to 2 Why lines of
  the missed statements, so the "rule" is never stated.
- **Why it matters**: a heading that names the wrong rule above the learner's own error is a content error. This is my veto
  area. It does not ship today because the flag is off.
- **Fix**: map subtopics to notes explicitly (a `subs` list per note in `notes.json`, which I will write). When no note
  matches, use the subtopic's own name as the title, not the chapter's first note. Show the matched note's body, shortened
  to its plain-text lines, under the title.
- **Before the flag may be turned on**: this fix, plus my audit of the mapping.

### M4. Error review: the opposite-answer sibling is always first, so the order gives the answer away (ships off)

- **Where**: `src/model/engine/select.ts:461-467`.
- **What**: for each missed rule, `opp` (the sibling whose answer is the opposite of the missed one) is pushed first, so the
  first statement after every rule card always has the opposite answer. After two or three rules the learner can answer
  the first sibling from the pattern without reading it.
- **Why it matters**: the review is meant to make the learner read the rule again. A fixed pattern lets them guess instead,
  and it also skews the `'w'` updates the gate measures.
- **Fix**: keep the guarantee of at least one opposite answer, but shuffle the 3 picks before pushing them. Unit test: over
  1,000 seeds, the opposite sibling's position is not always 0.
- **Note on the verdict (D-58)**: the as-designed arm (after practice too) made true E worse on every persona, by +0.040 and
  +0.048. I accept the verdict as a statement about the simulator. The simulated learner learns a subtopic through θ and
  each item through its own memory. It may not credit transfer from siblings to the missed item at all, which is the effect
  the ruling borrowed from A. So "off" is right for v0.6. The v0.9 re-judgement should come after simulator fidelity (#13),
  with M3 and M4 fixed, so a no is not a fault of the design.

## Minors

- **m1** `en.json:158`, `it.json:158`: "Changed answers: 3, 0 from right to wrong." is correct but reads oddly. Optional
  change: drop the second clause when m = 0, for example "Changed answers: {count}." / "Risposte cambiate: {count}.". This
  needs a new key, so it is the PO's call and not a condition.
- **m2** `en.json:95`: "Same rules as your mistakes, new questions." The English app calls the items "statements" everywhere
  else ("10 statements from one topic", "Statement 3 of 30"). Use "new statements". The Italian "domande nuove" matches
  `it.json`'s use of "domanda" and stays.
- **m3** `api.ts:1025-1038`, D-56: a reading is not an answer, so the engine does not know the learner has seen the answer.
  If the same VERO statement is drawn as a new item 1 to 14 days later, its first answer is primed. One reading per wrong
  answer is small. A cheap fix: the plan treats `shownMap()` items as not new for 14 days (it already leaves them out on
  the same day). Not needed for v0.6.0.
- **m4** `docs/WINDOWS.md` (EN `## Updates`, IT `### Aggiornamenti`) quotes "A new version is ready.", "Update", "Not now",
  "Check for updates", "È pronta una nuova versione.", "Aggiorna", "Non ora" and "Cerca aggiornamenti". None of these keys
  exist yet: W3 and S0 are not on main, as W reports. Help's numbered steps (W5) are not written either. Under D-53 I must
  confirm those IT and EN strings before the v0.6.0 tag. I will review them when S0, W3 and W5 merge, and the doc must
  then quote the shipped strings. The Edge and SmartScreen wording quoted in WINDOWS.md ("Mantieni", "Mantieni comunque",
  "Windows ha protetto il PC", "Ulteriori informazioni", "Esegui comunque") is the Italian Windows and Edge wording.

## What I checked and found right

- Booking (`booking.ts`, `goals.ts:167-187`): `bookingMocks` keeps the order taken and leaves out abandoned mocks.
  `bookTheExam` counts only n ≥ 30, needs 3 distinct days, and keeps the D-05 limits. No booking rule uses `fresh` or
  `missedSubs` (D-56).
- `mockChange` (`api.ts:965-969`) compares the first and the final answer, so right to wrong to right counts as no change.
  This matches the Debrief sentence. Blanks give no change.
- The same-rule card only shows after a wrong answer in a practice session. It never shows after "Non lo so", or in the
  check or a mock (`api.ts:1243-1250`). The card's statement has `lang="it"`, and EN users get the sibling's own meaning.
- The sibling comes from the checked bank and is never the missed qid, never in the session, and never in today's plan.
- With the flag off, the Debrief keeps "Practise these N" and the re-ask (`Debrief.tsx:155`, `216`). With the flag on, it
  shows the review button only after errors and never after a review (`Session.tsx`).
- The 12 subtopics with fewer than 2 VERO statements show no card (null), which is right.

## Before the v0.6.0 tag (SME)

- [ ] M1 and M2 fixed, with their unit tests. Then I re-run the pairing check and confirm the D-56 heading.
- [ ] m4: I review the S0, W3 and W5 strings (IT and EN), and WINDOWS.md quotes the shipped text.
- [ ] My booking entry (ruling #9, amending D-05) is not due for v0.6. It comes with the unseen-first draw.

Before `TUNE.errSiblings` may be turned on (v0.9): M3 (with my subtopic-to-note mapping) and M4.
