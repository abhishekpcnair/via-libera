# DEF-28 English Why audit, part 13

Scope: quiz.json rows 3900..4199 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 292 |
| Unchecked, skipped | 8 (rows 3913, 3914, 3942, 3963, 4002, 4068, 4075, 4168) |
| Figure rows | 53 (11 figures, each opened: index.json entry and SVG) |
| Class A | 0 |
| Class B | 8 |
| Fixes written to fix-13.json | 8 |

Figures opened: 127, 141, 142, 143, 145, 146, 301, 927, 929, 962, 967. Every SVG matches its index.json entry and the statements that use it.

Speed-limit values in the Why texts were checked against the answers of the paired statements in this range (130/110/90/50, 150 and 70 where signed, 110/90 in precipitation, 100/90 for new drivers, 80/70 with trailer, 45 mopeds, 80 non-light quadricycles, 40 agricultural and working machines). No contradiction found.

## Class A

None.

## Class B

### efefd8a9e7 (row 3993, no figure, answer FALSO)

- Statement: E' obbligatorio ridurre la velocità solo se l'autovettura è scarica
- Old: The load must be considered whether the car is loaded or not; "solo" is wrong.
- New: An empty car is no reason to slow down. A loaded car is the one that needs more care, and speed always depends on road, traffic and weather too.
- Reason: Old text talked about considering the load "whether loaded or not" and did not say plainly why the statement is false.

### 23d1163e88 (row 4045, no figure, answer VERO)

- Statement: Il limite massimo di velocità sulle autostrade è ordinariamente di 130 km/h per le autovetture con carrello appendice
- Old: A car with a luggage carrello appendice keeps the 130 km/h motorway limit.
- New: A small luggage trailer ('carrello appendice') counts as part of the car, so the car keeps its 130 km/h motorway limit.
- Reason: Italian term used as if it were English, with no gloss.

### 6af12df2c7 (row 4051, no figure, answer VERO)

- Statement: Il limite massimo di velocità sulle strade extraurbane principali è di 110 km/h per autovetture con carrello appendice
- Old: A luggage carrello appendice keeps the car's 110 km/h limit on main out-of-town roads.
- New: A small luggage trailer ('carrello appendice') counts as part of the car, so the car keeps its 110 km/h limit on main out-of-town roads.
- Reason: Italian term used as if it were English, with no gloss.

### 51111bc240 (row 4096, no figure, answer FALSO)

- Statement: Su strade extraurbane principali il limite massimo di velocità è di 100 km/h per le autovetture con carrello appendice
- Old: A luggage carrello appendice keeps the 110 km/h limit, not 100.
- New: A small luggage trailer ('carrello appendice') counts as part of the car, so the limit stays 110 km/h, not 100.
- Reason: Italian term used as if it were English, with no gloss.

### bc2cc93ad7 (row 4098, no figure, answer VERO)

- Statement: Il limite massimo di velocità su strade extraurbane secondarie è di 90 km/h per autovetture con carrello appendice
- Old: A luggage carrello appendice keeps the 90 km/h limit.
- New: A small luggage trailer ('carrello appendice') counts as part of the car, so the car keeps its 90 km/h limit on secondary out-of-town roads.
- Reason: Italian term used as if it were English, with no gloss; road type was missing.

### 294cef6b86 (row 4109, no figure, answer FALSO)

- Statement: Su strade extraurbane secondarie il limite massimo di velocità è di 80 km/h per autovetture con carrello appendice
- Old: A luggage carrello appendice keeps the 90 km/h limit, not 80.
- New: A small luggage trailer ('carrello appendice') counts as part of the car, so the limit stays 90 km/h, not 80.
- Reason: Italian term used as if it were English, with no gloss.

### e8706bd524 (row 4140, no figure, answer VERO)

- Statement: Si deve, in particolare, regolare la velocità se si incontra sulla strada il segnale di veicolo fermo (triangolo mobile di pericolo)
- Old: A stationary vehicle sign is a danger, so adjust speed.
- New: The warning triangle means a vehicle is stopped on the road ahead, so you must adjust your speed.
- Reason: Old text said the sign "is a danger", which is unclear.

### b247b63aa1 (row 4157, no figure, answer FALSO)

- Statement: Se si attraversa ad alta velocità un incrocio con precedenza, in caso di incidente la responsabilità sarà del conducente del veicolo che ha impegnato per primo l'incrocio
- Old: Fault is shared; "solo" and arrival time do not decide.
- New: Entering the junction first does not decide who is at fault. Your own high speed can make you share the blame.
- Reason: Old text quoted "solo", a word that is not in this statement.

## Verification

Second SME pass. Each row was re-read against the statement, the answer in `content/quiz.json` and, for figure rows, the SVG source and its entry in `content/fig/index.json`. SVGs were read element by element, not rendered to pixels.

### Fixes re-checked: 8, wrong: 0
- `efefd8a9e7` (row 3993, FALSO): correct. An empty car is not a reason to slow down; the new text says so and agrees with the answer.
- `23d1163e88` (row 4045), `6af12df2c7` (row 4051), `51111bc240` (row 4096), `bc2cc93ad7` (row 4098), `294cef6b86` (row 4109): correct. A carrello appendice counts as part of the towing car, so the car's own limits apply (130, 110, 90). Each value and road type matches its statement and answer.
- `e8706bd524` (row 4140, VERO): correct. The warning triangle marks a stopped vehicle ahead.
- `b247b63aa1` (row 4157, FALSO): correct. Entering first does not settle fault; high speed can bring shared fault. Agrees with rows 4152, 4154, 4155.

`fix-13.json` left as written. All 8 stay Class B.

### Unchanged entries checked for Class A: 62 recorded, misses: 0
- All 50 checked figure statements in scope (rows 3900-3912, 3915-3941, 3943-3949, 4110-4112, 4115-4117). Figures read:
  - 141: tow truck with boom lifting a car, no text or hours. The "three hours" Why (row 3902) is right to say the plate gives no time.
  - 142: one large black arrow pointing down.
  - 143: A reads "tornante", B reads "3 tornanti".
  - 145: "lun - ven", "21,00 - 4,00", street sweeper with brush.
  - 146: A, B, C; thick main road, thin side roads; B and C have the main road turning right.
  - 127: "eccetto" with a bus, panel only.
  - 927, 929, 967: no-entry disc with the "eccetto" bus panel. 962: blue P with the "eccetto" bus panel.
  - 301: three red-ringed discs, 60, 80, 100. Rows 4116 and 4117 describe them correctly.
  - Each Why agrees with the drawing and with the answer.
- 12 statements without a figure: rows 4020, 4029, 4046, 4052, 4057, 4059, 4088, 4103, 4133, 4148, 4151, 4166. Rules checked: non-light quadricycles 80 km/h outside built-up areas; lorries 50 km/h in built-up areas; car with trailer 80 km/h on motorways and 70 km/h on out-of-town roads; motorhomes up to 3.5 t 130 km/h; 110 km/h on motorways in precipitation; lorry-and-trailer combinations 70 km/h outside built-up areas; mopeds 45 km/h; fog limits up to 50 km/h; 110 km/h on main out-of-town roads; agricultural and working machines 40 km/h; brake servo without the engine.
- The other 222 unchanged entries in scope were also read against statement and answer. No Why contradicts its answer or the rule.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 292 |
| Fixes re-checked | 8 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 62 recorded (all 284 read) |
| New Class A | 0 |
| New fixes added | 0 |
| Class A, final | 0 |
| Class B, final | 8 |
| Entries in `fix-13.json`, final | 8 |
