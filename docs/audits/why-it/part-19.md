# D-13 audit of the Italian Why, part 19

## Scope

- `content/quiz.json` "q", rows 5700..5999 (0-based), only rows with checked=1: 293 rows (rows 5763, 5771, 5780, 5784, 5808, 5936, 5972 have checked=0 and are out of scope).
- 291 distinct qids: `8c3319becb` and `70fee69ea7` each appear on two rows.
- Text audited: `content/lang/it/why.json[qid]`. All 293 rows have a Why.
- Every entry was read against its statement and answer, not a sample.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian or different statement) | 0 |
| C (style only, not fixed) | 5 |
| No finding | 288 |

Fixes written to `fix-19.json`: 0 (the file is an empty object).

## Figure rows checked

84 rows have a figure. 10 figures, each opened in `content/fig/index.json` (it/en alt, mustShow) and as SVG:
302, 695, 696, 697, 698, 704, 705, 706, 721, 707.

Points verified against the SVG where the Why describes the drawing:

- 302 (14 rows): square panel, red and white diagonal stripes, four corner fixing holes. The Why says "pannello quadrato a strisce (diagonali) rosse e bianche": matches.
- 695 (6 rows): lamp outline with five straight horizontal bars. The Why says "raggi dritti e orizzontali", main beam, blue tell-tale: matches.
- 696 (7 rows): same lamp, five bars slanting down away from the lamp. The Why says "raggi inclinati verso il basso", dipped beam, green tell-tale: matches.
- 697 (6 rows): two opposite outline arrows, left and right. The Why says "due frecce opposte": matches.
- 698 (7 rows): two outline triangles, one inside the other. The Why says "due triangoli uno dentro l'altro": matches.
- 704 (10 rows): thermometer with three scale marks, bulb in wavy lines, no oil can. The Why says "termometro nel liquido / nelle onde": matches.
- 705 (8 rows): battery outline, two terminals, minus left and plus right. The Why says "batteria con + e −": matches.
- 706 (9 rows): oil can with spout and one drop, black, no colour. The Why says "oliatore con la goccia"; the red colour comes from the statement, not the drawing: matches.
- 721 (11 rows): exclamation mark in a circle between two arcs. The Why says "punto esclamativo nel cerchio tra due archi": matches.
- 707 (6 rows): seated person with diagonal and lap belt. The Why says "persona seduta con la cintura": matches.

## Class A

None.

## Class B

None.

## Class C (noted, not fixed)

- `ad5956454f`: "Vanno lubrificati spesso" where the statement says "periodicamente".
- `c436b90459`, `19b2071d5b`: the Why denies the figure in the statement (3 m, 50 cm) without giving the real limit; correct but thin.
- `9469e4fad8`, `4988f79365`: the Why only restates the statement ("la spia ... è rossa").

## Verification

Second SME pass on rows 5700..5999.

### Fixes re-checked

fix-19.json holds no fixes, so there was nothing to re-check. It stays an empty object.

### Unchanged entries checked

All 293 checked rows were read again against statement and answer. The 40 below were checked in full, with the SVG source of the figure open (not only the index.json description). They cover all 10 figures of the range plus 7 rows with no figure.

| Figure | Rows | What the SVG shows, and the result |
|---|---|---|
| 302 | 5734, 5738, 5741, 5742, 5747 | red square, four white diagonal stripes, black border, four corner holes; "quadrato a strisce diagonali rosse e bianche" matches; rear overhang only, 3/10 is the maximum overhang, a red flag does not replace it: all agree with the answers |
| 695 | 5870, 5871, 5873 | lamp outline on the right, five level bars on the left; "raggi dritti e orizzontali" = main beam, blue tell-tale; consistent |
| 696 | 5876, 5878, 5880 | same lamp, five bars that drop as they leave the lamp; "raggi inclinati verso il basso" = dipped beam, green tell-tale; consistent |
| 697 | 5883, 5885, 5886 | two outline arrows, one pointing left and one right; direction indicators, green flashing tell-tale; consistent |
| 698 | 5889, 5891, 5893 | two outline triangles, the smaller inside the larger; hazard lights, red tell-tale; 5893 rightly separates the control from the portable triangle |
| 704 | 5945, 5951, 5952 | thermometer with bulb, three scale marks, wavy lines; coolant temperature, not level and not oil; consistent |
| 705 | 5955, 5959, 5962 | battery box, two terminals, minus on the left and plus on the right; charging fault, not "flat" and not "overcharged"; consistent |
| 706 | 5964, 5965, 5968, 5969 | oil can with spout and one drop, black only; oil pressure, red tell-tale, off = normal; the colour comes from the statement, not the drawing |
| 721 | 5973, 5975, 5978 | exclamation mark in a circle between two arcs; brake system fault, red; consistent |
| 707 | 5984, 5987, 5989 | seated person with diagonal and lap belt; belt tell-tale, red, no dashboard switch; consistent |
| none | 5724, 5766, 5779, 5785, 5868, 5914, 5995 | no figure; rule and polarity agree with the answer (0.5 tow ratio unbraked; no front overhang; fog tell-tales green front and amber rear; reversing is signalled; rear-facing seat not in front of an active airbag) |

### Result

| Item | Count |
|---|---|
| Fixes re-checked | 0 |
| Fixes found wrong and corrected | 0 |
| Unchanged entries checked in full | 40 (33 with a figure, 7 without) |
| New Class A | 0 |
| New Class B | 0 |

Notes:

- Rows 5763, 5771, 5780, 5784, 5808, 5936 and 5972 are not checked and have no Italian Why; they are outside the scope, as the auditor said. Row 5972 has figure 706.
- The five Class C notes stand. `c436b90459` (row 5724) and `19b2071d5b` (row 5778) only deny the number in the statement; they do not contradict the answer.
- The auditor's verdict for this part holds: Class A = 0, Class B = 0, no fixes.
