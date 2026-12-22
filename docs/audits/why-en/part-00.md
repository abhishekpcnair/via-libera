# Why (English) audit, part 00

## Scope
- `content/quiz.json` rows 0..299 (0-based), only rows with checked=1: 290 statements (10 rows skipped, checked=0).
- Text audited: `content/lang/en/why.json`, read-only. Every entry in scope was read against its statement and answer, not a sample.
- Chapter 0: road definitions, vehicle definitions, rear panels.

## Counts
| Class | Count |
|---|---|
| A (contradicts the answer or the rule, or misdescribes the figure) | 1 |
| B (unclear plain English, or explains a different statement) | 9 |

Fixes written to `fix-00.json`: 10.

## Figure rows checked
30 statements on 7 figures. How the figure was seen: the SVG source of each file in `content/fig/` was read element by element (plain lines, rectangles and paths, so lanes, lines and colours can be counted from the source), together with the en alt and mustShow in `content/fig/index.json`. The figures were not rendered to pixels.

| Figure | Statements | What the SVG shows | Why agrees |
|---|---|---|---|
| 550 | 7 | one carriageway, double solid centre line, one dashed line per side: two lanes per direction, no median | yes (row 3 reason improved, Class B) |
| 552 | 7 | one carriageway, double solid centre line, two dashed lines per side: three lanes per direction, six in all | yes |
| 562 | 10 | two green medians, three carriageways, 2 + 4 + 2 lanes, double solid line only in the centre carriageway | yes (row 19 completed, Class B) |
| 302 | 1 | square panel, red and white diagonal stripes, four corner holes | yes |
| 303 | 1 | orange panel, black border, numbers 33 and 1203 | yes |
| 304 | 2 | wide rectangular panel, yellow and red diagonal stripes | yes |
| 305 | 2 | wide rectangular panel, yellow field, red border | yes |

No Why in scope misdescribes a figure.

## Class A
- `5873e335cc` (row 274, FALSO): "Con la patente di categoria A si possono guidare tutte le macchine agricole"
  - Old: "Tutti" makes it false: category A does not cover agricultural machines.
  - New: Category A covers only small agricultural machines, within set size, weight and speed limits; the larger ones need category B. "Tutte" makes it false.
  - Reason: the old text said category A does not cover agricultural machines at all. Wrong rule: A covers the small ones (within the limits set for motorcycles-class vehicles, max 40 km/h), B the others. It also quoted "Tutti", a word that is not in the statement.

## Class B
- `79a462211e` (row 3, VERO, figure 550): "In una carreggiata del tipo rappresentato non si può effettuare l'inversione di marcia"
  - Old: U-turns are not allowed on a carriageway of this type, to avoid danger from fast traffic.
  - New: A U-turn would mean crossing the double solid centre line, which is forbidden.
  - Reason: the old reason (fast traffic) is not the rule; the figure shows the double solid line, which is the reason.
- `71d3f0a883` (row 19, VERO, figure 562): "La strada rappresentata consente, di norma, il sorpasso anche in curva"
  - Old: Carriageways are separated, so traffic cannot meet head-on and overtaking is allowed even on bends.
  - New: The carriageways are separated, and in the central one the two directions are divided by a double solid line. No oncoming vehicles can be met, so overtaking is allowed even on bends.
  - Reason: the old text left out the two-way central carriageway, where only the double solid line keeps the directions apart.
- `750cf8bb24` (row 50, FALSO): "Nelle strade extraurbane principali non vi sono curve né dossi"
  - Old: The road may still have bends or bumps; "né curve né dossi" is false.
  - New: A main out-of-town road can still have bends and crests ("dossi"); no rule excludes them.
  - Reason: "bumps" is the wrong word for dossi, and the old text only repeated that the statement is false.
- `75be6f440e` (row 143, FALSO): "Nelle autostrade possono circolare solo gli autoveicoli"
  - Old: "Solo" makes it false: it is not only motor vehicles; also some categories of motor vehicles are excluded.
  - New: "Solo" makes it false: motorcycles of at least 150 cc may also use the motorway, and they are not "autoveicoli" (motor vehicles with four or more wheels).
  - Reason: the old text was hard to follow and its second half did not explain why "solo" is wrong.
- `0ab629261a` (row 188, FALSO): "La corsia di accelerazione serve per uscire da una piazzola di sosta"
  - Old: Acceleration lanes serve to join the carriageway; leaving a lay-by is not their stated purpose in this rule.
  - New: The acceleration lane is for joining a motorway or a main out-of-town road, not for leaving a lay-by.
  - Reason: "not their stated purpose in this rule" is vague.
- `c3379e5dd2` (row 194, FALSO): "La corsia di decelerazione serve per entrare in una piazzola di sosta"
  - Old: The deceleration lane serves to leave the carriageway; it is a lane for slowing down, not a lay-by entrance by itself.
  - New: The deceleration lane is for slowing down and leaving the carriageway of a motorway or main out-of-town road, not for entering a lay-by.
  - Reason: the old sentence was long and unclear.
- `739028c3bc` (row 209, FALSO): "Il marciapiede è riservato ai pedoni e ai veicoli in sosta, qualora non sia rialzato"
  - Old: Pavements are reserved for pedestrians, whether raised or not; parked vehicles are not a use of it.
  - New: The pavement is reserved for pedestrians even when it is not raised; it is not a place for parked vehicles.
  - Reason: "parked vehicles are not a use of it" is not plain English.
- `41a2f96f6f` (row 257, FALSO): "I quadricicli non leggeri a manubrio e con carrozzeria aperta possono essere condotti senza casco"
  - Old: Quadricycle with handlebars and open body still requires a helmet.
  - New: On a non-light quadricycle without a closed body the helmet is compulsory.
  - Reason: the old sentence was not grammatical.
- `e88db1c042` (row 268, FALSO): "Le macchine operatrici possono circolare ad una velocità superiore a 50 km/h"
  - Old: Working machines have low legal speed limits; they may not go faster than 50 km/h.
  - New: Working machines are slow: on the road they may not go faster than 40 km/h, so never above 50.
  - Reason: the old text suggested the limit is 50 km/h; it is 40.

## Notes (not fixed)
- Many definition items repeat the statement with no added reason (for example rows 134, 138, 170, 204, 249). They are correct and plain.
- Row 256 is correct but less exact than the Italian text (B1 licence, from 16 years). Row 271 does not name the licence that is needed (B, or C for exceptional machines). Neither misleads.
- The fixed texts follow the audited Italian Why of the same rows (`docs/audits/why-it/part-00.md`).

## Verification
Second SME pass on rows 0..299.

### Fixes re-checked: 10, wrong: 0
Each new text was read against the statement, the answer and, for rows 3 and 19, the figure.
- `5873e335cc` (row 274, FALSO): correct. Small agricultural machines (within the size and weight limits of motorcycles, max 40 km/h) need A1, which A includes; the others need B. Class A stands.
- `79a462211e` (row 3, VERO, figure 550): correct. The SVG has two solid lines at the centre (y 77 and 83); a U-turn crosses them.
- `71d3f0a883` (row 19, VERO, figure 562): correct. Two green bands separate three carriageways; only the central one has a double solid line (y 110 and 116).
- `750cf8bb24` (row 50), `75be6f440e` (row 143), `0ab629261a` (row 188), `c3379e5dd2` (row 194), `739028c3bc` (row 209), `41a2f96f6f` (row 257): correct, agree with the answer and the rule.
- `e88db1c042` (row 268, FALSO): correct. Working machines on tyres are limited to 40 km/h (15 km/h otherwise).

`fix-00.json` left as written.

### Unchanged entries checked for Class A: 40, misses: 0
- All 28 unchanged figure statements in scope (rows 0-2, 4-12, 14-18, 20-23, 25, 291, 292, 294, 295, 298, 299). The SVG source of 550, 552, 562, 302, 303, 304 and 305 was opened and read element by element, with the entry in `content/fig/index.json`; not rendered to pixels.
  - 550: two edge lines, one dashed line per side, two solid lines at the centre: 2 + 2 lanes, one carriageway, no median.
  - 552: two dashed lines per side, two solid lines at the centre: 3 + 3 lanes, one carriageway, no median.
  - 562: two green bands; each side part has one dashed line (2 lanes, no centre line); the centre part has dashed, double solid, dashed (4 lanes, two-way). 2 + 4 + 2 = 8 lanes, three carriageways.
  - 302: square, red and white diagonal stripes, four corner holes. 303: orange, black border, 33 over 1203. 304: wide, yellow and red diagonal stripes. 305: wide, yellow field, red border.
  - Each Why agrees with the drawing and with the answer.
- 12 statements without a figure, across the range: rows 27, 44, 105, 152, 181, 222, 233, 256, 269, 271, 275, 290. Rules checked: no stopping on a pedestrian crossing; blue signs on main out-of-town roads; red lights at a level crossing; emergency stops off the carriageway; one line of vehicles per lane; stopping but not parking at a driveway entrance; moped inspection after four years then every two; B1 from 16; tracked working machines 15 km/h; working machines need B, not A; exceptional working machines need C; motorhome inspection after four years then every two.
- The other 240 unchanged entries in scope were also read against statement and answer. No Why contradicts its answer or the rule.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 290 |
| Fixes re-checked | 10 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 40 recorded (all 280 read) |
| New Class A | 0 |
| New fixes added | 0 |
| Class A, final | 1 |
| Class B, final | 9 |
| Entries in `fix-00.json`, final | 10 |
