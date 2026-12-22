# D-13 audit of the Italian Perché, part 15

## Scope

- `content/quiz.json` rows 4500..4799 (0-based), only `checked=1`: 297 rows (296 distinct qids, `aeaa97ed0b` appears twice, rows 4629 and 4635).
- Chapters 12 (rows 4500..4719) and 13 (rows 4720..4799).
- Text audited: `content/lang/it/why.json[qid]`. Every entry was read against its statement and answer, not a sample.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear, or explains a different statement) | 3 |
| C (style only, not fixed) | 1 noted |
| Fixes written to `fix-15.json` | 3 |

## Figure rows

110 rows with a figure, 23 distinct figures. For each one the `index.json` entry (it/en alt, mustShow) was read and the SVG was rendered and looked at:
502, 536, 554, 558, 550, 511, 570, 601, 572, 599, 552, 41, 44, 47, 676, 642, 608, 615, 618, 662, 659, 640, 632.

For the eight priority figures of chapter 13 the order of passage was worked out again from the drawing (arm of origin, path, who is on whose right) and compared with every Perché:

| Figure | Order found | Perché texts agree |
|---|---|---|
| 642 | tram, A to the centre, O, M, then A completes the turn | yes (1 B, see below) |
| 608 | B, H, C | yes |
| 615 | R, A, C | yes |
| 618 | L, C, H | yes |
| 662 | A, E, B | yes |
| 659 | R, A, C | yes |
| 640 | R, D, B | yes |
| 632 | D, P, B, N | yes (1 B, see below) |

## Class A

None.

## Class B (fixed)

1. `206f3d3ee3` (row 4613, FALSO) "Il conducente che può effettuare l'inversione di marcia ... deve accertarsi se la linea di mezzeria è continua"
   - Old: "Perché la cosa da controllare è che la manovra sia sicura: buona visibilità, nessun divieto e precedenza a tutti. La frase non descrive questa regola."
   - New: "Perché con la linea di mezzeria continua l'inversione di marcia non si può fare. La frase parla di chi può già fare la manovra: lui deve controllare visibilità e traffico e dare la precedenza a tutti."
   - Reason: the old second sentence ("La frase non descrive questa regola") does not tell the learner why the statement is false.

2. `ab453192ee` (row 4726, fig 642, FALSO) "il veicolo A nello svoltare a sinistra ha la destra libera"
   - Old: "Perché A, per svoltare a sinistra, deve dare la precedenza al tram e anche a M, che arriva di fronte. Quindi non ha la strada libera."
   - New: "Perché A, svoltando a sinistra, deve dare la precedenza al tram e a M, che arrivano di fronte. Durante la svolta li trova alla sua destra, quindi non ha la destra libera."
   - Reason: the statement is about "la destra libera", the old text concluded on "la strada libera" and did not link the oncoming vehicles to A's right side.

3. `276a9ace46` (row 4791, fig 632, VERO) "il veicolo D passa prima degli altri veicoli"
   - Old: "Perché D non deve aspettare nessuno alla sua destra. Passa prima degli altri veicoli."
   - New: "Perché D svolta a destra e non taglia la strada a nessun altro veicolo. Per questo passa prima degli altri."
   - Reason: in the figure N comes from D's right, so "nessuno alla sua destra" confuses a learner who looks at the drawing. D goes first because it turns right and crosses nobody's path.

## Class C (not fixed)

- `be7cbc74a3` (row 4678): says only that 4 points is the wrong number. Correct, but it would teach more if it gave the right number. Left as is, the value should be confirmed against the points table before it is written.

## Notes for the Tester (outside this task's files)

- Fig 640: in my ImageMagick render the black car L appears at the top arm, while `index.json` says "L already leaving on the right arm". This may be only the renderer handling a transform. No Perché in scope mentions L, so no text is affected. Worth one look in a browser.

## Verification

Second SME pass on rows 4500..4799.

### How the figures were seen

- The SVG source of all 23 figures was read (coordinates, rotation of each vehicle, start and end of each path), with the entry in `content/fig/index.json`.
- Each SVG was also rendered with ImageMagick. That renderer misplaces vehicles drawn inside nested transforms (642, 640, 632, 662, 659), so for those five the positions were taken from the source and only roads and paths from the render.
- Fig 640, the first auditor's note: in the source L sits at x 288..356 on the lower lane of the right arm, past the junction, heading east. `index.json` is right; the top-arm position is a renderer fault.

### Fixes re-checked: 3, wrong: 1

| qid | Result |
|---|---|
| `206f3d3ee3` (row 4613, FALSO) | Correct. With a continuous centre line the manoeuvre is not allowed, so a driver who "può" do it has nothing to check there. Agrees with the answer. Unchanged. |
| `ab453192ee` (row 4726, fig 642, FALSO) | Correct. In the drawing A comes from the left and turns left to the top; tram T and motorcycle M both come from the right, so they are oncoming and end up on A's right during the turn. Unchanged. |
| `276a9ace46` (row 4791, fig 632, VERO) | Corrected. The fix said D "non taglia la strada a nessun altro veicolo". In the drawing D's path joins P's path in the right arm, so a learner sees two arrows meet. D still goes first: N is on D's right but D turns right and does not cross N; P has D on its right and waits. New text: "Perché D svolta a destra e non attraversa la strada di N, che arriva dalla sua destra. P ha D alla sua destra e deve aspettarlo. Per questo D passa prima degli altri." |

### Unchanged entries checked for Class A: 108 figure rows + 12 others, misses: 0

All 297 in-scope Why were read once against statement and answer. Checked point by point:

- All 108 unchanged figure rows (the 110 checked figure rows less the 2 fixed; row 4510 is unchecked and has no Why).

| Fig. | Point checked against the drawing | Result |
|---|---|---|
| 502, 536, 550, 552 | lanes per direction, centre line | Why match (one lane per direction in 502 and 536; 2 + 2 in 550; 3 + 3 in 552) |
| 554 | three lanes C, B, A, two dashed lines | Why follow each statement (two-way in 4502, 4503; one-way in 4548) |
| 558 | two carriageways, green median | 4509 holds |
| 511 | cycle lanes with yellow lines on both sides | 4514 holds |
| 570 | lane lines dashed, then continuous before the stop line | 4526 holds |
| 572 | car in the middle lane between continuous lines | 4532, 4535 hold |
| 601, 599 | paths leave the centre on the right (601) or go round it (599) | 4529, 4537, 4533 hold |
| 41, 44, 47 | STOP; triangle with X; triangle with thick road and thin side roads | 4563, 4564, 4568 hold |
| 676 | E and S nose-in in slanted bays beside a two-way road | 4661..4667 hold |
| 642 | O from the top straight; M and tram from the right going left; A from the left turning left | "A dalla destra di O", "O dalla destra di M", "M dalla sinistra di O", "M di fronte ad A" all true. Order tram, A to the centre, O, M, A |
| 608 | B from the right straight, C from the left straight, H from the side road turning left | B has no arm on its right; B is on H's right; H is on C's right. B, H, C |
| 615 | R from the top to the lower-left road, A from the right to the left, C from the lower-left to the top | R is on A's right, A is on C's right. R, A, C |
| 618 | L from the left straight, C from the upper slanted arm turning left, H from the right turning left | L is on C's right, C is on H's right. L, C, H |
| 662 | A from the left to the top, E from the top and B from the right to the lower-left arm | A is on E's right, E is on B's right. A, E, B |
| 659 | R from the right, A from the lower-right arm, C from the lower-left arm | R is on A's right, A is on C's right. R, A, C |
| 640 | R from the right, D from the bottom, B from the left, L already out | R is on D's right, D is on B's right. R, D, B |
| 632 | B from the upper arm to the lower arm, P from the left straight, N from the right straight, D from the lower arm turning right | D is on P's right, P is on B's right, B is on N's right. D, P, B, N |

- 12 statements without a figure, across the range: rows 4508, 4545, 4556, 4567, 4587, 4612, 4624, 4634, 4638, 4678, 4693, 4705. Rules checked: keep right in a bend also on a one-way road; parallel lines need two lanes per direction and a regulated junction or heavy traffic; one carriageway is enough; a left turn gives way by the normal rules, not to all; overtaking is allowed at a junction with lights; no U-turn in a bend; at a roundabout give way to the left only with the DARE PRECEDENZA sign; overtaking in the ring on the left only; STOP always means stop; the points for stopping without signalling are not 4 (2 in the table); mirrors are for manoeuvres; the left mirror alters distance.

No Why contradicts its answer or misdescribes its figure. New Class A: 0.

### Notes (not Class A, not fixed)

- `8c42987d87` (row 4788, fig 632) and `c7ecd319e4` (row 4789): "ogni veicolo dà la precedenza a chi è alla sua destra" is loose for this drawing, because D has N on its right and still goes first (it turns right). The order given is correct. Class C; a later pass could add "D svolta a destra e non incrocia N".
- `05777560c8` (row 4742, fig 615): "C deve aspettare sia R sia A, secondo la precedenza a destra". Only A is on C's right; C waits for R because A does. The conclusion is correct. Class C.
- `be7cbc74a3` (row 4678): agree with the first auditor, left as is.

### Counts

| | Count |
|---|---|
| Fixes re-checked | 3 |
| Fixes wrong, corrected in `fix-15.json` | 1 |
| Unchanged entries checked point by point | 120 |
| New Class A | 0 |
| Fixes in `fix-15.json` after this pass | 3 |
