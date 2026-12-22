# Why (EN) audit, part 07

Scope: quiz.json rows 2100..2399, checked=1 only.

| | count |
|---|---|
| Rows checked | 298 (297 distinct qids; 5b8914aaeb appears at rows 2246 and 2256) |
| Rows skipped (checked=0) | 2 |
| Figure rows | 298 (21 figures, index entry and SVG opened for each) |
| Class A | 0 |
| Class B | 11 |
| Fixes in fix-07.json | 11 |

## Class A

None. No entry contradicts its answer, states a wrong rule, or describes a figure detail that the SVG does not show.

Figures checked: 117, 118, 119, 120, 150, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 972, 53, 502. Texts that name a figure detail (the 320 m and STOP 320 m plates on 42/43, the bar on 46, left/right side on 48 to 51, arrow meaning on 45/53, panel B on 972) agree with the drawings.

## Class B

### 67e2d9780d (row 2105, fig 117, FALSO)

- Statement: Il segnale raffigurato è posto in corrispondenza della fine di un tratto di strada vietato ai cavalli
- Old: It marks the end of a path reserved for them, not a stretch forbidden to horses.
- New: It marks the end of a path reserved for saddle and pack animals, not the end of a stretch forbidden to horses.
- Reason: 'them' had no clear referent

### d1e3b0d786 (row 2156, fig 40, VERO)

- Statement: Il segnale raffigurato obbliga a dare precedenza ai veicoli che circolano sulla strada su cui ci si immette
- Old: On slip roads you must yield to traffic already travelling on the road you are joining.
- New: You must give way to vehicles already travelling on the road you are joining.
- Reason: old text spoke only of slip roads; the statement covers any road you join

### 85aefba554 (row 2200, fig 42, FALSO)

- Statement: In presenza del segnale raffigurato è obbligatorio fermarsi al prossimo incrocio
- Old: 'Obbligatorio' makes it false: this warns you may need to give way, not that you must stop.
- New: 'Obbligatorio' makes it false: at the junction you must give way, but you stop only if traffic is coming.
- Reason: old text said you 'may need to give way'; giving way is certain, stopping is not

### b53fca5020 (row 2221, fig 44, VERO)

- Statement: Il segnale raffigurato non si trova sul tratto di strada con diritto di precedenza
- Old: The sign is not on a road with right of way; it is a junction where the general rule applies.
- New: The sign is used on roads without the right of way: at the junction ahead the general rule applies and you give way to the right.
- Reason: old sentence was garbled ('it is a junction')

### 8e9880c2c6 (row 2225, fig 44, FALSO)

- Statement: Il segnale raffigurato si trova, di norma, a non più di 50 metri dall'incrocio
- Old: This warning sign is placed at a set distance before the junction, not 'no more than 50 metres'; do not rely on that figure.
- New: Danger signs are normally placed 150 m before the hazard, not within 50 m of the junction.
- Reason: old text gave no distance ('a set distance')

### e43b2ad749 (row 2226, fig 44, FALSO)

- Statement: Il segnale raffigurato, in autostrada, viene posto a una distanza maggiore di 250 metri
- Old: The stated motorway distance is wrong: the sign is placed at a standard distance before the junction.
- New: Motorways have no level junctions, so this sign is not used there; on other roads it stands, as a rule, 150 m before the junction.
- Reason: old text suggested the sign is used on motorways at a 'standard distance'

### c39a33e0a1 (row 2252, fig 45, FALSO)

- Statement: Il segnale raffigurato è un segnale di divieto
- Old: It orders giving way, so it is a regulatory ("prescrizione") sign, not a prohibition sign.
- New: It is a right of way ("precedenza") sign that orders you to give way; it forbids nothing, so it is not a prohibition sign.
- Reason: old contrast 'regulatory, not prohibition' confuses: prohibition signs are regulatory too

### 11697cf42d (row 2295, fig 47, FALSO)

- Statement: Il segnale raffigurato è posto a non più di 25 metri dall'incrocio
- Old: The 25 m figure is wrong; the sign is placed at a standard distance before the junction.
- New: Danger signs are normally placed 150 m before the junction, not within 25 m of it.
- Reason: old text gave no distance ('a standard distance')

### 0250c9ab39 (row 2328, fig 50, FALSO)

- Statement: Il segnale raffigurato è posto a non più di 25 metri dall'incrocio
- Old: The 25 m figure is wrong; the sign is placed at a standard distance before the merge.
- New: Danger signs are normally placed 150 m before the merge, not within 25 m of it.
- Reason: old text gave no distance ('a standard distance')

### 9e1ed51d3c (row 2340, fig 51, FALSO)

- Statement: Il segnale raffigurato è posto a non più di 25 metri dall'incrocio
- Old: The 25 m figure is wrong; the sign is placed at a standard distance.
- New: Danger signs are normally placed 150 m before the merge, not within 25 m of it.
- Reason: old text gave no distance ('a standard distance')

### fbbe4d8a69 (row 2354, fig 972, VERO)

- Statement: Il segnale di figura (A) può essere ripetuto in formato piccolo e integrato con il pannello in figura (B)
- Old: The sign can be repeated in small size with the plate as a reminder.
- New: Sign A (priority road) can be repeated in small size together with panel B, which shows the layout of the junction ahead.
- Reason: old text did not say which sign or what the plate shows

## Notes

- e43b2ad749 is the nearest to Class A: the old text did not state a wrong rule outright but implied the crossroads sign is used on motorways.
- The distance fixes use the general rule for danger signs (normally 150 m before the hazard).

## Verification

Second SME pass. Each of the 21 figures was opened as SVG source (shapes, coordinates, text elements) next to its entry in `content/fig/index.json`.

### Fixes re-checked: 11, wrong: 0

All 11 new texts agree with the statement, the answer key and the figure. Five were reworded; none changed its rule or its polarity.

- `67e2d9780d` (fig 117, FALSO): holds. `117.svg` is a blue disc with horse and rider and a red diagonal band: end of the path for saddle and pack animals.
- `d1e3b0d786` (fig 40, VERO): holds.
- `85aefba554` (fig 42, FALSO): holds. `42.svg` has the "320 m" panel and no STOP text, so the junction is a give way, not a compulsory stop.
- `b53fca5020` (fig 44, VERO): holds. Black X in a triangle: general rule, give way to the right.
- `e43b2ad749` (fig 44, FALSO): holds.
- `c39a33e0a1` (fig 45, FALSO): holds. Red-ringed disc, black arrow down on the left, red arrow up on the right.
- `8e9880c2c6` (fig 44), `11697cf42d` (fig 47), `0250c9ab39` (fig 50), `9e1ed51d3c` (fig 51), all FALSO: the 150 m rule is right. Reworded from "Danger signs are normally placed 150 m..." to "This sign is placed like a danger sign, normally 150 m...", because the bank classes these triangles as right of way signs (`36c38c1a3c`, `64923d03c2`, `bc230a1c67` are VERO) and the old wording called them danger signs.
- `fbbe4d8a69` (fig 972, VERO): holds. Reworded "junction" to "junctions": panel B in `972.svg` shows two side roads, the left one higher and the right one lower.

### Unchanged entries checked: 40, Class A found: 0

All 287 unchanged rows were read once more against statement and answer. The 40 below were checked point by point against the SVG. They cover 20 of the 21 figures; the only row of fig 972 is a fix and is covered above.

| Fig | qids | Checked against the SVG |
|---|---|---|
| 117 | b561ceb9a1, 27e7ffb914 | blue disc, horse and rider, red diagonal band |
| 118 | f441d786a0, 4fc103ee54 | DOGANA / DOUANE |
| 119 | f5b055add2, b9160330fa | ALT / POLIZIA |
| 120 | c7896d3d48, 1949fb8f2c | ALT / STAZIONE |
| 150 | 4c64450be2, af6b2af00d, 6ed99cb8c4 | arrow goes up and turns right, lorry below the blue disc |
| 40 | 4ad2686c78, 9293e8fd84 | triangle point down, no symbol |
| 41 | 497eece27c, 49f148500b | red octagon, STOP |
| 42 | 7a13c4a37f, f8c2dc9f64, d8a4d402a3 | panel "320 m" above the triangle, no STOP |
| 43 | ef73ac9ebc, 07e32a59c1 | panel "STOP 320 m", triangle point down |
| 44 | c375d74323, 36c38c1a3c | black X in a triangle, point up |
| 45 | f4fb35781d, 62be29338b | black arrow down left, red arrow up right |
| 46 | 57f4861f66, 62f8c6c9e1 | yellow diamond, one black diagonal bar |
| 47 | 3aeba5a9b6, e546835ec4, 8a8e6fc7bd | thin side road on both sides, right angle |
| 48 | 1bfcfcdbf9, eb332da1f8 | side road on the right only, right angle |
| 49 | bc3cc38d85, a3bbe6404c | side road on the left only |
| 50 | d23edc6c35, 839506cc83 | oblique branch from the lower right |
| 51 | 4c202ba8d3, b9354bb658 | oblique branch from the lower left |
| 52 | b2a3f1f44d, bc6e89084a | yellow diamond, no bar |
| 53 | f5de430d4e, b977a527a1, a65ef2c821 | red arrow down left, white arrow up right |
| 502 | 0f61ca3709, f38f7d0636 | broken centre line, two lanes, no cycle lane |

Notes, no fix added:

- `8a8e6fc7bd` (fig 47) says "This danger sign". The figure index also describes figs 44 and 47 to 51 as warning triangles, and the text states no wrong rule about the answer, so it is not Class A. It is a wording point if the part is touched again.
- `f45a237381` and `2f7ae35bb2` (fig 41) say STOP is for junctions, while `3721c79934` is VERO for a level crossing. Both still give the right reason for their own statement.

### Final counts

| | count |
|---|---|
| Rows checked by the first auditor | 298 |
| Class A | 0 |
| Class B | 11 |
| Fixes in fix-07.json | 11 |
| Wrong fixes | 0 (5 reworded) |
| Class A missed | 0 |
