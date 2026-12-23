# w5-r3 review: SME (v0.6 round 3: same-rule card after D-60, booking, wording)

Read at `dde0ce2` (main), against round 2 (`w5-r2-sme.md`), D-56 to D-60, `docs/test-reports/v0.6-r2-fixes.md`,
`docs/PLAN.md`, `docs/reviews/parent-model-reuse.md`, the wave 4 reports and the Track W and Track E notes. New since
round 2: `src/model/sameRule.ts`, `api.ts` `sameRuleFor`, the two Italian Help strings, `docs/RELEASE-NOTES.md`, the
README lines and UI-SPEC 5.6 and 5.12 (EN, IT). I re-ran the pairing check on `content/quiz.json` with the shipped
`pickSameRule` and `contentStems` (script kept outside the repo).

## Verdict

- **Blockers: 0.** Round 2 B1 and B2 are closed (below).
- Majors: 1 (M1). Before the `v0.6.0` tag, not before `v0.6.0-rc.1`.
- Minors: 2.
- **D-56 heading confirmed**: "True, on the same rule" / "Vera, sulla stessa regola", with M1 fixed before `v0.6.0`.
  At `dde0ce2` the heading is true for about 96% of first cards; M1 is the rest.
- Round 2 M1 and m1 (`it.json:271`, `:317`) are fixed. The SmartScreen title on an Italian Windows is still for the
  Tester on the rc run (D-60 "Still open").
- Round 2 M2 is fixed: D-59 "Not changed" lists the SME majors in both languages.
- Booking: `booking.ts`, `goals.ts`, `select.ts` and `content/` did not change since round 2 (`git diff f5a4c68 dde0ce2`
  touches only `api.ts` and `sameRule.ts` in `src/model`, `src/app` and `content`). My round 2 booking ruling stands.

## Round 2 blockers

| Finding | Status | Evidence |
|---|---|---|
| B1: sibling on a different rule | **Closed** | `sameRule.ts:55-58`: same figure, or at least one shared content word, else no card. Both round 1 examples are unit tests (`tests/model/sameRule.test.ts:45-61`). Re-run: 3,320 of 3,485 checked FALSO statements get a first card; 1,980 of those share the figure, 1,295 have no figure and share a word, 45 have a figure and get a sibling with another figure or none. No card shares nothing. |
| B2: fallback shows open mistakes and recent readings | **Closed** | `sameRule.ts:91-97`: busy, shown and `tracked && !closed` are left out, with no fallback. Tests `sameRule.test.ts:112-135` and `tests/ui/sameRule.test.ts`. `api.ts:1048` passes the engine's own `st.items`, so "open" means what D-06 means. |

## Majors

### M1. One shared generic word still makes a "same rule" card, in about 4% of first cards and 5.5% of later ones

- **Where**: `src/model/sameRule.ts:13-23` (`SAME_RULE_STOP`) and `:58` (`if (!fig && shared === 0) continue`).
- **What**: the stop list drops function words and set phrases, but not the bank's predicate words. These carry the
  claim, not the rule: *indica, consentito, vietato, disposta, opportuno, bisogna, occorre, comporta, circolare,
  effettua, intende, azionare, usare, vuole, necessario, obbligo, tenere, possono, permette, presenza*. With the
  5-letter stems they also collide: "prest" joins *prestazioni*, *prestampati* and *prestare*; "propr" joins *proprio*
  and *proprietario*. In the re-run:
  - Of the 6,140 qualifying word-only sibling pairs, 2,827 share exactly one stem. The most frequent single stems are
    `veloc` 193, `massi` 139, `indic` 136, `vieta` 129, `dispo` 111, `dista` 106, `compo` 105, `conse` 99.
  - 125 of 3,320 first cards (3.8%) share only such predicate stems. In narrow subtopics this is harmless ("Caso
    pioggia", "Sospensione patente guida": every sibling there is on the rule). In broad or sign subtopics it is the
    round 1 fault again. Examples:
    - Missed (figure 130, "Termine prescrizione"): "Il pannello integrativo raffigurato (A) indica una strada chiusa al
      traffico". The card shows figure 957: "Il segnale raffigurato indica la fine dell'area destinata al parcheggio".
      The link is "indica": another sign, another rule.
    - Missed (figure 901, "Pannelli estensione"): the distance panel. The card shows panel 122 (length of the dangerous
      stretch). The link is "indica".
    - Missed ("Obblighi dopo incidente stradale"): "È consentito migliorare le prestazioni del proprio veicolo aumentando
      la cilindrata del motore". The card is about the insurance forms after a crash. The link is the "prest" and
      "propr" collisions.
  - Over repeated cards (each pick left out after it is shown, up to 6 per missed statement, as the 14-day rule does),
    837 of 15,137 cards (5.5%) rest only on predicate stems, and 204 show a figure other than the missed one on one
    shared stem or less. A learner who keeps missing in a sign subtopic meets these more, not less.
- **Why it matters**: the heading claims a link. On these cards the low-literacy and weak-Italian personas look for a
  rule that is not there, which is what round 1 M1 and round 2 B1 were about. It is not a blocker: the rate fell from
  14% of figureless pairs with no shared word to under 4% of first cards, and those are a different, weaker fault.
  But I confirm the heading only with it fixed before the `v0.6.0` tag.
- **Fix** (small, in `sameRule.ts`):
  - A list of predicate stems `P`: `indic`, `conse`, `vieta`, `dispo`, `oppor`, `bisog`, `occor`, `compo`, `circo`,
    `effet`, `inten`, `azion`, `usare`, `vuole`, `neces`, `obbli`, `tener`, `prest`, `propr`, `possi`, `perme`,
    `prese`. Keep `atten`, `veloc`, `massi`, `dista`, `sosta`: in this bank they name the rule.
  - A sibling qualifies when it has the same figure; or, with no figure on the missed statement, at least one shared
    stem not in `P`, or two shared stems of any kind; or, when the missed statement has a figure and the sibling
    another one, at least two shared stems not in `P`.
  - My estimate on the current bank: 3,219 of 3,485 FALSO statements keep a first card (now 3,320): 2,004 of 2,026 with
    a figure, 1,215 of 1,452 without. No card is the safe failure.
  - Unit tests: the three examples above give no card or a sibling on the rule; "Caso pioggia" still gets a card;
    the bank-wide test asserts the new rule.
  - D-60's line on content words (EN, IT) and UI-SPEC 5.6 gain one clause each. I re-run the check on the fix.

## Minors

- **m1** `src/app/api.ts:1019-1025` (`markShown`) prunes readings older than 14 days only when a new card is shown,
  and `sameRule.ts:92` leaves out every key still in the map. A reading of 20 days ago therefore still blocks its
  statement until the next card. This errs on the safe side; D-60 and UI-SPEC say "last 14 days". Either filter by
  age in `sameRuleFor` or let the doc say "at least 14 days".
- **m2** Some first cards repeat the missed text word for word with another figure (for example "E' obbligatorio dare la
  precedenza a destra e a sinistra in presenza del segnale in figura", FALSO for figure 44, VERO for figure 41). The
  pair is on the rule and is a good contrast, but only the figure differs. The card shows its own figure, so this is
  right. A note for the UX round: the card's figure must not be smaller than the statement's, or the difference is
  lost (`SameRule.tsx:14` passes `compact`). No change asked in v0.6.

## Wording checked

| Where | Ruling |
|---|---|
| `it.json:271` «Windows ha protetto il PC», `it.json:317` «Cerca aggiornamenti» | Confirmed (round 2 M1, m1) |
| `docs/RELEASE-NOTES.md:5-35` (EN, IT) | Confirmed. "never during a check, a practice block or a mock" and "never shows the answer to one of your open mistakes" match `updater.ts` and `sameRule.ts:94`. "Si aggiorna da sola" agrees with "app" |
| `README.md`, `README.it.md` Windows lines | Confirmed. «» in Italian, as in Help |
| UI-SPEC 5.6 and 5.12 (EN, IT) | Confirmed, with M1's clause to add |
| Round 2 m2 (About is reached through Settings), m3 (WINDOWS.md "once a day, at launch"), m4 (`en.json:95` "questions") | Still open, at the owners' pace. m4 ships off |

## Before the tags (SME)

`v0.6.0-rc.1`: nothing from me.

Before `v0.6.0`:
- [ ] M1 fixed with its tests. Then I re-run the pairing check, and the D-56 heading confirmation becomes final.
- [ ] Round 2 M1 (Italian SmartScreen title) confirmed by the Tester on the rc run.

Before `TUNE.errSiblings` may be turned on (v0.9): round 1 M3 and M4, as recorded in D-59.
