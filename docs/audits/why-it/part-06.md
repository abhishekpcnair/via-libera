# D-13 audit of the Italian Why, part 06

## Scope
- `content/quiz.json` rows 1800..2099 (0-based), only rows with checked=1: 292 statements (8 rows in the range are not checked and were skipped).
- Text audited: `content/lang/it/why.json[qid]`, read-only. Every entry was read against its statement and answer, not a sample.
- All 292 statements have a figure. 22 figures: 95, 96, 98, 99, 100, 101, 102, 103, 104, 971, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116.

## How the figures were seen
- For each of the 22 figures the entry in `content/fig/index.json` (it/en alt, mustShow) was read and the SVG source `content/fig/<n>.svg` was opened and read as drawing code (shapes, coordinates, transforms, colours). The SVGs were not rendered to pixels.
- Points confirmed from the source: 95 arrow is mirrored and points right; 96 stem rises and bends right; 98 stem splits left and right with no straight arrow; 99/100 straight arrow with branch right/left; 101/102 diagonal arrow down-left/down-right; 103 two diagonal arrows down from one apex; 104 and 971-A three white arrows anticlockwise on blue, 971-B triangle with red border and black arrows, labels A and B; 105 white 30 on blue, no red border; 106 same with red diagonal band; 107 tyre with chains (only the start and end of this long file were read); 108/109 pedestrian (109 with red band); 110/111 bicycle (111 with red band); 112/114 vertical white line, pedestrian left, bicycle right (114 with red band); 113/115 pedestrian above bicycle, no line (115 with red band); 116 horse with rider.

## Counts
| Class | Count |
|---|---|
| Checked | 292 |
| A (contradicts answer, wrong rule, figure described wrongly) | 0 |
| B (unclear, or explains another statement) | 1 |
| C (style only, not fixed) | 1 |
| Fixes written to `fix-06.json` | 1 |

Figure rows checked: 292 of 292 (class A on figure statements: 0).

## Class A
None.

## Class B
- `db743adf44` (row 1967, fig 104, FALSO) "Il segnale raffigurato è integrato con un segnale di PASSAGGIO OBBLIGATORIO A SINISTRA"
  - Old: "Perché nella rotatoria si gira nel verso delle frecce e l'isola centrale resta a sinistra. Il segnale non è integrato con PASSAGGIO OBBLIGATORIO A SINISTRA."
  - New: "Perché nella rotatoria si gira in senso antiorario, come mostrano le frecce: si passa a destra dell'isola centrale, non a sinistra. Il segnale non è integrato con PASSAGGIO OBBLIGATORIO A SINISTRA."
  - Reason: the rule is right, but "the island stays on the left" next to "not PASSAGGIO OBBLIGATORIO A SINISTRA" reads like a contradiction to a learner. The new text says on which side one passes.

## Class C (noted, not fixed)
- `27e5c60984` (row 1825, fig 96): "Anche andare diritto è vietato" - the "Anche" is loose; the meaning is still correct.

## Notes
- Polarity: every Why agrees with the answer key in this range.
- Simplifications accepted as correct at A2-B1 level: "i dischi blu sono segnali di obbligo", "i segnali di divieto sono rotondi con bordo rosso", "percorso riservato agli animali" for fig 116 (animali da soma o da sella).

## Verification (second SME)

### How the figures were seen
- All 22 SVGs were rendered to pixels (headless Chromium, one contact sheet kept outside the repo) and looked at. The source of 95, 96, 98, 99, 100, 101, 102, 103 and 104 was also read as code.
- The render confirms the first auditor's reading: 95 arrow points right; 96 rises and bends right; 98 splits left and right, no straight arrow; 99 / 100 straight arrow with branch right / left; 101 / 102 diagonal arrow down-left / down-right; 103 two arrows down from one apex; 104 and 971-A three white arrows anticlockwise; 971-B red-bordered triangle, labels A and B; 105 white 30, no red border; 106, 109, 111, 114, 115 red diagonal band; 107 tyre with chains; 112 / 114 vertical white line, pedestrian left, bicycle right; 113 / 115 pedestrian above bicycle, no line; 116 horse with rider.

### Fix re-checked (1)
- `db743adf44` (row 1967, fig 104, FALSO): the new text is correct and agrees with the answer. The arrows in the figure turn anticlockwise, so the central island stays on the driver's left and the driver passes to its right. The new text does not contradict the statement's answer and adds no wrong rule. Kept as written. Wrong fixes: 0.

### Unchanged entries re-checked
All 292 checked entries were read again against statement, answer and rendered figure. The 46 below were checked line by line (every figure is covered), chosen for polarity traps, left/right wording and placement rules:

| Fig | Rows |
|---|---|
| 95 | 1803, 1808 |
| 96 | 1811, 1819, 1825, 1835 |
| 98 | 1840, 1853, 1861 |
| 99 | 1863, 1875 |
| 100 | 1889, 1895, 1903 |
| 101 | 1913, 1921, 1922 |
| 102 | 1933, 1940 |
| 103 | 1944, 1950 |
| 104 | 1955, 1966, 1970 |
| 971 | 1963 |
| 105 | 1974, 1979, 1986, 1992 |
| 106 | 2003, 2009 |
| 107 | 2010, 2014 |
| 108 | 2025 |
| 109 | 2032 |
| 110 | 2037, 2044 |
| 111 | 2052 |
| 112 | 2061, 2063 |
| 113 | 2068, 2074 |
| 114 | 2077 |
| 115 | 2086 |
| 116 | 2091, 2094 |

- Left/right pairs agree with the figure and the answer: 1913 / 1921 (fig 101: pass on the left, obstacle stays on the right), 1933 / 1940 (fig 102: the reverse).
- Minimum speed (105 / 106): every Why treats 30 as a minimum and keeps "within the road's maximum limits" where the statement needs it (1974, 1988, 2003).
- Separated and shared paths: Whys for 112 / 114 rely on the dividing line, Whys for 113 / 115 on its absence; both match the drawings.
- New Class A found: 0. No fix added.

### Notes (not fixed)
- `9dfa40cb9d` (row 2086, fig 115, FALSO): "Il segnale non si mette all'inizio del percorso" answers "start" while the statement says "in corrispondenza di un percorso". Meaning is still right (the red band marks the end). Class C.
- `27e5c60984` (row 1825): agree with the first auditor, Class C.
- The 8 rows with checked=0 (2017, 2038, 2040, 2049, 2057, 2060, 2069, 2084) have no Italian Why and were not audited.

### Counts
| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Wrong fixes corrected | 0 |
| Unchanged entries checked line by line | 46 |
| New Class A | 0 |
| `fix-06.json` entries after verification | 1 (unchanged) |
