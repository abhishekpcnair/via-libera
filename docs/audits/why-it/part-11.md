# D-13 audit of the Italian Why, part 11

## Scope

- content/quiz.json "q" rows 3300..3599 (0-based), only rows with checked=1: 298 rows (rows 3327 and 3595 are not checked and were skipped).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing, all start with "Perché".

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 0 |
| C (style only, not fixed) | 2 |

Fixes written: 0 (fix-11.json is an empty object).

## Figure rows checked

298 rows with a figure (all rows in scope), 33 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figure | Content seen in SVG | Result |
|---|---|---|
| 225 | blue square, straight road on the left, branch to the right closed by a red bar | consistent |
| 226 | blue square, white 60, no red ring | consistent ("quadrato blu", "numero bianco") |
| 228 | blue square, white car from the front | consistent |
| 230 | green square, black tunnel mouth, white road | consistent ("fondo verde" = motorway) |
| 231 | green square, white deck with arch | consistent |
| 236 | blue square, white triangle, cyclist, crossing marks | consistent ("ciclista sulle strisce dentro il triangolo bianco") |
| 238 | white panel, grey blocks, route straight on, right round the block, out to the left | consistent ("dopo l'incrocio gira a destra", "passa da destra") |
| 239 | blue square, two carriageways, U arrow crossing from the right one to the left one | consistent |
| 240 | blue upright panel, dashed lane line, edge line bulging to the right | consistent ("allargamento a lato") |
| 242 | blue panel, two up arrows, no-lorries disc on the left arrow only | consistent ("freccia di sinistra", "fondo blu") |
| 243 | green panel, three up arrows, blue discs 90 (left) and 60 (middle), none on the right | consistent (60 middle, 90 left, right without minimum) |
| 245 | white panel, three black arrows, yellow line, blue bus disc on the right arrow | consistent ("striscia gialla", "due corsie di sinistra senza simboli") |
| 247 | blue panel, straight arrow and a second arrow branching to the right | consistent |
| 248 | green panel, two straight arrows, short right arrow bending left | consistent ("freccia di destra", "fondo verde", no works symbol) |
| 250 | white upright panel, arrow up then right, road train and articulated lorry below | consistent ("pannello rettangolare bianco", "sotto la freccia") |
| 256 | blue service sign, white square, bus in profile, no red ring | consistent |
| 265 | blue P, black cross, framed bus, red discs 8 and 45 | consistent (cross read as "più") |
| 270 | blue service sign, rail wagon carrying a car and a bed | consistent |
| 273 | blue service sign, motorhome, down arrow, drain | consistent ("freccia verso il pozzetto") |
| 252 | blue service sign, black wrench | consistent |
| 163 | blue square, 12 yellow stars, ITALIA | consistent |
| 164 | blue sign, 12 stars, FRANCE, panel "1 km" below | consistent |
| 284 | yellow panel, blue disc with white straight arrow, road train and articulated lorry below | consistent ("sotto sono disegnati") |
| 144 | white panel "1° tornante" | consistent |
| 251 | yellow upright panel, straight arrow to the right, lorry | consistent ("pannello giallo", "pannello rettangolare") |
| 275 | red triangle, yellow ground, worker with shovel | consistent |
| 276 | board with red and white diagonal stripes on two posts, no lantern | consistent |
| 278 | cone with red and white bands, black base | consistent |
| 279 | red/white chevron panel, blue disc, white arrow down-right | consistent ("punta in basso a destra") |
| 280 | yellow panel, red bar closing the left lane, left arrow bending right, works triangle, two yellow lamps, 500 m | consistent ("barra rossa ... corsia di sinistra", three to two) |
| 283 | yellow panel, LUCCA straight on with red-ring 7t disc, bypass on the right | consistent ("disco con 7 t sulla strada diritta") |
| 285 | yellow panel, left arrow straight, right arrow bending left, red bar on the right | consistent ("barra rossa chiude la corsia di destra") |
| 288 | yellow panel, two up arrows, a car under each, lorry under the right arrow only | consistent ("solo sotto la freccia di destra") |

## Class A

None.

## Class B

None.

## Class C (noted, not changed)

- 9b1cf05e0f (row 3392): "non solo su strade a doppio senso" is a loose ending; the first half of the sentence already gives the reason.
- 50c61bb00c (row 3588): "non vicino a un incrocio" is stated flatly; "non per forza vicino a un incrocio" would be more exact. Polarity is correct.

## Verification

Second SME pass. Figures were seen two ways: the SVG source of all 33 figures was read, and all 33 were rendered to PNG (ImageMagick) and viewed as one contact sheet.

### Fixes re-checked

fix-11.json is an empty object, so there were 0 fixes to re-check and 0 wrong fixes. The file is unchanged.

### Unchanged entries checked

All 298 audited entries were read against statement and answer. The 40 below were checked in full against the rendered figure; they cover all 33 figures.

| Row | qid | Fig | Ans | What was checked | Result |
|---|---|---|---|---|---|
| 3300 | 57fcba67ae | 225 | F | dead end on the right, turning not forbidden | ok |
| 3305 | 4b43e4ee48 | 226 | V | 60 is advised, 50 allowed | ok |
| 3316 | abf3a8f267 | 228 | V | bicycle has no engine | ok |
| 3326 | 24cbcb190c | 230 | V | green ground = motorway | ok |
| 3333 | de6b15fb17 | 230 | F | no height limit shown | ok |
| 3342 | d3a7edbe03 | 231 | F | over the bridge, not under | ok |
| 3343 | ee10def940 | 236 | V | cyclist on crossing marks in white triangle | ok |
| 3352 | 44a6227751 | 236 | F | vehicles give way to cyclists | ok |
| 3356 | 1a3a5852ee | 238 | V | route turns right after the junction | ok |
| 3361 | e8f75a1294 | 238 | F | route passes by the right | ok |
| 3363 | 084731367a | 239 | V | arrow crosses both carriageways and comes back | ok |
| 3373 | 9701150121 | 240 | V | edge line bulges to the side | ok |
| 3385 | 1faaa873cc | 242 | V | no-lorries disc on the left arrow | ok |
| 3389 | 6ff0522818 | 242 | F | opposite: lorries keep off the left lane | ok |
| 3396 | 0b25f522c9 | 243 | V | 60 middle, 90 left, right lane no minimum | ok |
| 3399 | 686f6ee450 | 243 | F | left lane minimum 90 | ok |
| 3403 | d7c0491359 | 245 | V | bus disc on right arrow, yellow line | ok |
| 3411 | 7b26fed71f | 247 | V | second arrow branches to the right | ok |
| 3420 | 3452482ed3 | 248 | V | right arrow ends and bends in | ok |
| 3431 | 58a0f1b360 | 250 | V | arrow bends right | ok |
| 3437 | 8c1fae40f8 | 250 | F | advice, and a turn ahead | ok |
| 3440 | 06df566e7b | 256 | V | white square with bus on blue | ok |
| 3453 | f317cf390e | 265 | F | black cross read as plus | ok |
| 3458 | b4f6bc82a5 | 270 | V | wagon with car and bed | ok |
| 3464 | 2b90dfa577 | 273 | V | arrow from motorhome to drain | ok |
| 3473 | f338ed1875 | 252 | V | wrench in white square | ok |
| 3483 | 3de972a1fe | 163 | V | ITALIA with 12 stars | ok |
| 3490 | 7dc7f3c183 | 164 | V | stars plus 1 km panel | ok |
| 3500 | ab60e64311 | 284 | V | blue disc with arrow, vehicles below | ok |
| 3508 | b875fe3902 | 144 | V | 1° = first hairpin | ok |
| 3516 | 385f3963b5 | 251 | V | yellow panel, arrow right, lorry | ok |
| 3526 | 9d16fa324c | 275 | V | worker with shovel | ok |
| 3540 | 75af2db77d | 276 | V | lantern is an addition, none drawn | ok |
| 3551 | 64cf05f3fc | 278 | F | cones are for short works | ok |
| 3560 | 813bde895b | 279 | F | arrow points down-right | ok |
| 3564 | 78bd8d83f6 | 280 | V | red bar closes the left lane | ok |
| 3567 | 22217f570d | 280 | V | three lanes to two | ok |
| 3573 | 163a37f36e | 283 | V | 7t disc on the straight road | ok |
| 3581 | 33e3c9f97d | 285 | V | red bar closes the right lane | ok |
| 3596 | 5af7fca950 | 288 | V | lorry only under the right arrow | ok |

### Result

- Class A misses found: 0. No fix added.
- The auditor's figure table matches the rendered figures, including the side-dependent ones (225, 238, 242, 243, 245, 247, 248, 279, 280, 283, 285, 288).
- The two Class C notes (rows 3392, 3588) stand as Class C: polarity is correct in both.
- Rows 3327 (fig 230) and 3595 (fig 288) have checked=0 and no entry in why.json; they were outside the audit scope and are only noted here.
