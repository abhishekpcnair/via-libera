# D-13 audit of the Italian Why, part 16

## Scope

- content/quiz.json "q" rows 4800..5099 (0-based), only rows with checked=1: 299 rows (row 4950 is not checked and was skipped).
- Chapter 13, right-of-way at junctions. Every row in scope has a figure.
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 2 |
| C (style only, not fixed) | 0 |

Fixes written: 2 (fix-16.json).

## Figure rows checked

299 rows with a figure, 32 figures. For each figure the index.json entry (it/en alt, mustShow, note) and the SVG source (vehicle positions and headings, labels, dashed paths, give-way signs) were read. For every Why, each "arriva dalla destra / sinistra di X", "di fronte", "svolta a destra / sinistra", "destra libera", sign and passing-order claim was checked against the SVG geometry.

| Figure | Content seen in SVG | Result |
|---|---|---|
| 604 | exceptional vehicle D on the slanted road, A westbound, R eastbound; order R, D, A | consistent |
| 607 | tram T straight, P turns left into the side road, bus M leaves it turning left; T, P, M | consistent |
| 610 | tram T westbound, A (turns right) and C (turns left) from the top, L from the left turning left; T, L with A, C | consistent |
| 613 | tram T and truck A westbound, O southbound; T, O, A | consistent |
| 614 | A on the slanted road, R eastbound, T westbound turning left; R, A, T | consistent |
| 616 | T from the top, B eastbound, S westbound; B, T, S | consistent |
| 617 | N from the top turning left, R westbound, A northbound; N waits at the centre, R, A, N | consistent |
| 620 | B southbound, P from the left turning left, C from the right turning left, median; P, B, C | consistent |
| 631 | truck D southbound, trolleybus F from the right turning left, R eastbound; R, D, F | consistent |
| 632 | skewed junction, D turns right from the lower arm; D, P, B, N | consistent |
| 633 | give-way for A (right) and R (left), N from below turning left; N, A, R | consistent |
| 636 | tram T southbound, truck S from the right turning left, A eastbound; T, A, S | consistent |
| 637 | L westbound, D eastbound, A (turns left) and C (straight) side by side from below; L, C with A, D | consistent |
| 638 | B from the top turning left, R westbound, D (turns left) and N (straight) from below; B to the centre, R, D with N, B | consistent |
| 639 | tram T and truck C westbound, A southbound, B eastbound; T with B, A, C | consistent |
| 643 | H from the top turning right, D westbound, L eastbound, B from below turning left; H, D, B, L | consistent |
| 646 | truck C southbound, A westbound, D from the left turning right, H northbound, median; D, C, A, H | consistent |
| 647 | give-way for B (top) and O (slanted lower arm), L and H on the main road; L with H, B, O | consistent |
| 648 | tram T from the right turning left, G eastbound, give-way for B (top, turns left) and P (below, straight); T, G, P, B | consistent |
| 650 | truck N southbound, trolleybus R from the right turning left, E eastbound, L from below turning right; L, E, N, R | consistent |
| 651 | E (straight) and S (turns left) from the top, A from the right turning left, D from the left turning left, median; D, E, S, A | consistent |
| 652 | skewed junction, truck A, bus F, H turning right, L turning left; H, A, F, L | consistent, 1 B (wording) |
| 654 | main road bending left arm to top arm, give-way for A (right) and H (below); C, R, A, H | consistent |
| 655 | give-way signs for E (left) and R (right) only; A turns left, S straight, E straight, R turns left; S, A, E, R | consistent |
| 657 | R from the right and A from the lower-right arm into the lower-left arm, C out of it to the right; R, A, C | consistent |
| 660 | H from the top turning right, D westbound, B from the left turning left; H, D, B | consistent |
| 663 | R, B, D into the lower-left arm, T out of it to the east; R, B, D, T | consistent |
| 664 | S and B into the lower-left arm, L and D to the north; S, B, L, D | consistent |
| 665 | A west to north, E, V, H into the lower-left arm, C out of it to the east; A, E, V, H, C | consistent |
| 667 | C from the north-east arm into the east arm, A and P to the north; C, A, P | consistent |
| 668 | C and N to the south, S from the south-west to the north; S, N, C | consistent |
| 669 | six arms, L and A to the east, truck R and E to the west, C into the lower-left arm, C's path clear of R and E; C, A, L, R, E | consistent |

## Class A

None.

## Class B

### 9d4e47f3c9 (row 4979, figure 652, VERO)

- Statement: "Secondo le norme di precedenza nell'incrocio in figura il veicolo L deve transitare per ultimo"
- Old: "Perché L svolta a sinistra e deve dare la precedenza agli altri. Passa per ultimo, dopo H, A e F."
- New: "Perché L ha l'autobus F alla sua destra e deve aspettarlo. Inoltre svolta a sinistra e deve lasciar passare A, che arriva di fronte. H passa per primo, quindi L è l'ultimo."
- Reason: the old text reads as if turning left meant giving way to everyone, which is not the rule. The new text gives the real reasons seen in the figure (F on L's right, A oncoming and going straight into L's arm). Polarity was already right.

### e79d581101 (row 4974, figure 650, FALSO)

- Statement: "Nell'incrocio rappresentato nella figura il conducente del veicolo E ha la precedenza sui veicoli provenienti da destra e da sinistra"
- Old: "Perché alla destra di E c'è L, a cui E deve dare la precedenza. E ha la precedenza solo su N, che arriva da sinistra."
- New: "Perché alla destra di E c'è L, a cui E deve dare la precedenza. E ha la precedenza su N, che arriva da sinistra, ma non su L, che arriva da destra."
- Reason: "solo su N" is unclear, because E also passes before the trolleybus R (rows 4964, 4967). The new text keeps to the two sides named in the statement.

## Notes

- Several Whys say that a vehicle turning right "non incrocia nessuno" although another vehicle ends in the same arm (646 D and C, 643 H and D). The other vehicle is on the turning vehicle's left and gives way to it, so the order and the answer are right; left as is.
- No change to quiz.json, why.json, figures or index.json. Nothing committed.

## Verification

Second SME pass on rows 4800..5099.

### How the figures were seen

- All 32 SVGs were rendered to images (headless browser, 656 x 492 each) and looked at, not only read as source. For figure 665 the path coordinates were also read to check whether two paths cross.
- For each vehicle the heading, the arm on its right, the turn and any give-way sign were taken from the picture and compared with every Why of that figure.

### The 2 fixes

| qid | Row | Figure | Result |
|---|---|---|---|
| 9d4e47f3c9 | 4979 | 652 | Correct. L comes from the lower-right arm and turns left into the lower-left arm; bus F is in the arm on L's right; truck A comes from the opposite arm and goes straight; H turns right and passes first. Agrees with the answer VERO and the order H, A, F, L. |
| e79d581101 | 4974 | 650 | Correct. L is on E's right (E eastbound, L from below); N comes from E's left and waits for E. Agrees with the answer FALSO. |

Wrong fixes: 0. No fix changed.

### Unchanged entries checked

All 297 unchanged entries were read against the rendered figure (more than the 40 asked for; every figure row in the range). Checked in each: "destra libera", "arriva dalla destra / sinistra di X", "di fronte", turn direction, signs, tram priority, passing order, and polarity against the answer.

Class A found: 0.

Class B found: 2, both figure 665, fixes added to fix-16.json.

#### ba15fa6d5d (row 4884, figure 665, VERO) and 05084effa8 (row 4889, figure 665, VERO)

- Old 4884: "Perché ognuno dà la precedenza a chi viene da destra: E aspetta A, V aspetta E, H aspetta V e C aspetta H. Così comincia A."
- Old 4889: "Perché tutti gli altri hanno un veicolo alla loro destra: E ha A, V ha E, H ha V e C ha H. Per questo comincia A."
- Seen in the figure: A enters from the west and turns left to the north. C waits in the lower-left arm, which is the arm on A's right. The two paths do not cross (A's path stays above y=161 in the SVG, C's path stays below it until x=273, where A has already left).
- Reason: the old text lets the learner think A has nobody on its right. The picture shows C there, so the reason A starts is that its turn does not cross C. Same wording as the Whys of figure 669 (C and R, E). Polarity and order were already right.
- New 4884: "Perché A svolta a sinistra e non incrocia C, che arriva dalla sua destra, quindi passa per primo. Poi ognuno dà la precedenza a chi viene da destra: E aspetta A, V aspetta E, H aspetta V e C aspetta H."
- New 4889: "Perché A svolta a sinistra e non incrocia C, che arriva dalla sua destra. Tutti gli altri devono aspettare il veicolo alla loro destra: E ha A, V ha E, H ha V e C ha H. Per questo comincia A."

### Counts after verification

| Item | Count |
|---|---|
| Fixes re-checked | 2 |
| Wrong fixes corrected | 0 |
| Unchanged entries checked | 297 |
| New Class A | 0 |
| New Class B (fixed) | 2 |
| Class A total | 0 |
| Class B total | 4 (limit 6 in 300) |
| Fixes in fix-16.json | 4 |

### Notes

- Row 4871 (figure 610): the Why gives "svolta a sinistra" as the reason C is last. It is true in the figure and C also has L on its right; thin but not wrong, left as is.
- Row 4950 (figure 648) is not checked in quiz.json and has no Why in why.json; out of scope here, as in the first pass.
- The English Why for rows 4884 and 4889 has the same gap (it only cites the right-hand rule); for the English audit.
- No change to quiz.json, why.json, figures or index.json. Nothing committed.
