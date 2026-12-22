# Why (English) audit, part 09

## Scope
- `content/quiz.json` rows 2700..2999 (0-based), only rows with checked=1: 299 statements (1 row skipped, checked=0: row 2817).
- Text audited: `content/lang/en/why.json`, read-only. Every entry in scope was read against its Italian statement and its answer, not a sample.
- Chapter 6 (traffic lights, level-crossing lights, documents, traffic officer signals, whistle) and chapter 7 (motorway confirmation, route and road number signs, camping, road police panel, one-way signs, motorway distance marker, taxi).

## Counts
| Class | Count |
|---|---|
| Checked | 299 |
| A (contradicts the answer or the rule, or wrong figure detail) | 1 |
| B (unclear plain English, or explains another statement) | 3 |

Fixes written to `fix-09.json`: 4.

## Figure rows checked
270 statements on 22 figures. Each SVG in `content/fig/` was read from its source (shapes, colours, text, positions) together with its entry in `content/fig/index.json`. The figures were not rendered to pixels.

| Figure | What the SVG shows | Why agrees |
|---|---|---|
| 154 | vertical vehicle light, red top, yellow middle, green bottom | yes |
| 156 | white horizontal bar top, yellow triangle middle, white vertical bar bottom | yes (top bar = stop, bottom bar = go) |
| 157 | red and yellow standing figures, green walking figure | yes |
| 158 | red, yellow, green bicycle | yes |
| 159 | A: red X, green down arrow, yellow diagonal arrow; B: gantry over four lanes | yes |
| 160 | A plain yellow disc, B yellow pedestrian, C yellow bicycle | yes |
| 161 | white 50, 40, 30 on black discs | yes |
| 162 | two lamps either side of a post, left red lit, right dark | yes |
| 383 | officer from the front, both arms horizontal | yes |
| 384 | top view, officer faces east, arms along the north-south road | yes |
| 385 | officer from the front, one arm straight up | yes |
| 386 | top view, officer faces east, left arm to his left (north), right arm forward | yes |
| 184 | green panel, FIRENZE 180, BOLOGNA 285, MILANO 472 | yes |
| 199 | green rectangle, white border, E 55 | no: one Why called it a shield (A-1) |
| 201 | blue rectangle, white border, SS 2 | yes |
| 203 | white plate, black border, SC 19 | yes |
| 260 | brown sign, black tent and caravan on white square | yes |
| 274 | white panel POLIZIA STRADALE, rows for place, address, phones | yes |
| 153 | blue square, white arrow pointing up | yes |
| 152 | A arrow pointing left, B arrow pointing right | yes |
| 206 | white box 54 on the left, green panel PIACENZA 4 on the right | yes |
| 272 | orange panel, black TAXI | yes |

## Class A

### A-1 `f64b888636` (row 2915, figure 199, VERO)
- Statement: Il segnale raffigurato indica un itinerario di strada internazionale
- Old: A green-and-white shield with an E number marks an international route.
- New: A green rectangle with a white border and an E number marks an international route.
- Reason: wrong figure detail. The figure is a green rectangle with a white border, not a shield.

## Class B

### B-1 `4f6e5dbed8` (row 2701, figure 154, FALSO)
- Statement: La luce gialla fissa si spegne insieme con il verde
- Old: Yellow comes on as green goes off.
- New: Yellow comes on when green goes off, and it goes off when red comes on. It does not go off together with green.
- Reason: the statement is about when yellow goes off; the old text only said when it comes on.

### B-2 `a299bf0505` (row 2866, figure 384, FALSO)
- Statement: ... ci si deve arrestare prima della striscia trasversale di arresto se si proviene dalla sua sinistra
- Old: Arms open means green for traffic parallel to them, so you do not have to stop at the stop line when coming from his side.
- New: Coming from his left you travel parallel to his open arms, which is the same as a green light: you do not have to stop at the stop line.
- Reason: "from his side" is vague; the statement says from his left.

### B-3 `797f2a6432` (row 2878, figure 386, VERO)
- Statement: Il vigile disposto con le braccia ad angolo retto come in figura ferma i veicoli che arrivano dalla sua destra
- Old: Arms at a right angle: traffic arriving from his right is stopped; it faces the same red as traffic at chest or back.
- New: Arms at a right angle: traffic arriving from his right must stop, as at a red light.
- Reason: the second half ("the same red as traffic at chest or back") was hard to follow and belongs to another signal.

## Notes
- Many entries are very short ("It invites you to slow down."). They are correct and clear next to the statement, so they were left alone.
- Nothing else was changed. No other file was written.

## Verification

Second SME pass, 22/12/2026.

### How the figures were seen
- All 22 figures were rendered from the SVG to pixels (contact sheet, not kept in the repo) and compared with `content/fig/index.json`. The first pass read the SVG source only.
- The table "Figure rows checked" holds for every row. Figure 199 is a green rectangle with a white rounded border, E 55: not a shield.
- Figures 384 and 386 are top views. The officer faces east (cap peak). In 384 his arms lie north-south. In 386 his left arm points to his left (north) and his right arm forward.

### Fixes re-checked (4)
| Id | Row | Result |
|---|---|---|
| `f64b888636` | 2915 | correct: matches figure 199 and the answer (VERO) |
| `4f6e5dbed8` | 2701 | correct: yellow follows green and ends when red comes on; answer FALSO |
| `a299bf0505` | 2866 | correct: from his left is along his arms in figure 384, so no stop; answer FALSO |
| `797f2a6432` | 2878 | correct: traffic from his right stops; answer VERO |

Wrong fixes: 0. `fix-09.json` is unchanged and still has 4 entries.

### Unchanged entries re-checked (46: 43 on figures, 3 without)
All 295 unchanged entries were read against statement and answer. These 46 were checked in detail, with the rendered figure open for the figure rows:
- 154: 2702, 2710, 2739
- 160: 2708, 2815, 2816
- 156: 2725, 2726, 2732
- 157: 2789, 2793
- 158: 2807, 2813
- 159: 2772, 2778, 2783
- 161: 2826, 2831
- 162: 2756, 2766, 2768
- 383: 2852, 2856
- 384: 2862, 2867
- 385: 2873, 2876
- 386: 2877, 2879, 2886
- 184: 2905, 2910
- 199: 2919, 2922
- 201: 2926
- 203: 2939
- 260: 2946
- 274: 2957
- 153: 2965
- 152: 2973
- 206: 2983, 2988
- 272: 2996
- no figure: 2840, 2889, 2899

Missed Class A: 0. No fix added.

### Final counts
| | Count |
|---|---|
| Checked | 299 |
| Class A | 1 |
| Class B | 3 |
| Entries in `fix-09.json` | 4 |
| Wrong fixes | 0 |
| Missed Class A | 0 |

### Notes
- Row 2817 (`5cde2dc39f`, checked=0) stays out of scope. Its Why agrees with the answer and with figure 160.
- 2867: "traffic facing his arms" means traffic moving along his arms. It is clear next to the statement; left as it is.
