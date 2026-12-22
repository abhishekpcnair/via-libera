# D-13 audit of the Italian Why, part 17

## Scope

- content/quiz.json "q" rows 5100..5399 (0-based), only rows with checked=1: 296 rows (rows 5187, 5317, 5340, 5395 are not checked and were skipped).
- Chapters 13 (precedence at junctions, figure rows), 14 (overtaking), 15 (stopping, parking, before driving).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing. qid ba555edf55 appears twice (rows 5352 and 5372) with the same statement and answer.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 4 |
| B (unclear Italian, or explains another statement) | 2 |
| C (style only, not fixed) | 1 |

Fixes written: 6 (fix-17.json). No polarity error found; the four A entries are inexact rule or figure statements, the answer they support was already right.

## Figure rows checked

36 rows with a figure, 6 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and the vehicle positions, headings and paths compared with what the Why says.

| Figure | Rows | Content seen in SVG | Result |
|---|---|---|---|
| 660 | 5100-5103 | H from the top turns right to the west, D from the east straight west, B from the west turns left to the north across D | consistent, order H, D, B |
| 644 | 5104-5112 | P from the bottom turns right (east), D from the left straight east, B from the top turns left (east), L from the right straight west | consistent, order P, D, B, L |
| 606 | 5113-5118 | E from the left turns right into the slanted side road, C from the right turns left into it, M leaves it turning left | consistent, order E, C, M |
| 634 | 5119-5126 | lorry C from upper-left straight to lower-right, A from lower-left turns right into lower-right, L from lower-right turns left into lower-left; paths of A and L do not cross | 2 fixes (bc33c773a7, c9668a60c7) |
| 661 | 5127-5134 | E from the top and C from the east go to the lower-left arm, L from the lower-right arm goes north; L's path crosses C's only | 1 fix (1d04682416) |
| 84 | 5360 | blue disc, red ring, one red diagonal bar (no parking) | consistent ("una sola barra rossa") |

Note for the figure owner: the index.json note of figure 661 says L goes north "across both"; in the SVG L crosses only C's path. The order E, C, L and all answers hold either way.

## Class A

### bc33c773a7 (row 5121, VERO, figure 634)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo L passa per ultimo
- Old: Perché L svolta a sinistra e deve dare la precedenza ad A e a C. Per questo passa per ultimo.
- New: Perché L svolta a sinistra e deve dare la precedenza a C, che gli viene incontro e va dritto. C a sua volta aspetta A. Per questo L passa per ultimo.
- Reason: Fig. 634: the paths of L and A do not cross (A turns right into L's arm, L turns left into A's arm). L yields only to C (left turn against oncoming C); C yields to A on its right. The old text stated a yield L -> A that does not exist.

### c9668a60c7 (row 5124, FALSO, figure 634)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo L passa per primo
- Old: Perché L deve dare la precedenza agli altri due veicoli. Passa per ultimo, non per primo.
- New: Perché L svolta a sinistra e deve aspettare C, che a sua volta aspetta A. L passa per ultimo, non per primo.
- Reason: Fig. 634: same point; L does not owe precedence to A, it is last because it waits for C, which waits for A.

### 1d04682416 (row 5129, VERO, figure 661)

- Statement: Nell'incrocio rappresentato in figura il veicolo L deve attendere il transito dei veicoli E e C
- Old: Perché L attraversa la strada di E e di C e deve dare la precedenza a tutti e due. Per questo aspetta che passino.
- New: Perché L ha C alla sua destra e deve dargli la precedenza. C a sua volta aspetta E, che viene dalla sua destra. Per questo L passa dopo E e C.
- Reason: Fig. 661: in the SVG L's path (x=218, northbound) crosses only C's path; E's path stays at x<=176 and is never crossed. The old text said L crosses the road of both E and C.

### d91018217c (row 5319, VERO, figure -)

- Statement: L'arresto è l'interruzione della marcia del veicolo dovuta ad esigenze della circolazione, come ad esempio ad un semaforo rosso
- Old: Perché l'arresto è una sosta obbligata dal traffico. Il semaforo rosso è un esempio di arresto.
- New: Perché nell'arresto il veicolo si ferma per esigenze della circolazione, non per scelta del conducente. Il semaforo rosso è un esempio.
- Reason: The old text defined arresto as 'una sosta obbligata dal traffico'. Arresto, fermata and sosta are three distinct legal terms and this block of questions tests exactly that distinction; calling arresto a sosta is a wrong definition.

## Class B

### 062aef8d22 (row 5173, VERO, figure -)

- Statement: Il sorpasso è vietato in prossimità dei dossi su strade a due corsie a doppio senso di marcia
- Old: Perché sul dosso non si vede la strada dall'altra parte. Su una strada a doppio senso con due corsie il sorpasso è vietato.
- New: Perché sul dosso non si vede la strada dall'altra parte. Su una strada a doppio senso con due corsie, vicino al dosso il sorpasso è vietato.
- Reason: Second sentence read alone as a general overtaking ban on two-lane two-way roads.

### b04600f539 (row 5347, VERO, figure -)

- Statement: Fuori dai centri abitati e sulle strade urbane di scorrimento la fermata è vietata in prossimità dei dossi.
- Old: Perché vicino al dosso un veicolo fermo si vede tardi. Fuori città e sulle strade di scorrimento la fermata è vietata.
- New: Perché vicino al dosso un veicolo fermo si vede tardi. Fuori città e sulle strade di scorrimento la fermata è vietata anche vicino ai dossi.
- Reason: Second sentence read alone as a general ban on stopping outside towns.

## Class C (not fixed)

- 0f983369d5 (row 5123, figure 634): "Sono L e C che aspettano A" is loose (L waits for C, which waits for A) but true as an order statement.

## Verification

Second SME pass. Statement, answer, old and new Why were read for every fix; for figure rows the SVG source was opened and the positions, headings and dashed paths were worked out from the coordinates.

### Fixes re-checked: 6, wrong: 0

| qid | Row | Check | Result |
|---|---|---|---|
| bc33c773a7 | 5121 | Fig. 634: C heads from the upper-left arm to the lower-right arm, L leaves the lower-right arm and turns left into the lower-left arm, so C is oncoming and straight. L's path crosses C's near the centre (about 205,212 against 205,218). A's path stays below y=296 and never meets L's. A is on C's right. | fix correct |
| c9668a60c7 | 5124 | same figure, same chain L waits for C, C waits for A | fix correct |
| 1d04682416 | 5129 | Fig. 661: L runs from (269,210) to (218,74), E stays at x<=176, so L crosses C only. C comes from the east arm, which is on L's right; E comes from the north, on C's right. | fix correct |
| d91018217c | 5319 | arresto = stop caused by traffic needs; the new text no longer calls it a sosta | fix correct |
| 062aef8d22 | 5173 | the ban is now tied to the dosso | fix correct |
| b04600f539 | 5347 | the ban is now tied to the dosso | fix correct |

fix-17.json is unchanged by this pass.

### Unchanged entries checked for Class A misses: 45, new Class A: 0

- All 33 unchanged figure rows, with the SVG open:
  - 660 (5100-5103): H at the top heading south, right turn to the west; D westbound straight; B eastbound, left turn to the north, crossing D's path at about x=200. H is on D's right. Order H, D, B. Consistent.
  - 644 (5104-5112): P on B's oncoming side turning right, D on B's right, B on L's right, P on D's right. Order P, D, B, L. Consistent.
  - 606 (5113-5118): E eastbound in the lower lane turning right into the side road, C westbound turning left into it, M leaving it to the west; C is on M's right and gives way to oncoming E. Order E, C, M. Consistent.
  - 634 (5119, 5120, 5122, 5123, 5125, 5126): consistent. 0f983369d5 (5123) stays Class C as the auditor rated it: "L e C aspettano A" is true as an order.
  - 661 (5127, 5128, 5130-5134): E has nobody on its right (west arm empty), E is on C's right. Consistent.
  - 84 (5360): one red bar on blue, no parking only. Consistent.
- 12 rows without a figure, spread over chapters 14 and 15: 5162, 5183, 5197, 5227, 5245, 5246, 5279, 5301, 5353, 5373, 5383, 5393. Each Why agrees with the answer and the rule (art. 148, 157, 158).
- The remaining unchanged rows of the range were also read once for polarity against the answer key; none contradicts its answer.

### Notes

- The SVGs of 660 and 661 draw five arms (north, west, east, lower-left, lower-right) while index.json calls them a Y-junction. In 661 this matters for the wording "E non ha veicoli alla sua destra": the west arm is on E's right and is empty, so the Why holds.
- Confirmed the auditor's note on figure 661: the index.json note says L goes north "across both", the SVG shows L crossing only C. For the figure owner; no answer changes.
- Not Class A, left as is: 7b4bd6946f (5219) "Solo la linea continua vieta il sorpasso" is broader than the rule but supports the answer; 8e1c6b4e9b (5390) explains only the cycle-track half of the statement.
- Nothing committed. Only this section was added; quiz.json, why.json, figures and index.json were not touched.
