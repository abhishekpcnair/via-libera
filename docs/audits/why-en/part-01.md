# English Why audit (DEF-28), part 01

Scope: content/quiz.json rows 300..599 (0-based), checked=1 only. Text audited: content/lang/en/why.json (read-only). Fixes: docs/audits/why-en/fix-01.json.

## Counts

| Item | Count |
|---|---|
| Rows in range | 300 |
| Checked rows audited | 295 |
| Figure rows (figures 1, 2, 3, 901, 902) | 69 |
| Class A (contradicts answer, wrong rule, wrong figure detail) | 0 |
| Class B (unclear English or explains another statement) | 5 |
| Fixes written | 5 |

Unchecked rows skipped: 306, 358, 359, 442, 513.

## Class A

None. Every entry agrees with its VERO/FALSO answer and with the rule. All 69 figure rows were read against content/fig/index.json and the SVG: figure 1 two bumps (strada deformata), 2 single hump (dosso), 3 single dip (cunetta), 901 panel with arrows either side of "380 m" (length), 902 panel "320 m" without arrows (distance). The Why for 901 and 902 state length and distance the right way round.

## Class B

| Row | qid | Old | New | Reason |
|---|---|---|---|---|
| 308 | 298f40e44b | Over 50 cc an engine makes a two-wheeler a motorcycle. | A two-wheeler with an engine over 50 cc is a motorcycle. | Word order made the sentence hard to parse. |
| 327 | 916e4dfc04 | Not "any" motor vehicle: motor vehicles need at least four wheels, and quadricycles are excluded. | Not every vehicle with an engine: an 'autoveicolo' needs at least four wheels, and quadricycles are excluded. | Old text said motor vehicles are not 'any' motor vehicle, which reads as a contradiction in English. |
| 502 | 9582c45010 | The statement is not a rule; you slow down and take care, not stop for open doors. | No rule makes you stop because the school bus doors are still open; you may go on, slowly and with great care. | Old text was vague ('the statement is not a rule') and ungrammatical. |
| 545 | 0b4590b3d2 | It is a danger sign, not a sign of requirement. | It is a danger sign, not a regulatory ('prescrizione') sign. | 'Sign of requirement' is not plain English for 'segnale di prescrizione'. |
| 548 | ca8c945fd9 | This sign warns of deformed road, not a series of bumps; that has its own sign. | The two-bump profile stands for an uneven (deformed) surface, not a series of humps; a hump ('dosso') has its own single-hump sign. | Figure 1 shows two bumps, so 'not a series of bumps; that has its own sign' left the learner without the reason; there is no separate 'series of humps' sign. |

## Notes (no fix)

- Row 516 (8b2d41a02c): the Why says no fixed 2 m figure exists. Still correct, but the 2024 reform set 1.5 m for overtaking cyclists where the road allows; worth naming in a later pass.
- "Motor vehicle" is used throughout for "autoveicolo" (rows 318 to 328). Consistent, but it is narrower than the English term; a glossary line would help.
- "Bump" is used for "dosso" while fig/index.json says "hump". Both read fine; not changed.

## Verification

Second SME pass on rows 300..599. Nothing in fix-01.json was changed.

How the figures were seen: the SVG source of figures 1, 2, 3, 901 and 902 was read (path data and panel text), together with content/fig/index.json. The pictures were not rendered. Figure 1 has two peaks with a shallow valley between them, 2 one convex hump, 3 one concave dip, 901 the panel "380 m" with an up arrow on each side, 902 the panel "320 m" with no arrows.

### Fixes re-checked (5)

| Row | qid | Answer | Result |
|---|---|---|---|
| 308 | 298f40e44b | VERO | Correct. Agrees with the statement and with the Italian Why. |
| 327 | 916e4dfc04 | FALSO | Correct. Uses 'autoveicolo' where rows 318 to 328 say "motor vehicle"; clear enough, not changed. |
| 502 | 9582c45010 | FALSO | Correct. Same reason as the Italian Why: no ban on going on, but slow down and take care. |
| 545 | 0b4590b3d2 | FALSO | Correct. Figure 1 is a danger triangle. |
| 548 | ca8c945fd9 | FALSO | Correct against figure 1 (two bumps, strada deformata). It says "hump" for dosso where rows 551 to 583 say "bump"; a wording point only, not changed. |

Wrong fixes: 0.

### Unchanged entries checked

- All 67 unchanged figure rows (531 to 599 except 545 and 548), each against statement, answer and figure.
- The 223 unchanged non-figure rows were also read against statement and answer. Checked against the rule in detail (40): 300, 301, 304, 305, 311, 312, 317, 326, 329, 342, 344, 345, 349, 356, 375, 384, 386, 387, 397, 419, 431, 437, 443, 456, 459, 465, 478, 486, 500, 506, 508, 510, 516, 519, 523, 527, 398, 364, 374, 416.

Missed Class A: 0. Points looked at closely and found correct:

- 533 and 554: arrows on the panel mean length (380 m, VERO); no arrows mean distance (320 m, so "lungo 320 metri" is FALSO). Both Why say this the right way round.
- 567, 568, 569, 580, 582: the dosso rules (no U-turn, no stopping or parking, no overtaking on the uphill part of a two-lane two-way road) match the answers.
- 587 and 598: dip is down then up; up then down is the dosso.
- 300, 301, 304, 305: the 3.5 t limit for stripes and panels is stated the right way round.
- 516: still correct as written; the note above about 1.5 m for cyclists stands for a later pass.

### Final counts

| Item | Count |
|---|---|
| Checked rows audited | 295 |
| Class A | 0 |
| Class B | 5 |
| Entries in fix-01.json | 5 |
| Wrong fixes corrected | 0 |
| Missed Class A added | 0 |
