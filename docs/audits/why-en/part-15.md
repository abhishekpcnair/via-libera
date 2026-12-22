# DEF-28 English Why audit, part 15

Scope: quiz.json rows 4500..4799 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 297 |
| Unchecked, skipped | 3 (rows 4510, 4621, 4632) |
| Figure rows | 110 (23 figures, each opened: index.json entry and SVG) |
| Class A | 3 |
| Class B | 8 |
| Fixes written to fix-15.json | 11 |

Figures opened: 502, 536, 554, 558, 550, 511, 570, 601, 572, 599, 552, 41, 44, 47, 676, 642, 608, 615, 618, 662, 659, 640, 632. No figure defects found: every SVG matches its index.json entry and the statements that use it.

Note: qid aeaa97ed0b appears twice in the range (rows 4629 and 4635, same statement); its text is correct.

## Class A

### c041e1c5ec (row 4503, figure 554, answer FALSO)

- Statement: Quando una strada è a doppio senso di marcia con tre corsie, come in figura, i veicoli possono circolare per file parallele
- Old: On two-way roads, parallel queues are not allowed.
- New: With three lanes on a two-way road there is only one lane for each direction and the middle lane is for overtaking, so you cannot drive in parallel queues.
- Reason: Old text said parallel queues are not allowed on two-way roads. That is the wrong rule: they are allowed on a two-way road with at least two lanes per direction (figure 550, rows 4546 and 4552). The statement is false because figure 554 as a two-way road has one lane per direction plus the middle overtaking lane.

### 5ef390e607 (row 4722, figure 642, answer VERO)

- Statement: Nella situazione rappresentata in figura il veicolo O deve attendere il transito del tram e che il veicolo A si porti al centro
- Old: O must wait for the tram and for A to reach the centre, so the order is tram, A, then O.
- New: The tram goes first. A then moves to the centre and waits there, which leaves O's right free: O goes, then M, and A finishes its turn last.
- Reason: Old text gave the order tram, A, O, M, as if A cleared the junction before O and M. In figure 642 A turns left across the path of M and only moves to the centre; it completes the turn after M (see e42c5823e4: A gives way to M).

### 99a6e9d4be (row 4724, figure 642, answer VERO)

- Statement: Nella situazione rappresentata in figura il veicolo M deve attendere il transito del veicolo O
- Old: M has to wait for O: the order is tram, A, O, then M.
- New: O comes from M's right, so M waits for O. Order: tram, A moves to the centre, O, M, then A finishes its turn.
- Reason: Same wrong order (tram, A, O, M) as 5ef390e607; A finishes last, not second. Also added the reason M waits (O is on its right in figure 642).

## Class B

### 206f3d3ee3 (row 4613, no figure, answer FALSO)

- Statement: Il conducente che può effettuare l'inversione di marcia su una strada a doppio senso deve accertarsi se la linea di mezzeria è continua
- Old: A U-turn needs a safe, visible place and giving way to all; this wording is not the rule.
- New: The quiz counts this as false: the duties listed for a U-turn are to signal, give way to all vehicles and avoid danger; checking for a continuous centre line is not one of them.
- Reason: 'This wording is not the rule' did not tell the learner why the statement is false.

### 40610e889d (row 4634, no figure, answer FALSO)

- Statement: Quando un incrocio è regolato con rotatoria, i veicoli circolanti all'interno dell'anello possono sorpassare sia a destra che a sinistra
- Old: Overtaking in the ring on either side is not allowed.
- New: In the ring the normal rule applies: you overtake on the left only, never on the right.
- Reason: 'Overtaking on either side is not allowed' could be read as a ban on all overtaking; the false part is overtaking on the right.

### 50066ea156 (row 4703, no figure, answer VERO)

- Statement: Lo specchio retrovisore laterale sinistro deve essere regolato in modo da scorgere, nel suo terzo di destra, la coda del veicolo
- Old: The vehicle's rear shows in the right third of the left mirror to help place the mirror.
- New: Set the left mirror so that the tail of your own vehicle is just visible in its right-hand third; the rest of the mirror shows the road beside and behind you.
- Reason: 'To help place the mirror' was unclear.

### 7ce7473f9c (row 4725, figure 642, answer FALSO)

- Statement: Nella situazione rappresentata in figura il veicolo M attraversa l'incrocio insieme al tram
- Old: The tram goes first; M cannot cross together with it and must wait its turn.
- New: M has O on its right and must wait for O, so it cannot cross together with the tram.
- Reason: Old text said M 'must wait its turn' without saying for whom; M runs beside the tram in figure 642, so the reason is needed.

### 48da077c5d (row 4728, figure 642, answer FALSO)

- Statement: Nella situazione rappresentata in figura il veicolo O deve attendere che transitino tutti gli altri veicoli
- Old: O does not wait for all; M and later vehicles go after O.
- New: O waits only for the tram and for A to move to the centre; M goes after O, and A finishes its turn last.
- Reason: 'M and later vehicles go after O' was vague.

### 8c42987d87 (row 4788, figure 632, answer VERO)

- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura i veicoli passano nel seguente ordine: D, P, B, N
- Old: Order D, P, B, N: each vehicle yields to the one on its right (right-hand rule).
- New: D turns right and crosses nobody's path, so it goes first. Then each vehicle yields to the one on its right: P, B, N.
- Reason: The right-hand rule alone does not explain why D is first (N is on D's right in figure 632, a full circle of four vehicles); D starts because its right turn crosses no path.

### 276a9ace46 (row 4791, figure 632, answer VERO)

- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura il veicolo D passa prima degli altri veicoli
- Old: D goes first, as each vehicle yields to the one on its right (right-hand rule).
- New: D only turns right and does not cross the path of any other vehicle, so it goes first.
- Reason: Same as 8c42987d87: 'each vehicle yields to the one on its right' does not explain D going first.

### 2f1f5f0f56 (row 4796, figure 632, answer FALSO)

- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura i veicoli passano nel seguente ordine: P, B, N, D
- Old: D goes first, not P, as each vehicle yields to the one on its right (right-hand rule).
- New: D goes first, not last: it turns right without crossing anyone's path. The order is D, P, B, N.
- Reason: Same as 8c42987d87; old text also did not give the correct order.

## Verification

Second SME pass. Each row was re-read against the statement, the answer in `content/quiz.json` and, for figure rows, the SVG source and its entry in `content/fig/index.json`. SVGs were read element by element (positions, rotations and path end points), not rendered to pixels.

### Fixes re-checked: 11, wrong: 1
- `c041e1c5ec` (row 4503, figure 554, FALSO): correct. Figure 554 is three lanes C, B, A with two dashed lines; as a two-way road it has one lane per direction plus the middle lane, which agrees with row 4502.
- `5ef390e607`, `99a6e9d4be`, `7ce7473f9c`, `48da077c5d` (rows 4722, 4724, 4725, 4728, figure 642): correct. In the SVG O comes from the top going straight down, M and tram T come from the right going left, A comes from the left and turns left to the top. A is on O's right, O is on M's right, and A crosses M's path. Order: tram, A to the centre, O, M, A.
- `8c42987d87`, `276a9ace46`, `2f1f5f0f56` (rows 4788, 4791, 4796, figure 632): correct. D comes from the lower arm and turns right into the right arm; N is on D's right but D does not cross its path. P has D on its right, B has P, N has B. Order D, P, B, N.
- `40610e889d` (row 4634) and `50066ea156` (row 4703): correct, and in line with the Italian Why.
- `206f3d3ee3` (row 4613, FALSO): **wrong, corrected**. The fix said that checking for a continuous centre line is not one of the duties. A learner can read this as "a continuous centre line does not matter for a U-turn", which is against the rule (a continuous line may not be crossed) and against the Why of row 4621. The statement is false because it speaks of a driver who may already make the U-turn. New text: "A continuous centre line already rules the U-turn out. The statement is about a driver who may make it, so that check is not his duty: he must signal, give way to all vehicles and create no danger." Stays Class B.

### Unchanged entries checked for Class A: 141 recorded, misses: 2
- All 101 unchanged checked figure statements in scope (110 figure rows, less row 4510 unchecked and the 8 already fixed). Figures read:
  - 502, 536, 554, 558, 550, 511, 552: lane layouts match the index entries and the Whys (554 three lanes C, B, A; 550 two lanes per direction with a double solid centre line; 552 three per direction).
  - 570, 572: lane lines dashed then solid before the stop line; the car is in the middle lane of three in both.
  - 601, 599: left-turn paths leave the centre on the right (601) or go round it (599).
  - 41 STOP, 44 black X in a triangle, 47 thick road crossed by a thin one.
  - 676: E and S nose-in in slanted bays, rear to the road.
  - 608: B from the right straight, C from the left straight, H from the side road turning left; B, H, C.
  - 615: R from the top, A from the right, C from the lower-left arm; R, A, C.
  - 618: L from the left straight, C from the upper slanted arm, H from the right turning left; L, C, H.
  - 662: A from the left turns to the top, E from the top and B from the right go to the lower-left arm; A, E, B.
  - 659: R from the right, A from the lower-right arm, C from the lower-left arm; R, A, C.
  - 640: R from the right, D from the bottom, lorry B from the left, L leaving; R, D, B.
  - 642 and 632 as above.
- 40 statements without a figure: rows 4508, 4520, 4527, 4530, 4541, 4545, 4550, 4556, 4565, 4567, 4575, 4581, 4582, 4585, 4587, 4589, 4596, 4612, 4615, 4620, 4622, 4624, 4625, 4631, 4633, 4638, 4640, 4643, 4645, 4647, 4653, 4657, 4677, 4678, 4684, 4693, 4696, 4698, 4701, 4705. No Why contradicts its answer or the rule.
- The other unchanged entries in scope were also read against statement and answer.

### Missed Class A: 2 (both figure 642)

#### ab453192ee (row 4726, figure 642, answer FALSO)
- Statement: Nella situazione rappresentata in figura il veicolo A nello svoltare a sinistra ha la destra libera
- Old: A turning left has vehicles coming from its right, so its right is not free.
- New: A turns left across the path of the tram and M, which come from the opposite direction. During the turn they are on A's right, so its right is not free.
- Reason: Misdescribes the figure. Nothing comes from A's right (the lower arm is empty); the tram and M come from the opposite side. They are on A's right only during the turn, as the Italian Why says.

#### e42c5823e4 (row 4729, figure 642, answer FALSO)
- Statement: Nella situazione rappresentata in figura il veicolo A deve dare la precedenza al tram, ma non al veicolo M
- Old: A must give way to the tram and also to the vehicle coming from its right, so M too.
- New: A turns left across the path of M, which comes from the opposite direction, so A gives way to M as well as to the tram.
- Reason: Same misdescription: M comes from the opposite direction, not from A's right.

Note, not Class A: rows 4727 and 4730 (figure 642) say O waits for or gives way to "the tram and A". O does yield to A, which is on its right, but only until A reaches the centre. Left unchanged; could be tightened in a later pass.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 297 |
| Fixes re-checked | 11 |
| Fixes wrong or corrected | 1 |
| Unchanged entries checked | 141 recorded (all 286 read) |
| New Class A | 2 |
| New fixes added | 2 |
| Class A, final | 5 |
| Class B, final | 8 |
| Entries in `fix-15.json`, final | 13 |
