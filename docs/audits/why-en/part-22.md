# DEF-28 English Why audit, part 22

Scope: quiz.json rows 6600..6899 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 296 (294 distinct qids; rows 6885 and 6886 repeat the qids of rows 6864 and 6865) |
| Unchecked, skipped | 4 (rows 6639, 6642, 6653, 6654) |
| Figure rows | 0 (no row in this range has a figure) |
| Class A | 0 |
| Class B | 6 |
| Fixes written to fix-22.json | 6 |

Topics covered: glasses and lenses, civil and criminal liability, RCA insurance, attention and distraction, fuel use, noise, air pollution, waste disposal, grip, stability on bends.

## Class A

None. Every text agrees with the answer and states the right rule.

## Class B

### 98554b38e8 (row 6600, no figure, answer FALSO)

- Statement: Durante la guida, si devono usare gli occhiali da vista o le lenti a contatto soltanto in caso di scarsa visibilità
- Old: It applies whenever you drive, not 'only' in poor visibility.
- New: If your licence requires glasses or contact lenses, you must wear them whenever you drive, not only in poor visibility.
- Reason: "It applies" had no clear subject; the text now names the obligation.

### 185c56842a (row 6601, no figure, answer FALSO)

- Statement: Durante la guida, si deve fare uso di occhiali da vista o di lenti a contatto soltanto sulle autostrade e sulle strade extraurbane principali
- Old: It applies on every road, not 'only' on motorways and main roads.
- New: If your licence requires glasses or contact lenses, you must wear them on every road, not only on motorways and main roads.
- Reason: "It applies" had no clear subject; the text now names the obligation.

### 2867386c78 (row 6679, no figure, answer FALSO)

- Statement: I massimali della polizza di assicurazione R.C.A. (responsabilità civile auto) vengono restituiti al cliente alla fine dell'anno, se non si causano incidenti
- Old: Limits are not refunded; the policy offers a ceiling, not savings.
- New: The massimali are the most the insurer will pay out, not money the customer has paid in, so nothing is refunded at the end of the year.
- Reason: "The policy offers a ceiling, not savings" was hard to follow.

### 6c9cd55197 (row 6716, no figure, answer VERO)

- Statement: E' pericoloso, durante la guida, distogliere lo sguardo dalla strada, anche per pochi millisecondi
- Old: At speed, even a fraction of a second without looking is far on the road.
- New: Even in a fraction of a second the vehicle covers several metres, so looking away from the road is dangerous.
- Reason: "Is far on the road" was not clear English.

### 9665e59e75 (row 6748, no figure, answer FALSO)

- Statement: I nostri sensi sono in grado di percepire stimoli di qualunque intensità
- Old: We cannot perceive stimuli of any intensity; some are too weak or too strong.
- New: Our senses have limits: stimuli that are too weak, or outside what we can see and hear, go unnoticed.
- Reason: "Cannot perceive stimuli of any intensity" could be read as perceiving nothing at all.

### a0f419a041 (row 6771, no figure, answer FALSO)

- Statement: Per evitare rumori fastidiosi durante la guida, occorre sostituire il clacson con le luci ad intermittenza, ma solamente di notte
- Old: Flashing lights do not replace the horn only at night; this rule is invented.
- New: There is no rule that swaps the horn for flashing lights only at night. To avoid noise, use the horn only when safety requires it.
- Reason: "Do not replace the horn only at night; this rule is invented" was confusing.

## Verification

Second SME pass. Scope and data as above: `content/quiz.json` rows 6600..6899, `content/lang/en/why.json`. No row in the range has a figure (checked by script: the figure column is 0 on all 300 rows), so there was no drawing to open.

### Fixes re-checked: 6, corrected: 1
- `98554b38e8` (row 6600, FALSO), `185c56842a` (row 6601, FALSO): correct. The duty to wear the prescribed lenses holds whenever and wherever you drive.
- `2867386c78` (row 6679, FALSO): correct. The massimali are the insurer's payout ceiling.
- `6c9cd55197` (row 6716, VERO): correct, agrees with the answer.
- `9665e59e75` (row 6748, FALSO): correct, agrees with the answer.
- `a0f419a041` (row 6771, FALSO): corrected. "There is no rule that swaps the horn for flashing lights" can be read as saying that flashing never stands in for the horn. Brief flashing of the headlights may replace the horn, by day as well as at night; the false part of the statement is "only at night".
  - New: Flashing the headlights may replace the horn by day as well as at night, so 'only at night' is wrong. To avoid noise, use the horn only when safety requires it.

### Unchanged entries checked for Class A: 40, misses: 0
- Figure rows: none in scope.
- 40 statements without a figure, across the range: rows 6606, 6607, 6615, 6618, 6621, 6627, 6630, 6636, 6640, 6643, 6644, 6645, 6650, 6655, 6658, 6665, 6666, 6669, 6673, 6681, 6685, 6687, 6692, 6696, 6713, 6726, 6746, 6761, 6782, 6791, 6793, 6800, 6812, 6823, 6833, 6834, 6850, 6852, 6853, 6858.
- Rules checked: paying damages does not remove criminal liability; criminal liability is personal and does not pass to the owner; the insurer pays up to the massimali; direct compensation needs two vehicles, covers minor injuries to the driver and includes motorcycles; the owner is free of liability if the vehicle was used against his will; no circulation or parking on public roads without RCA, confiscation possible; the guarantee fund is set by law; RCA covers civil liability only, for people and property, whoever drives; a catalytic converter works only when hot; Euro 0 is the oldest standard; recirculation helps in a tunnel queue; excessive emissions bring a fine and withdrawal of the registration document; practising is banned only on some roads; no general 10 m length ban; grip opposes side-wind slides.
- The other 250 unchanged entries in scope were also read against statement and answer. No Why contradicts its answer or the rule.

### New Class B: 1
- `b00030313a` (row 6627, FALSO). Statement: La responsabilità penale connessa al sinistro stradale sorge in ogni caso in cui sia violato il Codice della strada.
  - Old: 'In every case' is wrong: a highway code breach alone is only an administrative offence.
  - New: 'In every case' is wrong: most highway code breaches are administrative offences, not crimes.
  - Reason: the old text overstated the rule. Some highway code breaches are crimes (for example drink-driving above 0.8 g/l). It agrees with the answer, so it is Class B, not Class A.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 296 |
| Fixes re-checked | 6 |
| Fixes wrong or corrected | 1 |
| Unchanged entries checked | 40 recorded (all 290 read) |
| New Class A | 0 |
| New fixes added | 1 (Class B) |
| Class A, final | 0 |
| Class B, final | 7 |
| Entries in `fix-22.json`, final | 7 |

Note for the gate: Class B is now 7 in this part, one above the limit of 6 in 300 set in D-13. All 7 have a fix in `fix-22.json`.
