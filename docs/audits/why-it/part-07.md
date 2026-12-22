# D-13 audit of the Italian Why, part 07

## Scope

- `content/quiz.json` "q", rows 2100..2399 (0-based), only rows with checked=1: 298 rows (297 distinct qids, `5b8914aaeb` appears twice in the range).
- Text audited: `content/lang/it/why.json[qid]`. All 298 rows have a Why.
- Every entry was read against its statement and answer, not a sample.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 1 |
| B (unclear Italian or different statement) | 1 |
| C (style only, not fixed) | 3 |
| No finding | 293 |

Fixes written to `fix-07.json`: 2.

## Figure rows checked

All 298 rows have a figure. 21 figures, each opened in `content/fig/index.json` (it/en alt, mustShow) and as SVG:
117, 118, 119, 120, 150, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 502, 972.

Points verified against the SVG where the Why describes the drawing:

- 42, 43: the distance panel is drawn above the triangle, so "il pannello sopra il triangolo" (7a13c4a37f) is right; 43 has "STOP 320 m", 42 has "320 m" and no STOP.
- 45: black arrow down on the left, red arrow up on the right; "la freccia rossa è quella del tuo senso" is right.
- 53: red arrow down on the left, white arrow up on the right, both the same size (see A below).
- 46: yellow diamond with one black diagonal bar; "rombo giallo barrato" / "fascia nera" are right.
- 47, 48, 49: thin side road at a right angle on both sides / right only / left only.
- 50, 51: oblique branch from the right / from the left.
- 117: blue disc, horse and rider, red diagonal band.
- 118, 119, 120: red ring, texts DOGANA/DOUANE, ALT/POLIZIA, ALT/STAZIONE.
- 150: blue disc with arrow turning right, lorry below the disc, no mass figure drawn (the 3,5 t comes from the statements).
- 972: A = yellow diamond, B = panel with staggered side roads.
- 502: broken white centre line, two lanes, no cycle lane.

## Class A

### fa7b1928b4 (fig 53, VERO)

- Statement: In presenza del segnale raffigurato si può percorrere la strettoia accertandosi di aver avuto la precedenza dai veicoli provenienti di fronte
- Old: Perché la freccia bianca grande è il tuo senso: hai la precedenza, ma controlla che chi viene di fronte si fermi.
- New: Perché la freccia bianca verso l'alto è il tuo senso: hai la precedenza, ma controlla che chi viene di fronte si fermi.
- Reason: in `53.svg` the white and the red arrow have the same size, so "grande" describes the figure wrongly. Colour and direction identify the arrow without doubt. Rule and polarity were already right.

## Class B

### eb332da1f8 (fig 48, FALSO)

- Statement: Il segnale raffigurato preannuncia un'immissione stradale con corsia di accelerazione
- Old: Perché il segnale mostra una strada secondaria che incrocia ad angolo, non un'immissione con corsia di accelerazione.
- New: Perché il segnale mostra una strada secondaria che incrocia ad angolo retto. Un'immissione con corsia di accelerazione ha un altro segnale, con la strada che entra in obliquo.
- Reason: "ad angolo" alone says nothing (every junction has an angle); the difference from the merge sign is the right angle against the oblique branch.

## Class C (noted, not fixed)

- 0a424f6768: "CON" in capitals for emphasis.
- 3ff30dd5a1: "conviene rallentare" is softer than the statement's "invita a rallentare"; meaning holds.
- 4fc103ee54: "si usa a ogni varco doganale" is a loose way to say the sign is not tied to borders with EU countries; polarity and conclusion hold.

## Note for the figure owner (outside this audit's write scope)

- `content/fig/index.json` figure 53, "it" alt says "freccia bianca più grande in su a destra", and the note says "larger white arrow". In `53.svg` the two arrows are the same size. Either the alt or the SVG should change; the Why fix above is correct in both cases.

## Verification (second SME)

How the figures were seen: each of the 21 SVG files in `content/fig/` was opened as source and its shapes, coordinates and text elements read, next to the entry in `content/fig/index.json`.

### Fixes re-checked: 2, wrong: 0

- `fa7b1928b4` (fig 53, VERO): holds. In `53.svg` both arrows have a 70-wide head, a 22-wide shaft and a height of 144, so "grande" was wrong. The white arrow points up on the right, the red one down on the left. The new text keeps the rule (you have priority, check that oncoming traffic stops) and agrees with the answer.
- `eb332da1f8` (fig 48, FALSO): holds. In `48.svg` the side road is a horizontal bar on the right only (x 120..150), at a right angle to the main road. The oblique branch is fig 50/51. The new text agrees with the answer.

`fix-07.json` is unchanged.

### Unchanged entries checked: 40, Class A found: 0

All 296 unchanged entries were read once more against statement and answer. The 40 below were checked point by point against the SVG; they cover all 21 figures.

| Fig | qids | Checked against the SVG |
|---|---|---|
| 117 | b561ceb9a1, 27e7ffb914 | blue disc, rider, red diagonal band |
| 118 | f441d786a0, 4fc103ee54 | DOGANA / DOUANE |
| 119 | f5b055add2, b9160330fa | ALT / POLIZIA |
| 120 | c7896d3d48, 0ce6aa9cdf | ALT / STAZIONE |
| 150 | 4c64450be2, 6ed99cb8c4, 83e04736f5 | arrow turns right, lorry below the blue disc |
| 40 | 4ad2686c78, 9293e8fd84 | triangle point down, no symbol |
| 41 | 497eece27c, 49f148500b | red octagon, STOP |
| 42 | 7a13c4a37f, f8c2dc9f64, d8a4d402a3 | panel "320 m" above the triangle, no STOP |
| 43 | 5546f20f50, 07e32a59c1 | panel "STOP 320 m" |
| 44 | c375d74323, 8e9880c2c6 | black X in a danger triangle |
| 45 | f4fb35781d, 60fa8c6606, dd451a0c8e | black arrow down left, red arrow up right |
| 46 | 5a308d3fe0, 62f8c6c9e1 | yellow diamond, one black diagonal bar |
| 47 | 3aeba5a9b6, e546835ec4 | thin side road on both sides, right angle |
| 48 | 1bfcfcdbf9, 893e7f62a4 | side road on the right only |
| 49 | 79798b6995, a3bbe6404c | side road on the left only |
| 50 | d23edc6c35, 839506cc83 | oblique branch from the lower right |
| 51 | 4c202ba8d3, b9354bb658 | oblique branch from the lower left |
| 52 | b2a3f1f44d, bc6e89084a | yellow diamond, no bar |
| 972 | fbbe4d8a69 | A = diamond, B = staggered side roads |
| 53 | f5de430d4e, b977a527a1 | red down left, white up right |
| 502 | 0f61ca3709, f38f7d0636 | broken centre line, two lanes, no cycle lane |

No fix added.

### Notes

- Rows 2120 (`4dda6b7f88`) and 2383 (`c85636632c`) have checked=0 and no Why; they are outside the audit, as the scope says.
- 42, 43: the Why says the panel is "sopra il triangolo". That matches the SVG. If the figure owner later moves the panel below the triangle, `7a13c4a37f` must change with it.
- The auditor's note on the fig 53 alt ("freccia bianca più grande") stands: the alt and the SVG disagree.
