# DEF-28 English Why audit, part 17

Scope: quiz.json rows 5100..5399 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 296 |
| Unchecked, skipped | 4 (rows 5187, 5317, 5340, 5395) |
| Figure rows | 36 (6 figures, each opened: index.json entry and SVG: 660, 644, 606, 634, 661, 84) |
| Class A | 7 |
| Class B | 6 |
| Fixes written to fix-17.json | 13 |

No figure defects found: every SVG matches its index.json entry and the statements that use it.

Notes:

- qid ba555edf55 appears twice in range (rows 5352 and 5372, same statement); its text is correct.
- Five Class A entries share one pattern: the text claimed a "free right side" or "on its right" that the figure does not show. In figures 644, 606 and 634 the first vehicle goes first because it turns right and crosses no path, not because its right is empty.

## Class A

### e2593a417a (row 5102, figure 660, answer FALSO)

- Statement: Nell'incrocio rappresentato in figura il veicolo B ha la precedenza sul veicolo D
- Old: D is on B's right, so D has priority over B, not the reverse.
- New: B turns left across the path of D, which comes from the opposite side and ends up on B's right, so D has priority over B, not the reverse.
- Reason: Old text said D is on B's right. In figure 660 D arrives from the east facing B (from the west); it is B's left turn that puts D on its right.

### f37ceaf3cf (row 5104, figure 644, answer VERO)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo P può passare per primo
- Old: P has a free right side, so it may go first.
- New: L is on P's right, but P turns right and never crosses L's path. P has to wait for nobody, so it may go first.
- Reason: Old text said P has a free right side. In figure 644 P comes from the south and L from the east, so L is on P's right; P goes first because its right turn crosses no path.

### a9ab8cb32b (row 5113, figure 606, answer VERO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura il veicolo E transita per primo
- Old: E has a free right side, so it goes first.
- New: E turns right into the side road and crosses nobody's path, so it goes first. C, turning left, gives way to the oncoming E.
- Reason: Old text said E has a free right side. In figure 606 the side road with M is on E's right; E goes first because its right turn crosses no path.

### 4eeb5803e3 (row 5119, figure 634, answer VERO)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo A passa per primo
- Old: A has a free right side, so it goes first.
- New: A turns right and crosses nobody's path, so it goes first. Lorry C has A on its right and must wait.
- Reason: Old text said A has a free right side. In figure 634 L's arm is on A's right; A goes first because its right turn into that arm crosses no path.

### bc33c773a7 (row 5121, figure 634, answer VERO)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo L passa per ultimo
- Old: L has the others on its right and goes last.
- New: L turns left across the oncoming lorry C, so it waits for C. C in turn waits for A on its right, so L goes last.
- Reason: Old text said L has the others on its right. In figure 634 A is on L's left and C is oncoming; L is last because its left turn yields to C.

### cc6ad56b7c (row 5206, no figure, answer FALSO)

- Statement: E' consentito il sorpasso di veicoli fermi ai passaggi a livello senza barriere se il treno è distante
- Old: Overtaking vehicles stopped at a level crossing is forbidden when it needs the opposite side; the train being far does not change this.
- New: Overtaking at or near a level crossing without barriers is forbidden, unless traffic lights control it. The train being far away changes nothing.
- Reason: Old text used the rule for queues at crossings (ban only when the opposite side is needed). At a crossing without barriers the ban is general (art. 148 c. 13).

### 17b6dbb504 (row 5207, no figure, answer FALSO)

- Statement: E' consentito il sorpasso di veicoli in lento movimento ai passaggi a livello senza barriere se il treno è distante
- Old: Same rule: you cannot pass slow vehicles at a level crossing using the opposite side, however far the train is.
- New: Overtaking at or near a level crossing without barriers is forbidden, slow vehicles included, however far the train is.
- Reason: Same wrong rule as cc6ad56b7c: the ban at a crossing without barriers does not depend on using the opposite side.

## Class B

### c81e9dc4f8 (row 5122, figure 634, answer VERO)

- Statement: Giungendo all'incrocio rappresentato in figura i veicoli devono passare nel seguente ordine: A, C, L
- Old: The right-hand rule gives A, C, L, as each vehicle yields to the one on its right (right-hand rule).
- New: A turns right and goes first, C gives way to A on its right, and L, turning left, gives way to the oncoming C: A, C, L.
- Reason: Old text repeated 'right-hand rule' twice in one sentence.

### be5c28a8de (row 5130, figure 661, answer VERO)

- Statement: Nell'incrocio rappresentato in figura i veicoli disimpegnano l'incrocio nel seguente ordine: E, C, L
- Old: The right-hand rule gives E, C, L, as each vehicle yields to the one on its right (right-hand rule).
- New: E has nobody on its right, C gives way to E on its right, and L gives way to C on its right: E, C, L.
- Reason: Old text repeated 'right-hand rule' twice in one sentence.

### 8833dd7337 (row 5220, no figure, answer FALSO)

- Statement: E' consentito il sorpasso a destra dei motocicli se vi è spazio sufficiente
- Old: Overtaking is normally on the left; passing a motorcycle on the right is not the general rule.
- New: Motorcycles are overtaken on the left like any other vehicle; having enough room on the right does not allow passing there.
- Reason: Old text ('not the general rule') did not say that it is forbidden.

### e19044e9ea (row 5335, no figure, answer FALSO)

- Statement: Durante la fermata il conducente, se si allontana, deve lasciare il veicolo con il motore acceso
- Old: The engine must be switched off if you leave the vehicle.
- New: During a 'fermata' the driver must stay with the vehicle, and a vehicle is never left with the engine running.
- Reason: Old text suggested the driver may leave during a 'fermata'.

### 3df39a2b8b (row 5379, no figure, answer VERO)

- Statement: Durante la sosta è opportuno che il conducente azioni il freno di stazionamento ed inserisca il rapporto più basso del cambio di velocità
- Old: Handbrake and a low gear (or first) help to keep the vehicle still.
- New: The parking brake plus the lowest gear keep the vehicle from rolling.
- Reason: Old text 'a low gear (or first)' was unclear.

### 7d1aa84e46 (row 5385, no figure, answer FALSO)

- Statement: Durante la sosta il conducente che lascia il veicolo su strada in salita, deve avere cura di inserire la quarta marcia
- Old: On an uphill road you use first gear (or reverse), not fourth.
- New: On an uphill road you leave first gear engaged, not fourth: the lowest gear holds the vehicle best.
- Reason: Old text added '(or reverse)', which is for downhill and confuses the uphill case.

## Verification

Second SME pass. All 300 rows were read again against statement and answer key. Each of the six figures was opened again: the SVG source (vehicle positions, headings, path ends) and a browser render, next to its entry in `content/fig/index.json`.

### Fixes re-checked: 13, wrong: 0

All 13 new texts agree with the statement, the answer key and the figure. `fix-17.json` is unchanged.

- `e2593a417a` (fig 660, FALSO): holds. B drives east and turns left to the north arm; D comes from the east going straight west. B's turn crosses D's path, so B waits.
- `f37ceaf3cf` (fig 644, VERO): holds. P comes from the south and turns right into the east arm; L comes from the east, so L is on P's right, but their paths do not cross. D (on P's left) and B (turning left) both wait for P.
- `a9ab8cb32b` (fig 606, VERO): holds. E turns right into the side road; M leaves the side road turning left and crosses the main road beyond E's turn; C turns left across E's lane.
- `4eeb5803e3` (fig 634, VERO): holds. A turns right into the lower-right arm; lorry C, heading for the same arm, has A's arm on its right.
- `bc33c773a7` (fig 634, VERO): holds. L's left turn crosses C's straight path; A is on L's left and the arm on L's right is empty.
- `c81e9dc4f8` (fig 634, VERO) and `be5c28a8de` (fig 661, VERO): hold. In 661 E (from the north) has the empty west arm on its right, C (from the east) has E on its right, L (from the lower-right arm) has C on its right and crosses its path.
- `cc6ad56b7c`, `17b6dbb504` (FALSO): hold. The ban at a level crossing without barriers is general, except with traffic lights; this agrees with row 5187 (`0cd88136f4`, VERO) and does not clash with rows 5178 and 5179, which state the separate rule on queues.
- `8833dd7337` (FALSO), `e19044e9ea` (FALSO), `3df39a2b8b` (VERO), `7d1aa84e46` (FALSO): hold. `e19044e9ea` agrees with rows 5330 and 5333 (the driver stays present during a 'fermata').

### Unchanged entries checked: 40, Class A found: 0

The 40 below were checked point by point. They include all 29 unchanged figure rows, so every figure row of the part is covered, and 11 rows without figure chosen where a rule is easy to state the wrong way round.

| Fig | qids | Checked against the SVG |
|---|---|---|
| 660 | 7966c74f9c, 75dde6f855, 85229a7e2e | H from the north turns right to the west, D from the east straight west, B from the west turns left to the north; order H, D, B |
| 644 | 7c7239c7d8, c75e9f4b0f, 039259a320, 87b3b28f34, 8d43f42d39, fc0d072cf6, 9fa99a34f3, e050a1b144 | P south turning right, D west straight, B north turning left, L east straight; D has P on its right, B has D, L has B; order P, D, B, L |
| 606 | 913a750d28, a149564d54, 8cb6a03b4d, 17afe65e6a, 9d81c3aa4f | E turns right into the side road, C turns left into it, M leaves it turning left; M has C on its right; order E, C, M |
| 634 | 391a129a66, 0f983369d5, c9668a60c7, b2b2c7ab5f, c29d211912 | lorry C upper-left arm straight, A lower-left arm turning right, L lower-right arm turning left, upper-right arm empty; order A, C, L |
| 661 | 2a5fa43730, 8007d9bd72, 1d04682416, 91149adb9a, 533f5b3ae5, 20bd972bc0, 20e3c7fea4 | E north, C east, both into the lower-left arm; L from the lower-right arm to the north; order E, C, L |
| 84 | 50364c4c5f | blue disc, red ring, one red diagonal bar, no panel: no parking, stopping still allowed |

Rows without figure: `b896f2c086`, `4eeadca5f0` (queues at level crossings, VERO), `2c4995f176` (junction with lights, VERO), `e5f392ffc0` (junction, nobody from the right, FALSO), `7b12966ded` (broken line beside a continuous one, FALSO), `6e3c906f7b` (overtaking on the right, one-way road, FALSO), `0883bca99e` (leaving during a 'fermata', FALSO), `30e64145a5` (market and loading areas, FALSO), `68ded82197` (fuel stations, FALSO), `a5e65ef4eb` (second row, FALSO), `c8392e40b6` (side lights at night, FALSO). Each text gives the right rule and the right polarity.

Notes, no fix added:

- `87b3b28f34` (fig 644), `a149564d54` (fig 606) and `c9668a60c7` (fig 634) explain the order with the right-hand rule alone. In each figure the first vehicle has another one on its right and goes first only because its right turn crosses no path, and L in 634 gives way because it turns left. The texts state the right order and no wrong fact about the figure, so they are not Class A. They are thin; reword them like `c81e9dc4f8` if the part is touched again.
- `85229a7e2e` (fig 660, FALSO): the paths of H and B do not cross in the figure, but the answer key says they do not pass together; the text follows the key (H first, B last).

### Final counts

| | count |
|---|---|
| Rows checked by the first auditor | 296 |
| Class A | 7 |
| Class B | 6 |
| Fixes in fix-17.json | 13 |
| Wrong fixes | 0 |
| Class A missed | 0 |
