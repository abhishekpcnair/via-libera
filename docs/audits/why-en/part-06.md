# Why (English) audit, part 06

## Scope
- `content/quiz.json` rows 1800..2099 (0-based), only rows with checked=1: 292 statements (8 rows skipped, checked=0).
- Text audited: `content/lang/en/why.json`, read-only. Every entry in scope was read against its statement and answer, not a sample. No entry is missing.
- Chapter 3: mandatory signs, figures 95 to 116 and the double figure 971. All 292 statements have a figure.

## Counts
| Class | Count |
|---|---|
| Checked | 292 |
| A (contradicts the answer, wrong rule, or wrong figure detail) | 2 |
| B (unclear plain English, or explains another statement) | 5 |
| C (style only, not fixed) | noted below |

Fixes written to `fix-06.json`: 7 (2 A, 5 B).

## Figure rows checked
292 statements on 22 figures. How the figure was seen: the SVG source of each file in `content/fig/` was read element by element (discs, arrow paths and arrowhead points, mirror transforms, red end bands, text), together with the en alt and mustShow in `content/fig/index.json`. The figures were not rendered to pixels.

| Figure | What the SVG shows | Why agrees |
|---|---|---|
| 95 | blue disc, horizontal arrow to the right (left arrow mirrored) | yes |
| 96 | blue disc, arrow rising then bending right | yes |
| 98 | blue disc, stem splitting into a left and a right arrow, no straight arrow | yes |
| 99 | blue disc, straight arrow with a branch to the right | yes |
| 100 | blue disc, straight arrow with a branch to the left (99 mirrored) | yes |
| 101 | blue disc, one diagonal arrow pointing down-left, no obstacle drawn | 2 fixes (1 A, 1 B) |
| 102 | blue disc, one diagonal arrow pointing down-right, no obstacle drawn | 1 fix (B) |
| 103 | blue disc, two diagonal arrows down-left and down-right from one apex | yes |
| 104 | blue disc, three curved arrows in a ring, anticlockwise | yes |
| 971 | A: blue disc with three ring arrows; B: red-bordered triangle with three black ring arrows | yes |
| 105 | blue disc, white 30, no red border, no band | 2 fixes (B) |
| 106 | blue disc, white 30, red diagonal band | 1 fix (A) |
| 107 | blue disc, tyre with chains | yes |
| 108 | blue disc, pedestrian | yes |
| 109 | 108 with a red diagonal band | yes |
| 110 | blue disc, bicycle | yes |
| 111 | 110 with a red diagonal band | yes |
| 112 | blue disc, vertical white line, pedestrian left, bicycle right | yes |
| 113 | blue disc, pedestrian above bicycle, no line | yes |
| 114 | 112 with a red diagonal band | yes |
| 115 | 113 with a red diagonal band | yes |
| 116 | blue disc, horse with rider | yes |

One B on figure 98 is a wording fix, not a figure mismatch.

## Class A
- `d839ce99dd` (row 1922, figure 101, FALSO): "Il segnale raffigurato indica direzione obbligatoria a sinistra"
  - Old: A diagonal arrow pointing down means 'passaggio obbligatorio' (pass the obstacle on the left); a compulsory direction arrow points up or bends.
  - New: A diagonal arrow pointing down means 'passaggio obbligatorio': pass the obstacle on the left. A compulsory direction arrow points straight up, sideways or bends.
  - Reason: wrong rule detail. The compulsory direction left and right signs have a horizontal arrow (figure 95 in this same block), which neither points up nor bends. The old text describes the very sign the statement names in a way that does not match it.
- `e27e49fd5d` (row 2003, figure 106, VERO): "Il segnale raffigurato consente di circolare a velocità superiore a quella indicata"
  - Old: The red bar ends the minimum-speed obligation, so you may now drive faster than 30 km/h, within the road's maximum limits.
  - New: The red bar ends only the minimum speed. Driving faster than 30 km/h is still allowed, within the road's maximum limits.
  - Reason: wrong rule by implication. "So you may now" says that going above 30 km/h starts to be allowed at this sign, as if the minimum limit had been a ceiling. Going faster was always allowed; what ends is the ban on going slower. This is the minimum/maximum confusion the figure 105 and 106 statements test (`845ed64cfa`, `b823351be3`, `dcd6cfa86d`). The answer itself is not contradicted; classed A because the reason teaches the wrong rule.

## Class B
- `eeebc3eadf` (row 1905, figure 101, VERO): "Il segnale raffigurato obbliga i conducenti a passare a sinistra di un ostacolo"
  - Old: You must pass on the left of the obstacle shown.
  - New: The arrow points down and to the left: you must pass on the left of the obstacle.
  - Reason: the figure shows only an arrow; "the obstacle shown" sends the learner looking for an obstacle in the picture.
- `883a169062` (row 1925, figure 102, VERO): "Il segnale raffigurato obbliga i conducenti a passare a destra di un ostacolo"
  - Old: You must pass on the right of the obstacle shown.
  - New: The arrow points down and to the right: you must pass on the right of the obstacle.
  - Reason: same as above.
- `4db79d90a3` (row 1860, figure 98, FALSO): "Il segnale raffigurato indica che è consentito passare sia a destra che a sinistra della striscia continua"
  - Old: It concerns junction directions, not crossing a continuous line.
  - New: It shows the directions allowed at a junction. It has nothing to do with passing on either side of a continuous line.
  - Reason: the statement is about passing on either side of the line, not about crossing it; the old text answers a different statement.
- `a15be89f07` (row 1975, figure 105, VERO): "Il segnale raffigurato indica il limite di velocità al di sotto del quale è vietato circolare"
  - Old: Below the figure shown it is forbidden to drive.
  - New: 30 is a minimum speed: driving slower than that is forbidden.
  - Reason: inverted word order, and "figure" reads as the picture in an app where every sign is a figure.
- `37e315f1e5` (row 1997, figure 105, FALSO): "Il segnale raffigurato consente di circolare a velocità inferiore a quella indicata"
  - Old: Slower than the figure is not allowed.
  - New: 30 km/h is the minimum, so driving slower than that is not allowed.
  - Reason: same "figure" ambiguity, and no reason given.

## Class C (not fixed)
- Bare denials that are correct but give no reason, for example `28f1f623b9`, `1977270ef2` (101), `d3d8edc7cc`, `6a8b003ead`, `70716f33c3`, `2f1fb1e37c` (102), `9acdd7c993` (99), `dc6d2223ba` (100), `db743adf44`, `4c5943ad99`, `9631ad218f` (104). The Italian fix for `db743adf44` gives the reason (anticlockwise ring, the island is passed on the right); the English could take the same line later.
- "the figure shown" for the number 30 also in `76c2b2afc7` and `d16998a938` (105). Readable in context because the speed follows; left as is.
- "It marks an end" without saying of what in `ff95c2d608` (111) and `367d2591fc` (115).
- `27e5c60984` (96): "Straight on is also banned" is correct; "also" refers to the left turn, which the text does not name.

## Verification

Second SME pass. Sources: `content/quiz.json` rows 1800..2099, `content/lang/en/why.json`, `fix-06.json`, and the SVG source of figures 95, 96, 98, 101 to 106, 112 to 114 and 971 (read element by element, not rendered).

### Fixes re-checked (7)
All 7 hold against statement, answer and figure. No fix was changed.

| qid | Row | Fig | Answer | Result |
|---|---|---|---|---|
| `d839ce99dd` | 1922 | 101 | FALSO | Correct. Arrow runs from top right to bottom left; the compulsory-direction signs in this block have a horizontal arrow (95) or a bent one (96), so "straight up, sideways or bends" is right. Class A kept. |
| `e27e49fd5d` | 2003 | 106 | VERO | Correct. 30 with a red band ends the minimum only; faster was already allowed. Class A kept, though it is the weaker of the two: the old text did not contradict the answer, it implied a wrong rule. |
| `eeebc3eadf` | 1905 | 101 | VERO | Correct. Arrow points down-left, no obstacle drawn. |
| `883a169062` | 1925 | 102 | VERO | Correct. 102 is 101 mirrored: arrow points down-right. |
| `4db79d90a3` | 1860 | 98 | FALSO | Correct. Two arrows left and right, no straight arrow. |
| `a15be89f07` | 1975 | 105 | VERO | Correct. White 30 on blue, no band: minimum speed. |
| `37e315f1e5` | 1997 | 105 | FALSO | Correct. |

### Unchanged entries checked for missed Class A
All 285 unchanged entries in scope were read again against statement and answer. The 40 below were also checked against the figure source. All are figure rows.

| Fig | Rows | Result |
|---|---|---|
| 95 | 1800, 1805, 1807, 1808 | agree (arrow points right) |
| 96 | 1811, 1824, 1825, 1835, 1838 | agree (stem up, bend to the right) |
| 98 | 1840, 1853, 1858, 1861 | agree |
| 99 | 1873, 1882 | agree |
| 100 | 1889, 1894, 1904 | agree |
| 101 | 1913, 1914, 1921, 1924 | agree (pass left, obstacle stays on the right) |
| 102 | 1933, 1940, 1941 | agree |
| 103 | 1944, 1950 | agree |
| 104 / 971 | 1955, 1963, 1966, 1967, 1973 | agree (ring arrows anticlockwise) |
| 105 | 1974, 1988, 1992 | agree |
| 106 | 2001, 2002, 2009 | agree |
| 112 / 113 | 2061, 2063, 2070 | agree (112 has the dividing line and no band; 113 has no line) |
| 114 / 115 | 2081, 2086 | agree (red band on both) |

Missed Class A: 0. No fix added.

Style notes only (Class C, not fixed): `eff028fbba` (row 2019, figure 107) says "It requires chains" where the sign accepts chains or winter tyres; `200a31d9c7` (row 2001, figure 106) says "the speed shown earlier" though the 30 is on this sign too.

### Final counts
| | Count |
|---|---|
| Checked | 292 |
| Class A | 2 |
| Class B | 5 |
| Fixes in `fix-06.json` | 7 |
| Wrong fixes corrected | 0 |
| Missed Class A added | 0 |
