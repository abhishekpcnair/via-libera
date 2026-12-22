# D-13 audit of the Italian Why, part 22

## Scope

- content/quiz.json "q" rows 6600..6899 (0-based), only rows with checked=1: 296 rows. Rows 6639, 6642, 6653 and 6654 are not checked and were skipped.
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.
- Rows 6885 and 6886 repeat the qids of rows 6864 and 6865 (03b62f4f80, 4d79cc4529): 294 distinct qids.
- Topics: glasses and lenses (end of chapter 21), civil and penal liability, RCA insurance, guarantee fund, optional policies, massimali, bonus malus, attention and distraction (chapter 22), fuel consumption, noise, air pollution, waste and road-care bans (chapter 23), grip and stability in curves (start of chapter 24).

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 0 |
| C (style only, not fixed) | 3 |

Fixes written: 0 (fix-22.json is an empty object).

## Figure rows checked

No row in this scope has a figure (figure field empty on all 296 rows), so there was no index.json entry or SVG to compare.

## Class A

None.

## Class B

None.

## Class C (not fixed)

- ffe0b58557 (row 6700): "Pericoli possono venire da davanti" lacks the article ("I pericoli"). Meaning is clear.
- a0f419a041 (row 6771): the two sentences (horn only when needed; flashing the headlights can replace it also by day) answer the "solamente di notte" trap but in a slightly roundabout order. Rule and polarity are correct.
- 3f4ac727e3 (row 6800): "Inquinano molto, non zero" is terse. Meaning is clear.

## Verification
Second SME pass on rows 6600..6899.

### Fixes re-checked: 0, wrong: 0
- `fix-22.json` is an empty object, so there was no fix to re-check. It stays empty.

### Unchanged entries checked for Class A: 40, misses: 0
- Figure rows: none. The figure column of `content/quiz.json` was read for all 300 rows and is 0 on every one, so no SVG and no `content/fig/index.json` entry applies to this part.
- 40 statements without a figure, across the range: rows 6600, 6607, 6614, 6618, 6622, 6630, 6632, 6636, 6640, 6644, 6650, 6655, 6658, 6662, 6665, 6669, 6677, 6681, 6685, 6692, 6696, 6724, 6726, 6732, 6746, 6761, 6771, 6782, 6793, 6800, 6812, 6823, 6833, 6845, 6850, 6858, 6870, 6882, 6887, 6898.
- Rules checked:
  - Prescribed glasses or lenses are worn on every road and in all conditions.
  - Paying the damage closes the civil side only; criminal liability is personal, stays with the driver and does not pass to the owner or the insurer.
  - Involuntary damage to things alone is not a crime; arrest and revocation are not automatic.
  - Driver and owner answer together for civil damage; the owner is released if the vehicle was used against his will; heirs can claim after a death.
  - The insurer pays up to the massimale; the rest falls on the person responsible. The premium is what the client pays.
  - Direct compensation: two vehicles, motorcycles included.
  - Expired RCA: no driving and no parking on public roads; confiscation is possible.
  - The guarantee fund covers uninsured and unidentified vehicles, is set by law and is funded from RCA premiums.
  - A theft abroad is reported again in Italy. Bonus malus applies to motorcycles. RCA covers whoever drives, not criminal liability.
  - The certificate is kept on board (answer key VERO; the Why agrees with it).
  - Phone use and number dialling while driving or waiting at a junction are forbidden; look far ahead, not three metres.
  - Alcohol at 0.5 g/l does not improve concentration. Hybrids pollute less.
  - Row 6771: the horn is used only when needed, and short headlight flashes can replace it by day too, so "solamente di notte" is false. The Why agrees with Art. 156.
  - A smaller exhaust pipe is not the way to cut noise. A catalytic converter works only when hot. Euro 0 is the oldest class. Excess emissions: fine and withdrawal of the registration document. The pollen filter cleans cabin air only.
  - Air recirculation in a tunnel queue is useful, not harmful. A vehicle for scrapping goes to an authorised centre or to the dealer when buying another, not only to the maker's dealer.
  - Practice driving is allowed with the foglio rosa.
  - Grip opposes any side slip, wind included; low grip means lower speed everywhere; a passenger does not reduce grip; grip depends on tyre pressure; a wide track makes rollover harder.
- The other 256 checked entries in scope were also read against statement and answer. No Why contradicts its answer or states a wrong rule.
- The four unchecked rows (6639, 6642, 6653, 6654) have no Why entry, as the first report says.

### Notes (not Class A)
- `ce82a36f28` (row 6614): the Why ends with 'La parola "sempre" rende falsa la frase'. The first sentence gives the real reason, so it is not wrong, but the second sentence leans on the trap word (see D-15). Class C here; no fix written.

### Result
| Item | Count |
|---|---|
| Fixes re-checked | 0 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 40 recorded (all 296 read) |
| New Class A | 0 |
| New fixes added | 0 |

Class A for part 22 stays at 0. Class B stays at 0, within the limit of 6 in 300 (D-13).
