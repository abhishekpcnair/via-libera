# English Why audit (DEF-28) - part 10

Scope: quiz.json rows 3000..3299, checked=1 only. Text audited: content/lang/en/why.json.

## Counts

| Item | Count |
|---|---|
| Entries checked | 296 |
| Rows with a figure (index.json and SVG opened) | 296 |
| Class A (contradicts answer, wrong rule, wrong figure detail) | 2 |
| Class B (unclear English or explains another statement) | 6 |
| Fixes written to fix-10.json | 8 |

Figures covered: 272, 253, 254, 282, 166-174, 182, 183, 186, 187, 189, 193, 194, 197, 200, 207, 210, 214, 216-220, 224, 225. No missing Why text in the range.

## Class A

### 5d5648a788 (row 3071, figure 169, answer VERO)

- Statement: Il segnale raffigurato vieta agli autocarri di massa a pieno carico superiore a 3,5 tonnellate di proseguire diritto per Avezzano
- Old: The truck symbol with 3.5 t means heavy lorries cannot go straight for Avezzano.
- New: The no-lorries disc on the straight arrow bans lorries over 3.5 t (the standard meaning of that symbol) from going straight on towards Avezzano.
- Reason: The old text said the truck symbol carries a '3.5 t' figure. Figure 169 shows only the no-lorries disc (red ring, black lorry) with no mass written; 3.5 t is the default meaning of the symbol.

### 10211a445b (row 3180, figure 187, answer FALSO)

- Statement: Il segnale raffigurato consente il transito solo ai residenti
- Old: 'Solo' makes it false: other categories shown on the sign may enter too.
- New: 'Solo' makes it false: the panel admits vehicles serving disabled people, police and emergency vehicles, and goods vehicles at set hours. Residents are not even listed.
- Reason: The old text said 'other categories shown on the sign may enter too', implying residents are one of the listed categories. The panel of figure 187 lists disabled-service, emergency and goods vehicles only.

## Class B

### 457272f59c (row 3034, figure 282, answer FALSO)

- Statement: Il segnale raffigurato è posto a 2 chilometri dal segnale di lavori in corso
- Old: The distance given is about the diversion, not the roadworks sign.
- New: 2 km is the length of the diversion; it says nothing about how far the roadworks sign is.
- Reason: Vague: did not say what the 2 km is.

### ca59b58fe5 (row 3090, figure 170, answer FALSO)

- Statement: Il segnale raffigurato preavvisa un incrocio urbano con zona residenziale a sinistra
- Old: It is an out-of-town junction sign, not a residential area.
- New: The blue background means a junction on an out-of-town road, and the brown box on the left is a tourist site, not a residential zone.
- Reason: Compared a sign with an area; did not say why it is out-of-town or what the left box is.

### 7701b24715 (row 3100, figure 171, answer FALSO)

- Statement: Il segnale raffigurato preavvisa un obbligo di invertire il senso di marcia
- Old: It is a lane choice for destinations, not an order to reverse.
- New: It tells you which lane to take for each destination; it is not an order to turn back.
- Reason: 'Reverse' reads as reverse gear; the statement is about turning back.

### 2d40ba1609 (row 3103, figure 172, answer VERO)

- Statement: Il segnale raffigurato nelle strade urbane a più corsie consente di immettersi nelle corsie di canalizzazione
- Old: On multi-lane urban roads it lets you enter the channelling lanes.
- New: On urban roads with several lanes it helps you move into the right lane for your destination before the junction.
- Reason: 'Channelling lanes' is jargon for a learner.

### bfa25adfa1 (row 3110, figure 172, answer FALSO)

- Statement: Il segnale raffigurato indica nelle corsie laterali di invertire il senso di marcia
- Old: It does not ask for reversing; side lanes lead to the destinations shown.
- New: The side lanes lead left to Terni and right to the centre; nothing tells you to turn back.
- Reason: 'Reversing' reads as reverse gear; made it concrete with the figure.

### c394f8dd9c (row 3137, figure 174, answer FALSO)

- Statement: Il segnale raffigurato si trova solo su strade a senso unico
- Old: 'Solo' makes it false: it can be on any urban road with such junction.
- New: 'Solo' makes it false: this junction sign can also stand on two-way roads.
- Reason: Broken grammar ('with such junction').

## Notes

- All other entries agree with the answer, the rule and the figure as drawn (texts in each SVG were compared with the place names, distances and numbers quoted in the Why).
- Row 3001 (taxi sign, 'has its own light', FALSO): the Why agrees with the recorded answer; not changed.

## Verification

Second SME pass over rows 3000..3299.

### Fixes re-checked (8)

Each fix was read again against the Italian statement, the recorded answer and the figure (index.json entry and SVG source).

| Entry | Row | Figure | Result |
|---|---|---|---|
| 5d5648a788 | 3071 | 169 | correct: the SVG has the no-lorries disc on the straight arrow and no mass figure; Avezzano is straight on |
| 10211a445b | 3180 | 187 | correct: the panel lists disabled-service, police and emergency, and goods vehicles with hours; no residents row (that row is in figure 186, not 187) |
| 457272f59c | 3034 | 282 | correct: lower plate 2 km between two up arrows is the diversion length |
| ca59b58fe5 | 3090 | 170 | correct: blue panel, brown box 'nuraghe Speranza' on the left |
| 7701b24715 | 3100 | 171 | correct |
| 2d40ba1609 | 3103 | 172 | reworded: 'the right lane for your destination' could be read as the right-hand lane, and figure 172 has a right-hand lane for the centre. Now: 'On urban roads with several lanes it helps you move into the correct lane for your destination before the junction.' |
| bfa25adfa1 | 3110 | 172 | correct: left lane TERNI with left arrow, right lane centro with right arrow |
| c394f8dd9c | 3137 | 174 | correct |

Wrong fixes: 1 (2d40ba1609, ambiguous wording, corrected in fix-10.json). No fix contradicted the answer or the figure. The class of each entry stays as first recorded.

### Unchanged entries checked (40, all figure rows)

Rows 3028, 3033 (282); 3037, 3043 (166); 3047, 3049, 3052, 3056, 3057 (167); 3061, 3062 (168); 3072, 3073, 3074, 3075 (169); 3081, 3083, 3087 (170); 3093, 3094, 3095 (171); 3104, 3109, 3112 (172); 3123, 3127, 3128 (173); 3134, 3141 (174); 3143, 3148 (182); 3153, 3160 (183); 3166 (186); 3177 (187); 3183, 3188 (189); 3193, 3197 (193); 3216 (197).

SVG source opened for figures 166-174, 183, 189, 193, 197, 210, 214, 224, 225, 282; index.json entry and SVG text for 182, 186, 187 and the rest. Directions (left, right, straight), lane positions, first and second junction or exit, place names, distances and numbers quoted in each Why match the figure and the recorded answer. The other unchanged entries in the range were also read against statement and answer; none contradicts it.

Missed Class A: 0. No fix added.

Remark, no change: row 3087 (figure 170) says the brown box is 'a tourist place, which is not necessarily a seaside resort'; the box reads 'nuraghe Speranza', an archaeological site. The Why is not wrong, only less concrete than it could be.

### Final counts

| Item | Count |
|---|---|
| Entries checked | 296 |
| Class A | 2 |
| Class B | 6 |
| Fixes in fix-10.json | 8 |
| Wrong fixes corrected | 1 |
| Missed Class A added | 0 |
