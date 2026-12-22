# D-13 audit of the Italian Why, part 14

## Scope

- content/quiz.json "q" rows 4200..4499 (0-based), only rows with checked=1: 296 rows (rows 4230, 4317, 4376, 4497 are not checked and were skipped).
- Chapters 10 (end), 11 and 12: level crossings, safety distance, reaction/braking/stopping distance, correct use of the road, load, lane changes, turns, lane and carriageway use.
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 2 |
| C (style only, not fixed) | 2 |

Fixes written: 2 (fix-14.json).

## Figure rows checked

23 rows with a figure, 11 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figure | Rows | Content seen in SVG | Result |
|---|---|---|---|
| 676 | 10 | B, E, S in slanted bays beside a two-way road with dashed centre line; E and S nose-in | consistent ("posto inclinato", reverses out, traffic from both directions) |
| 40 | 1 | triangle point down, red border, white centre | consistent (dare precedenza) |
| 554 | 1 | three lanes C, B, A, two dashed lines | consistent |
| 502 | 4 | two lanes, dashed white centre line | consistent (one lane per direction) |
| 559 | 1 | two carriageways, green median, three lanes each | consistent |
| 601 | 1 | N and A, left-turn paths pass in front of the centre point (centre on the vehicle's right) | consistent |
| 602 | 1 | two blue roundabout signs, H from the right goes round the centre and exits downwards | consistent |
| 599 | 1 | A and G, left-turn paths go round the centre point (centre on the left) | consistent |
| 558 | 1 | two carriageways, green median, lanes A and B each | consistent |
| 562 | 1 | three carriageways, two green medians, centre one with double solid line | consistent (centre two-way, sides one-way) |
| 552 | 1 | one carriageway, double solid centre line, three lanes per direction | consistent |

## Class A

None.

## Class B

| qid | Answer | Old | New | Reason |
|---|---|---|---|---|
| 359179553a | FALSO | Perché la corsia di emergenza non si percorre in marcia normale. Non è un caso che cambia la regola della distanza. | Perché la corsia di emergenza non si usa per la marcia normale. La regola della distanza di sicurezza resta la stessa. | "Non è un caso che..." is the idiom for "it is no coincidence that", so the sentence can be read as saying the rule does change. |
| d1135382f8 | FALSO | Perché le luci di emergenza (quattro frecce) servono a segnalare un pericolo. Non si usano solo per il traffico intenso. | Perché le luci di emergenza (quattro frecce) servono a segnalare un pericolo. Il traffico intenso da solo non è un motivo per accenderle. | "Non si usano solo per il traffico intenso" reads as "they are used for heavy traffic and for other things too", the opposite of the meaning. |

## Class C (not fixed)

- 0190767003: says "circa 9 metri al secondo" at 30 km/h; the exact value is 8,3 (the sibling 0989a64c42 says "8-9"). The statement itself uses 9 metres, so left as is.
- 3ee777897f: "scortese" is a courtesy argument rather than the rule; harmless.

## Verification

Second SME pass over rows 4200..4499.

### Fixes re-checked (2)

| qid | Row | Answer | Result |
|---|---|---|---|
| 359179553a | 4249 | FALSO | Correct. The new text denies that the emergency lane calls for a larger distance and no longer carries the "non è un caso che" reading. |
| d1135382f8 | 4457 | FALSO | Correct. "Da solo" keeps the text true for the real use of the hazard lights (sudden queue, danger) and agrees with the answer. |

Wrong fixes: 0. fix-14.json is unchanged.

### Unchanged entries re-checked (40)

All 23 figure rows, each with the SVG source open and the geometry worked out from the coordinates, not from the title or the index note:

| Figure | Rows | Seen in the SVG | Result |
|---|---|---|---|
| 676 | 4341..4350 | S sits in a slanted bay, windscreen towards the kerb, rear towards the road; road above has two lanes and a dashed centre line | Why agrees (reverses out, traffic from both directions) |
| 40 | 4393 | triangle drawn point up then mirrored, so the point is down; red border, white centre | Why agrees (dare precedenza, stop only if needed) |
| 554 | 4468 | three lanes C, B, A, two dashed lines | Why agrees |
| 502 | 4469, 4472, 4494, 4499 | two lanes, one dashed centre line | Why agrees (one lane per direction) |
| 559 | 4471 | green median, three lanes on each carriageway | Why agrees |
| 601 | 4483 | the path from the top passes north-east of the centre point (120,120), so the centre stays on the vehicle's right; labels N and A | Why agrees |
| 602 | 4484 | two blue roundabout signs; H enters from the right, passes north then west of the centre and leaves downwards | Why agrees |
| 599 | 4488 | the path from the top passes west then south of the centre, so the centre stays on the left; labels A and G | Why agrees; "questo è sbagliato" is qualified by "di norma" and matches the sibling row 4533 |
| 558 | 4492 | green median, lanes A and B on each carriageway | Why agrees |
| 562 | 4493 | two green medians; centre carriageway has four lanes and a double solid line, side ones two lanes and no centre line | Why agrees (centre two-way, sides one-way) |
| 552 | 4495 | one carriageway, double solid centre line, three lanes each way | Why agrees |

17 rows without a figure, picked across the range where a number or a rule can go wrong: 4204, 4205, 4215, 4220, 4229, 4231, 4257, 4283, 4292, 4293, 4340, 4370, 4374, 4379, 4381, 4443, 4473. Values checked: 20 m from snow ploughs and salt spreaders, 100 m between goods vehicles over 3.5 t under an overtaking ban, 50 cm side overhang on motorcycles, three tenths rear overhang and none at the front, white and red stripes on the overhang panel, braking distance with the square of the speed. All agree with the answer.

The other 256 checked rows were also read once against statement and answer; nothing found.

New Class A: 0. No fix added.

### Notes

- Figure 676: vehicle B is drawn lengthwise across the slanted bay lines, not inside a bay. No row in this range speaks about B, so no Why is affected; passed to the figure audit as a drawing remark.
- Class C items of the first pass (0190767003, 3ee777897f) stay as they are.

### Counts after verification

| Item | Count |
|---|---|
| Fixes re-checked | 2 |
| Wrong fixes corrected | 0 |
| Unchanged entries re-checked | 40 (23 with a figure) |
| New Class A | 0 |
| Fixes in fix-14.json | 2 |
