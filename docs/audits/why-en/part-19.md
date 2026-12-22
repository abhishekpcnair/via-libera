# DEF-28 English Why audit, part 19

Scope: quiz.json rows 5700..5999 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 293 |
| Unchecked, skipped | 7 (rows 5763, 5771, 5780, 5784, 5808, 5936, 5972) |
| Figure rows | 84 (10 figures, each opened: index.json entry and SVG) |
| Class A | 1 |
| Class B | 4 |
| Fixes written to fix-19.json | 5 |

Figures opened: 302, 695, 696, 697, 698, 704, 705, 706, 707, 721. No figure defects found: every SVG matches its index.json entry and the statements that use it. No Class A on a figure row.

Two qids appear twice in the range with the same text and answer (8c3319becb rows 5714 and 5809; 70fee69ea7 rows 5816 and 5837); each Why is correct.

## Class A

### 0e4b9fe4f1 (row 5785, no figure, answer FALSO)

- Statement: Sui rimorchi, il carico trasportato può sporgere dalla parte anteriore fino ai 3/10 della lunghezza del complesso dei veicoli
- Old: The 3/10 allowance is for the rear; a load on a trailer may not project that far at the front, where the limit is smaller.
- New: A load may not stick out at the front at all. The 3/10 allowance is only for the rear, and it is measured on the length of the vehicle itself.
- Reason: Old text said the front has a smaller limit. That is the wrong rule: a load may not project lengthwise beyond the front of the vehicle at all (Codice della Strada art. 164); only a rear overhang is allowed, up to 3/10 of the vehicle's own length, not of the combination.

## Class B

### af167b22f7 (row 5762, no figure, answer VERO)

- Statement: Nei centri abitati il conducente non deve lasciare in sosta un rimorchio staccato dalla motrice, salvo diversa segnalazione
- Old: In towns do not leave a detached trailer parked unless signed.
- New: In towns a trailer detached from its towing vehicle may not be left parked, unless a sign allows it.
- Reason: 'Unless signed' was unclear.

### c436b90459 (row 5724, no figure, answer FALSO)

- Statement: Quando si traina un veicolo guasto, occorre che la distanza fra i due veicoli sia di almeno 3 metri
- Old: Towing is done with a solid connection; no fixed 3 m distance exists.
- New: The law sets no 3-metre minimum distance. The two vehicles are joined by a strong rope, chain, cable or rigid bar that is clearly marked.
- Reason: 'Solid connection' could be read as a rigid bar only.

### 6708aefb78 (row 5721, no figure, answer FALSO)

- Statement: Se si traina un veicolo guasto, munito di servosterzo, lo sterzo risulterà sempre bloccato
- Old: Power steering is not locked but becomes heavy.
- New: The steering is not locked. Without power assistance it is only heavier to turn.
- Reason: Old text said the power steering 'is not locked but becomes heavy'; it is the steering wheel that gets heavy.

### 36dcc98293 (row 5926, no figure, answer FALSO)

- Statement: L’uso dei proiettori a luce abbagliante è necessario nelle gallerie urbane a senso unico
- Old: Tunnels need dipped lights, never main beams.
- New: Tunnels require dipped lights. Main beams are not required there, and in towns they are normally forbidden.
- Reason: 'Never main beams' overstated the rule; the statement is false because main beams are not required, and in a town tunnel they are normally banned.

## Notes

- 19b2071d5b (row 5778, T.A.T.S. boats, 50 cm per side): the Why is correct but does not give the real limit. Left unchanged; the SME may add the figure once confirmed against the T.A.T.S. rules.

## Verification

Second SME pass. Scope and data as above: `content/quiz.json` rows 5700..5999, `content/lang/en/why.json`, `content/fig/index.json`. Figures seen two ways: the SVG source was read, and the ten SVGs were rendered to one PNG sheet and looked at.

### Fixes re-checked: 5, corrected: 0
- `0e4b9fe4f1` (row 5785, FALSO): correct, and Class A stands. Art. 164: no lengthwise projection at the front; at the rear up to 3/10 of the length of the vehicle itself. It agrees with rows 5605 and 5606 of the bank (both VERO).
- `af167b22f7` (row 5762, VERO): correct. Agrees with the answer and keeps "salvo diversa segnalazione".
- `c436b90459` (row 5724, FALSO): correct. Art. 165 names rope, chain, cable or rigid bar, suitably marked, and sets no 3 m minimum.
- `6708aefb78` (row 5721, FALSO): correct. Agrees with row 5708 (VERO: the steering can be heavy).
- `36dcc98293` (row 5926, FALSO): correct. Agrees with row 5830 (dipped lights in tunnels) and row 5921 (main beams normally banned in towns).

### Figure rows checked: 84, misses: 0
All 84 checked figure rows were read with the figure open.
- 302 (rows 5734..5747): square panel, red and white diagonal stripes, four corner holes. The Why texts call it a square striped panel for a rear overhang; they match.
- 695 (rows 5870..5875): lamp with straight horizontal rays, main beam. 696 (rows 5876..5882): lamp with rays slanting down, dipped beam. The two are not swapped in any Why; blue and green are given the right way round.
- 697 (rows 5883..5888): two opposite outline arrows. 698 (rows 5889..5895): two concentric triangles, hazard lights.
- 704 (rows 5945..5954): thermometer in waves, coolant temperature. 705 (rows 5955..5962): battery with minus and plus. 706 (rows 5963..5971): oil can with a drop. 721 (rows 5973..5983): exclamation mark in a circle between two arcs, brakes. 707 (rows 5984..5989): seated person with belt.
- No Why names a shape, colour or part that the drawing does not show. No Why contradicts its answer.

### Unchanged entries without a figure checked for Class A: 40, misses: 0
- Rows: 5711, 5716, 5717, 5718, 5720, 5733, 5751, 5759, 5764, 5765, 5766, 5769, 5770, 5772, 5773, 5774, 5776, 5777, 5778, 5779, 5781, 5783, 5786, 5787, 5797, 5814, 5821, 5822, 5823, 5825, 5843, 5845, 5858, 5868, 5869, 5909, 5914, 5925, 5937, 5995.
- Rules checked: static-risk cover for a detached trailer; category B is enough to tow a broken-down vehicle and its driver needs a licence; type-approved towing parts for any trailer; the seat count includes the driver; nobody rides in a towed caravan; mirrors up to 20 cm beyond the outline; towing ratio 1 with a service brake and 0.5 unbraked; zero alcohol for combinations over 3.5 t; two right-hand lanes for combinations over 7 m; a trailer is a vehicle of its own with its own plate; right-hand mirror when towing a caravan or T.A.T.S.; no towable mass on the document means no towing; rear overhang always signalled; jockey wheel raised while moving; dipped lights or daytime running lights outside towns by day; no lights needed when parked off the carriageway; rear fog light under 50 m; red triangular rear reflectors and white front reflectors on trailers; plate light on with the other lights; fog telltales green (front) and amber (rear); no indicator for a hairpin; indicators when reversing; no main beams in town fog; flashing allowed to signal an overtake; no rear-facing child seat in front without an airbag switch.
- The other 164 checked entries without a figure were also read against statement and answer. No Why contradicts its answer or the rule; one is Class B (below).

### New Class B: 1
- `ebb8dd8d4f` (row 5730, no figure, answer FALSO). Statement: Il numero di persone trasportabili sui motocicli è sempre di due, oltre il conducente.
  - Old: 'Sempre' makes it false: the number of people allowed depends on what the registration document says, and it is not always two passengers.
  - New: A motorcycle carries at most two people, rider included, so never two passengers. The registration document says whether a passenger is allowed.
  - Reason: "not always two passengers" leaves open that a motorcycle may sometimes carry two passengers. The limit is two people in all (art. 53). It agrees with the answer, so it is Class B, not Class A; same treatment as `9a401831f5` in part 18.

### Notes
- `19b2071d5b` (row 5778, T.A.T.S. boats): agrees with the answer. The real side limit could not be confirmed offline; the first auditor's note stands.
- Outside this part: row 4379 (FALSO, "The front overhang is much more limited") has the same defect as `0e4b9fe4f1`. For the auditor of that part.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 293 |
| Fixes re-checked | 5 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 124 recorded (84 figure rows, 40 without a figure); all 288 read |
| New Class A | 0 |
| New fixes added | 1 (Class B) |
| Class A, final | 1 |
| Class B, final | 5 |
| Entries in `fix-19.json`, final | 6 |
