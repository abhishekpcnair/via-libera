# D-13 audit of the Italian Why, part 09

## Scope

- content/quiz.json "q" rows 2700..2999 (0-based), only rows with checked=1: 299 rows (row 2817 is not checked and was skipped).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 0 |
| C (style only, not fixed) | 2 |

Fixes written: 0 (fix-09.json is an empty object).

## Figure rows checked

270 rows with a figure, 22 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figure | Content seen in SVG | Result |
|---|---|---|
| 154 | vehicle light, red top, yellow, green | consistent |
| 160 | A yellow disc, B yellow pedestrian, C yellow bicycle | consistent |
| 162 | two level-crossing lamps either side of a post, left red lit | consistent |
| 156 | white horizontal bar top, yellow triangle, white vertical bar bottom | consistent ("in alto" / "in basso" correct) |
| 159 | A red X, green down arrow, yellow diagonal arrow; B gantry over four lanes | consistent |
| 157 | red and yellow standing pedestrian, green walking pedestrian | consistent |
| 158 | red, yellow, green bicycle | consistent |
| 161 | 50, 40, 30 on black discs | consistent |
| 383 | officer from the front, both arms out | consistent |
| 384 | top view, officer side-on, arms along one road axis | consistent |
| 385 | officer with one arm raised | consistent |
| 386 | top view, left arm to his left, right arm forward | consistent |
| 184 | green panel FIRENZE 180, BOLOGNA 285, MILANO 472 | consistent |
| 199 | green E 55 | consistent |
| 201 | blue SS 2 | consistent |
| 203 | white SC 19 | consistent |
| 260 | brown sign, tent and caravan, no red ring | consistent |
| 274 | POLIZIA STRADALE, località / indirizzo / telefoni | consistent |
| 153 | blue square, white arrow up | consistent |
| 152 | A arrow left, B arrow right | consistent |
| 206 | white box 54 on the left, green PIACENZA 4 on the right | consistent ("a sinistra" / "a destra" correct) |
| 272 | orange panel, TAXI | consistent |

## Class A

None.

## Class B

None.

## Class C (noted, not changed)

- ed54e2ddeb (row 2942): says "il nome della strada comunale, SC 19"; "la sigla e il numero" would be more exact.
- 04f31b6aae (row 2783): ends with a quoted comment on the statement ("solo a senso unico" è sbagliato); wording only.

## Verification

Second SME pass on rows 2700..2999.

### Fixes re-checked

fix-09.json holds no fixes, so there was nothing to re-check. It stays an empty object.

### Unchanged entries checked

All 299 checked rows were read again against statement and answer. The 40 below were checked in full, with the SVG source of the figure open (not only the index.json description). They cover all 22 figures of the range plus 4 rows with no figure.

| Figure | Rows | What the SVG shows, and the result |
|---|---|---|
| 154 | 2702, 2710, 2739 | three round lamps, red top, yellow middle, green bottom; consistent |
| 160 | 2708, 2815, 2816 | A plain yellow disc, B yellow pedestrian, C yellow bicycle, labels on the right; consistent |
| 162 | 2716, 2760, 2766, 2768 | two lamps either side of a white post, left one red, right one dark; consistent |
| 156 | 2721, 2722, 2725, 2726, 2737 | horizontal white bar in the top disc, yellow triangle in the middle, vertical white bar in the bottom disc; "in alto" = stop and "in basso" = go are right |
| 159 | 2772, 2778, 2783 | A: red X, green down arrow, yellow diagonal arrow; B: gantry over four lanes (X, yellow, green, green); consistent |
| 157 | 2788, 2793 | red and yellow standing figure, green walking figure; consistent |
| 158 | 2807, 2811 | bicycle outline in red, yellow, green, no motor; consistent |
| 161 | 2826, 2831 | white 50, 40, 30 on black discs; consistent |
| 383 | 2855, 2859 | officer from the front, both arms horizontal; consistent (red for those facing his chest or back) |
| 384 | 2862, 2866 | top view; cap peak points east, arms run north-south, so his left and right are the two arms of that road; "from his left or his right = parallel to the arms = green" is right |
| 385 | 2873 | officer from the front, one arm straight up, the other down; consistent |
| 386 | 2877, 2879, 2884 | top view; cap peak points east, left arm out to the north (his left), right arm forward; the Why gives way only to traffic from his left, as the answer key does |
| 184 | 2905, 2910 | green panel, FIRENZE 180, BOLOGNA 285, MILANO 472; consistent |
| 199 | 2921 | green plate, E 55; consistent |
| 201 | 2931 | blue plate, SS 2; consistent |
| 203 | 2941 | white plate, black border, SC 19; consistent |
| 260 | 2949 | brown sign, white box, tent above caravan, no red ring; consistent |
| 274 | 2957 | POLIZIA STRADALE, rows località / indirizzo / telefoni; consistent |
| 153 | 2967 | blue square, white arrow up; "quadrata e non rotonda" matches the drawing |
| 152 | 2973, 2977 | A arrow tip on the left, B arrow tip on the right; consistent |
| 206 | 2984, 2988 | white box 54 on the left, green PIACENZA 4 on the right; consistent |
| 272 | 2996 | orange panel, black TAXI, no ring; consistent |
| none | 2841, 2844, 2849, 2899 | no figure; rule and polarity agree with the answer |

### Result

| Item | Count |
|---|---|
| Fixes re-checked | 0 |
| Fixes found wrong and corrected | 0 |
| Unchanged entries checked in full | 40 (36 with a figure, 4 without) |
| New Class A | 0 |
| New Class B | 0 |

Notes:

- Row 2817 (5cde2dc39f) is not checked and has no Italian Why; it is outside the scope, as the auditor said.
- The two Class C notes stand. Nothing else to add.
- The auditor's verdict for this part holds: Class A = 0, Class B = 0, no fixes.
