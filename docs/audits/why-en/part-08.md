# Why (English) audit, part 08

## Scope
- `content/quiz.json` rows 2400..2699 (0-based), only rows with checked=1: 296 statements (4 rows skipped, checked=0: 2609, 2635, 2646, 2671).
- Text audited: `content/lang/en/why.json`, read-only. Every entry in scope was read against its statement and answer, not a sample.
- Chapter 5 (250 rows) and the start of chapter 6 (50 rows): centre and edge lines, guide lines, direction arrows, traffic island, kerb marks, bus stop, pre-selection lanes, road inscriptions, zebra crossing, stop line, level-crossing marks, emergency lane, traffic lights, lane lights.

## Counts
| Class | Count |
|---|---|
| Checked | 296 |
| A (contradicts the answer or the rule, or misdescribes the figure) | 4 |
| B (unclear English, or explains a different statement) | 2 |

Fixes written to `fix-08.json`: 6.

## Figure rows checked
278 statements on 32 figures. The SVG source of each file in `content/fig/` was read element by element, with the alt and mustShow in `content/fig/index.json`. The figures were not rendered to pixels.

| Figure | Statements | What the SVG shows | Why agrees |
|---|---|---|---|
| 154 | 29 | vertical light, red top, yellow middle, green bottom | yes |
| 155 | 20 | three heads with red, yellow and green arrows: ahead, right, ahead+left | yes |
| 445 | 4 | yellow bay with wheelchair symbol, yellow hatched strip beside it | no, 1 fixed |
| 501 | 13 | single continuous white centre line | yes |
| 502 | 24 | two lanes, broken white centre line, white edge lines | yes |
| 505 | 2 | edge line broken across a side access | yes |
| 506 | 2 | lane lines continued as broken guide lines through the junction | yes |
| 509 | 14 | two parallel continuous white centre lines | yes |
| 512 | 1 | broken edge line of the main road across the mouth of the minor road | yes |
| 513 | 3 | edge line broken across a lay-by | yes |
| 515 | 1 | continuous stop line with STOP written before it | yes |
| 517 | 17 | six white zebra bars, no bicycle symbol, no island | yes |
| 528 | 2 | white 50 on the asphalt, nothing else | yes |
| 531 | 9 | continuous centre line, transverse stop line, cross with P and L | yes |
| 534 | 1 | five white transverse bands of decreasing width, travel arrows | yes |
| 535 | 5 | yellow and black chevron bands across the road | yes |
| 537 | 2 | acceleration lane with a broken line between it and the carriageway | yes |
| 543 | 7 | crossroads, four curved dashed white guide lines round the centre, no island | yes |
| 545 | 1 | zebra crossing with a yellow zigzag on the right before it | yes |
| 546 | 11 | yellow zigzag at both ends, yellow dashed line, BUS in yellow | yes |
| 547 | 13 | three lanes, white arrows left / straight / straight+right, continuous lane lines and stop line | yes |
| 553 | 7 | lanes C, B, A; dashed line C/B, continuous line B/A | yes |
| 563 | 14 | continuous transverse stop line across the right-hand lane, centre line continuous before it | yes |
| 564 | 6 | lanes A left only, B left or right, C right only, lines dashed then continuous | yes |
| 565 | 8 | continuous centre line, A left only, B straight+left, C straight+right | yes |
| 566 | 9 | double centre line, broken on the car's side, continuous on the other | no, 1 fixed |
| 567 | 9 | double centre line, continuous on the car's side, broken on the other | yes |
| 568 | 1 | two approach lanes, continuous stop line, car in the right lane | yes |
| 574 | 10 | three lanes with arrows straight+left / straight / straight+right, lines dashed then continuous, car in the left lane | no, 1 fixed |
| 595 | 12 | T-junction, hatched white island at the side-road mouth, continuous centre line, A westbound, C eastbound, B on the side road | yes |
| 596 | 6 | same T-junction as 595, no island, dashed centre line and guide curves | yes |
| 670 | 15 | yellow and black blocks on the vertical kerb face | yes |

## Class A
- `2afa65bcff` (row 2405, FALSO, figure 502): "La striscia bianca discontinua in figura nelle strade a senso unico è posta nei dossi, per dividere i due sensi di marcia"
  - Old: A broken line is not used at humps; there a continuous line forbids overtaking. And it does not separate directions on one-way roads.
  - New: A one-way road has only one direction, so there are no two directions to divide. On a one-way road the broken line only separates lanes.
  - Reason: Old text said a broken line is never used at humps. That is not the rule: on a one-way road the line stays broken at humps (overtaking there is allowed, row 2545), and on a two-way road it is broken on the downhill side (row 2467). The real error in the statement is the two directions on a one-way road.
- `c9053185bd` (row 2501, VERO, figure 574): "La corsia di destra rappresentata in figura consente al conducente di proseguire diritto o svoltare a destra"
  - Old: With no arrows painted, the right-hand lane is for going straight on or turning right; left turns use the left lane.
  - New: The arrow painted in the right-hand lane points straight on and to the right, so that lane is for going straight on or turning right.
  - Reason: Old text said "With no arrows painted". Figure 574 has an arrow in each lane (left: straight+left, middle: straight, right: straight+right).
- `471339d034` (row 2612, FALSO, figure 445): "Le strisce gialle in figura delimitano un'area di parcheggio riservata ai taxi"
  - Old: Yellow lines mean parking for disabled people, not taxis.
  - New: The wheelchair symbol shows the bay is reserved for disabled people. A taxi area is also yellow, but it carries the word TAXI.
  - Reason: Old text said yellow lines mean disabled parking, not taxis. Taxi bays are yellow too (row 2530); what tells them apart in figure 445 is the wheelchair symbol.
- `aa81904502` (row 2648, FALSO, figure 563): "La striscia trasversale continua in figura indica che è obbligatorio dare la precedenza ai veicoli provenienti sia da destra sia da sinistra"
  - Old: Giving way is shown by the broken line, not this one.
  - New: This line only marks where to stop, at a STOP sign, a red light or an officer's order. Who has priority is set by the sign or the light, not by the line. A give-way point is marked with a row of white triangles.
  - Reason: Old text said giving way is shown by a broken line. The give-way marking is a row of white triangles, not a broken line.

## Class B
- `d511e76dbc` (row 2468, FALSO, figure 566): "Rispetto al veicolo che procede nel senso della freccia, la striscia discontinua in figura consente anche al veicolo che viene di fronte di superare le strisce"
  - Old: The line applies to the vehicle on its own approach; oncoming drivers see the marking on their side, which may be continuous.
  - New: The oncoming vehicle has the continuous line on its side, so it may not cross. Only the vehicle with the broken line on its side may.
  - Reason: Old text was vague ("may be continuous"); in figure 566 the oncoming side is continuous.
- `36a45582c1` (row 2546, FALSO, figure 502): "In una strada a senso unico di circolazione con la segnaletica indicata in figura si può sempre viaggiare per file parallele"
  - Old: 'Sempre' makes it false: lane travel depends on conditions; it is not always permitted.
  - New: 'Sempre' makes it false: driving in parallel rows is allowed only in some cases, for example in heavy traffic, not always.
  - Reason: Old text used "lane travel depends on conditions", which does not say what the rule is.

## Not fixed (style only)
- Rows 2629, 2630, 2636, 2645: correct but only restate the statement.
- Row 2427: blames 'sempre'; the text is still right that the guide lines concern left turns.
- Row 2582: says overtaking on a bend is not allowed on two-way roads; true for the one-lane-per-direction road in figure 502, which is the case asked.
- Row 2525: says "blue" where other entries say "light blue".

## Rules checked by hand
Continuous line never crossed or straddled, overtaking allowed without crossing it; double line with one broken side read from the driver's side; continuous line before bends, humps (uphill), junctions and level crossings; guide lines for left turns; arrows binding once lane lines are continuous; hatched island closed to driving and parking; yellow and black kerb bans parking, not stopping; bus bay yellow, parking banned, stopping and driving through allowed; road inscriptions limited to regulated words, TAXI and BUS yellow; zebra crossing duties; stop line for STOP, red light or officer, give-way marked by triangles; emergency lane for breakdowns, three hours at most; red, green, steady yellow and lane-arrow lights. All agree with the answer key.

## Verification

Second SME pass on rows 2400..2699. Nothing in fix-08.json was changed.

How the figures were seen: all 32 figures of this part were rendered to pixels from the SVG files in `content/fig/` and looked at, not only read as source. 564 and 565 were rendered a second time at double size to read the lane arrows.

### Fixes re-checked (6)

| Row | qid | Answer | Result |
|---|---|---|---|
| 2405 | 2afa65bcff | FALSO | Correct. The old text contradicted rows 2467 and 2545; the new one gives the real error (no two directions on a one-way road). |
| 2468 | d511e76dbc | FALSO | Correct against figure 566: the line on the car's side is broken, the one on the oncoming side is continuous. |
| 2501 | c9053185bd | VERO | Correct against figure 574: the right-hand lane carries a straight+right arrow. The old "no arrows painted" was wrong. |
| 2546 | 36a45582c1 | FALSO | Correct. Parallel rows are allowed only in set cases such as heavy traffic. |
| 2612 | 471339d034 | FALSO | Correct against figure 445 (yellow wheelchair symbol, yellow hatched strip). Agrees with row 2530 on the yellow TAXI marking. |
| 2648 | aa81904502 | FALSO | Correct. The give-way line is a row of white triangles; the continuous line only marks where to stop. |

Wrong fixes: 0.

### Unchanged entries checked

- All 290 unchanged entries were read against statement and answer.
- All 272 unchanged figure rows were checked against the rendered figure.
- Checked against the rule in detail (40): 2400, 2412, 2417, 2425, 2427, 2437, 2446, 2447, 2448, 2452, 2453, 2454, 2460, 2465, 2476, 2484, 2488, 2493, 2494, 2503, 2512, 2513, 2516, 2519, 2521, 2542, 2545, 2549, 2558, 2573, 2583, 2602, 2618, 2621, 2636, 2655, 2675, 2679, 2688, 2697.

Missed Class A: 0. Points looked at closely and found correct:

- 2446 to 2454, figure 595: the hatched island lies in C's own lane at the mouth of the side road. So C can only turn right, B can only turn right, and A can only go straight. The Why texts say this the right way round.
- 2492 to 2497, figure 596: same junction with no island. C may go straight, B may turn left giving way to A, A may go straight or left.
- 2498 to 2507, figure 574: arrows are straight+left, straight, straight+right; the car is in the left lane, so 2503 (left turn from its own lane) holds.
- 2508 to 2513, figure 564: A left only, B left or right, C right only; no lane goes straight.
- 2514 to 2521, figure 565: A left only, B straight+left, C straight+right.
- 2455 to 2472, figures 567 and 566: the continuous line is on the car's side in 567 and on the oncoming side in 566.
- 2637 to 2642, figure 553: the continuous line is between B and A, so A is the emergency lane.
- 2683, figure 155: each head shows its own arrow (ahead, right, ahead+left), so "all directions" is false as the Why says.

Notes, no fix needed:

- 2401 and 2411: the Why says studs cannot replace the broken line. This follows the answer key.
- 2602: the Why calls the 50 on the road a recommended speed. This follows the answer key.
- 543: the figure also shows four zebra crossings, which the table above does not mention. No Why text depends on it.

### Final counts

| Item | Count |
|---|---|
| Checked rows audited | 296 |
| Class A | 4 |
| Class B | 2 |
| Entries in fix-08.json | 6 |
| Wrong fixes corrected | 0 |
| Missed Class A added | 0 |
