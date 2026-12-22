# D-13 audit of the Italian Why, part 21

## Scope

- content/quiz.json "q" rows 6300..6599 (0-based), only rows with checked=1: 289 rows (11 rows in the range are not checked and were skipped).
- Chapters 19 (points, licence validity), 20 (accident causes, rain, snow, ice, fog, accidents, tunnels) and 21 (fitness to drive, first aid, alcohol, lenses).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing, all start with "Perché".

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 1 |
| C (style only, not fixed) | 2 |

Fixes written: 1 (fix-21.json).

## Figure rows checked

0. No row in this range has a figure, so no index.json entry or SVG applied.

## Class A

None.

## Class B

| qid | Row | Old | New | Reason |
|---|---|---|---|---|
| 9d18861149 | 6399 | Perché frenare a fondo durante una sbandata la rende più grave. Bisogna togliere il piede e correggere con lo sterzo. | Perché frenare a fondo durante una sbandata la rende più grave. Bisogna togliere il piede dall'acceleratore e correggere con lo sterzo, senza movimenti bruschi. | "togliere il piede" does not say from which pedal; in a sentence about braking a learner can read it either way. |

## Class C (not fixed)

- 1a2115ef14 (row 6403): "le marce basse frenano con il motore" is loose wording for "usano il freno motore"; the meaning is clear.
- c75e25a4d7 (row 6557): "si aiuta il ferito contro lo shock" is vague next to the statement's "misure anti-shock"; not wrong.

## Rules checked

Points: 20 at issue, double in the first three years, 15 maximum for several violations at once, back to 20 after two clean years, course recovers 6 points for A/B. Validity of B: 10 years up to 50, 5 from 50 to 70, 3 from 70 to 80, 2 after 80; BS 5 years up to 70. New drivers: 100 km/h motorway, 90 km/h main extra-urban roads. Warning triangle: required outside built-up areas. The Why texts agree with these.

## Verification (second SME)

### Fixes re-checked: 1

- 9d18861149 (row 6399, answer FALSO): the new text agrees with the statement and the answer (no hard braking in a skid on snow; lift off the accelerator, steer gently). Kept as written. fix-21.json is unchanged.

Wrong fixes: 0.

### Figure rows: correction to the report

The line "No row in this range has a figure" is not accurate. Three rows have a figure:

| Row | qid | Figure | Answer | checked |
|---|---|---|---|---|
| 6457 | d86f35af86 | 334 (tunnel escape route) | VERO | 0 |
| 6458 | 45d85a562b | 335 (tunnel extinguisher) | VERO | 0 |
| 6459 | 9a21659eb1 | 334 | FALSO | 0 |

- All three are unverified rows (checked=0) and have no entry in content/lang/it/why.json, so there is no Why to audit. The other 8 unchecked rows in the range also have no Why.
- How I saw the figures: read the SVG source of content/fig/334.svg and 335.svg and compared with content/fig/index.json. 334 is a green panel with a white inner border, a white door and a running figure, with no arrow pointing back. 335 is a white panel with a black border, a black extinguisher and red flames. Both match their index.json entries and the three answers.
- Result: 0 figure Why texts exist in this range; 0 Class A on figure rows.

### Unchanged entries re-checked: 40

Each read against statement, answer and rule. Rows:

6300, 6303, 6306, 6312, 6313, 6323, 6327, 6331, 6333, 6335, 6336, 6337, 6341, 6348, 6349, 6355, 6357, 6365, 6371, 6380, 6384, 6387, 6406, 6408, 6429, 6431, 6433, 6447, 6448, 6452, 6460, 6484, 6486, 6517, 6537, 6547, 6549, 6575, 6577, 6598.

- Class A found: 0. No fix added.
- Rules confirmed: 6 points per course and 20 maximum (6312); 15-point cap (6306, 6313); new-driver limits 100 and 90 km/h for three years (6336); BS five years up to 70 (6348); two years after 80 (6355); triangle required outside built-up areas, day and night (6431, 6433); alcohol limit applies to vehicles without an engine (6486).
- Notes, not fixed:
  - 6517 (2820d41de7): the Why says a conscious casualty with heavy bleeding can be given a little water. This follows the official answer (FALSO on "assolutamente"); it is not general first-aid advice. Polarity is right.
  - 6452 (da7db46bca): "il freno di stazionamento si usa da fermi" is loose but not wrong.

### Counts

| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Wrong fixes corrected | 0 |
| Unchanged entries re-checked | 40 |
| New Class A | 0 |
| Fixes in fix-21.json after verification | 1 |
