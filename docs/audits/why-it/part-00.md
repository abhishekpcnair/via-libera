# Why (Italian) audit, part 00

## Scope
- `content/quiz.json` rows 0..299 (0-based), only rows with checked=1: 290 statements (10 rows skipped, checked=0).
- Text audited: `content/lang/it/why.json`, read-only. Every entry in scope was read against its statement and answer, not a sample.
- Chapter 0: road definitions, vehicle definitions, rear panels.

## Counts
| Class | Count |
|---|---|
| A (contradicts the answer or the rule, or misdescribes the figure) | 0 |
| B (unclear, not simple Italian, or explains a different statement) | 1 |
| C (style only, not fixed) | noted below |

Fixes written to `fix-00.json`: 1.

## Figure rows checked
30 statements on 7 figures. How the figure was seen: the SVG source of each file in `content/fig/` was read element by element (the drawings are plain lines and rectangles, so lanes, lines and colours can be counted from the source), together with the it/en alt and mustShow in `content/fig/index.json`. The figures were not rendered to pixels.

| Figure | Statements | What the SVG shows | Why agrees |
|---|---|---|---|
| 550 | 7 | one carriageway, double solid centre line, one dashed line per side: two lanes per direction, no median | yes |
| 552 | 7 | one carriageway, double solid centre line, two dashed lines per side: three lanes per direction, six in all, no median | yes |
| 562 | 10 | two green medians, three carriageways, 2 + 4 + 2 lanes, double solid line only in the centre carriageway | yes |
| 302 | 1 | square panel, red and white diagonal stripes | yes |
| 303 | 1 | orange panel, black border, numbers 33 and 1203 | yes |
| 304 | 2 | wide rectangular panel, yellow and red diagonal stripes | yes |
| 305 | 2 | wide rectangular panel, yellow field, red border | yes |

## Class A
None.

## Class B
- `7390305302` (row 200, FALSO): "Sulle banchine la sosta dei veicoli è consentita per un massimo di 5 ore"
  - Old: Perché non esiste una regola che permette la sosta sulle banchine per 5 ore.
  - New: Perché la banchina serve di norma ai pedoni e alla sosta di emergenza. Non c'è una regola che permette di sostare lì per 5 ore.
  - Reason: the old text only denies the statement and does not say what the banchina is for; a learner cannot tell whether the error is the 5 hours or the parking itself.

## Class C (not fixed)
- Several definition items repeat the statement with no added reason, for example rows 134, 138, 170, 204 and 249. They are correct and simple; for a definition there is often nothing more to say.
- Row 164: says the lane lines are white; lines of reserved lanes can be yellow. The statement does not depend on the colour.
- Rows 270 and 272: correct, but could give the number (at most three seats for workers, driver included).

## Rules checked by hand
110 km/h and blue signs on main extra-urban roads; motorcycles from 150 cm3 on motorways; moped 50 cm3 and 45 km/h; first test after four years then every two for mopeds, motor tricycles and motor caravans; B1 from 16 for non-light quadricycles; work machines 40 km/h on wheels and 15 km/h on tracks; licence B for work machines and C for exceptional ones; rear panels by vehicle type; side strips white or yellow, rear strips red or yellow. All agree with the answer key.

## Verification
Second SME pass on rows 0..299.

### Fixes re-checked: 1, wrong: 0
- `7390305302` (row 200, FALSO): the new text agrees with the answer and with the rule. Parking on the banchina is forbidden unless a sign allows it; the banchina is for pedestrians where there is no pavement and for emergency stops. The bank says the same elsewhere (rows 196 and 199). `fix-00.json` left as written.

### Unchanged entries checked for Class A: 40, misses: 0
- All 30 figure statements with a Why (rows 0-12, 14-23, 25, 291, 292, 294, 295, 298, 299). The SVG source of 550, 552, 562, 302, 303, 304 and 305 was opened and read element by element, with the entry in `content/fig/index.json`; not rendered to pixels.
  - 550: edge lines, one dashed line per side, two solid lines at the centre: 2 + 2 lanes, no median.
  - 552: two dashed lines per side, two solid lines at the centre: 3 + 3 lanes, no median.
  - 562: two green bands; side parts have one dashed line each (2 lanes, no centre line); the centre part has dashed, double solid, dashed (4 lanes, two-way). 2 + 4 + 2 = 8.
  - 302: square, red and white diagonal stripes. 303: orange, black border, 33 over 1203. 304: wide, yellow and red diagonal stripes. 305: wide, yellow field, red border.
  - Each Why describes what the drawing shows and agrees with the answer.
- 10 statements without a figure, across the range: rows 27, 44, 105, 152, 181, 222, 233, 256, 269, 290. Rules checked: no stopping on a pedestrian crossing; blue signs on main extra-urban roads; red lights at a level crossing; emergency stops off the carriageway; one file of vehicles per lane; stopping but not parking at a passo carrabile; moped test after four years then every two; B1 from 16; tracked work machines 15 km/h; motor caravan test after four years then every two.
- The other 249 entries in scope were also read against statement and answer. No Why contradicts its answer.

### Result
| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 40 recorded (all 289 read) |
| New Class A | 0 |
| New fixes added | 0 |

Class A for part 00 stays at 0. Class B stays at 1, within the limit of 6 in 300 (D-13).
