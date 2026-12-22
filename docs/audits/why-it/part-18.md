# D-13 audit of the Italian Why, part 18

## Scope

- content/quiz.json "q" rows 5400..5699 (0-based), only rows with checked=1: 286 rows (14 rows are not checked and were skipped).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.
- Topics: no-parking and no-stopping rules, emergency stop, opening doors, obstruction of the carriageway and the warning triangle, high-visibility vest, motorway rules, passengers and animals, motorcycles, load and projecting-load panels, towing, risks from bicycles, mopeds, slow and heavy vehicles, SUVs, lorry blind zones, following an unsafe load.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 1 |
| C (style only, not fixed) | 2 |

Fixes written: 1 (fix-18.json).

## Figure rows checked

14 rows with a figure, 5 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figure | Rows | Content seen in SVG | Result |
|---|---|---|---|
| 302 | 5613, 5614, 5615, 5616 | square panel, red and white diagonal stripes, four corner holes | consistent ("quadrato a strisce bianche e rosse") |
| 304 | 5610, 5617, 5621, 5624 | wide rectangle, yellow and red diagonal stripes | consistent ("lungo, a strisce gialle e rosse", lorries over 3.5 t) |
| 279 | 5618 | red and white chevron panel, blue disc, white arrow down-right | consistent ("disco blu e freccia", road-works vehicles) |
| 305 | 5619, 5622, 5625 | wide yellow rectangle with red border, no symbols | consistent ("giallo con bordo rosso", trailers) |
| 303 | 5620, 5623 | orange plate, black border, 33 over 1203 | consistent ("arancione con i numeri", dangerous goods) |

## Class A

None.

## Class B

| Row | qid | Answer | Old | New | Reason |
|---|---|---|---|---|---|
| 5595 | 59bd95977d | FALSO | Perché il passeggero non deve essere maggiorenne. Il limite è che non abbia meno di 5 anni. | Perché il passeggero può essere anche minorenne. È vietato solo trasportare bambini con meno di 5 anni. | "non deve essere maggiorenne" reads in Italian as "must not be an adult"; the second sentence was also hard to parse. |

## Class C (not fixed)

- 5451 (6ef234502f): "la fermata breve è permessa" - "breve" is redundant, a fermata is brief by definition.
- 5618 (fc0eb84ebd): the Why names only the blue disc and arrow of figure 279, not the red and white stripes; correct, just partial.

## Rule checks worth noting (all consistent)

- Art. 158: stopping and parking split (comma 1 vs comma 2) respected in 5413, 5422, 5425, 5451; fuel stations only in opening hours (5455); points for bus spaces, disabled spaces and ramps, reserved lanes (5457-5461, 5464, 5465).
- Triangle: 50 m behind, visible at 100 m, at least 1 m from the outer edge, same lane, outside built-up areas (5507-5520).
- Motorway: 80 km/h by construction, 24 h in service areas, emergency stop max 3 h, exit from the 500 m advance sign in a queue (5529, 5549, 5553, 5569, 5575, 5578).
- Load: 3/10 rear projection, 30 cm lateral from position lights, no front projection on motor vehicles (5605-5607, 5611); towing with unsafe link 2 points (5630, 5634).

## Verification
Second SME pass on rows 5400..5699.

### Fixes re-checked: 1, wrong: 0
- `59bd95977d` (row 5595, FALSO): the statement says a motorcycle passenger must be an adult. The new text says the passenger may be a minor and that only children under 5 are forbidden. It agrees with the answer, with the rule and with row 5591 (VERO, "vietato il trasporto di minori di anni 5"). The old wording could be read as "must not be an adult", so the change is justified. `fix-18.json` left as written.

### Unchanged entries checked for Class A: 40, misses: 0
- All 14 figure statements (rows 5610, 5613-5625). The SVG source of 279, 302, 303, 304 and 305 was opened and read element by element, with the entry in `content/fig/index.json`; not rendered to pixels.
  - 302: square, red field with white diagonal stripes, four corner holes. Rows 5613-5616 (VERO) call it the square red and white striped panel for a load projecting to the rear: agrees.
  - 304: wide rectangle, yellow field with red diagonal stripes. Rows 5610, 5617, 5624 (FALSO) and 5621 (VERO) call it the rear panel of lorries over 3.5 t, fixed to the vehicle, not the projecting-load panel: agrees.
  - 279: square, red and white chevrons, blue disc with a white arrow pointing down and to the right. Row 5618 (FALSO) calls it the panel of road-works vehicles that shows the side to pass: agrees.
  - 305: wide rectangle, yellow field, red border, no symbol. Rows 5619, 5625 (FALSO) and 5622 (VERO) call it the rear panel of trailers and semi-trailers of road trains and articulated lorries: agrees.
  - 303: orange plate, black border, 33 over 1203. Rows 5620 (VERO) and 5623 (FALSO) call it the dangerous-goods panel: agrees.
- 26 statements without a figure, across the range: rows 5400, 5413, 5425, 5427, 5451, 5455, 5465, 5469, 5470, 5501, 5513, 5514, 5520, 5536, 5549, 5553, 5568, 5572, 5578, 5581, 5589, 5611, 5631, 5634, 5686, 5688. Rules checked: left-side parking on one-way urban roads needs room to pass; stopping and parking both forbidden under subways and porticos and on pedestrian crossings; parking on the pavement only where signed; stopping allowed in front of waste bins; fuel stations only in opening hours; ramps for disabled people cost points, not suspension; emergency stop is for breakdown or illness, not traffic or letting a person on or off; hand signals on the side without the triangle; triangle duty applies outside built-up areas and not to bicycles, two-wheel mopeds and motorcycles; 1 m from the outer edge; live animals may be carried on motorways; 24 hours in service and parking areas; first right lane moves towards the left line in a queue; parallel files only in heavy traffic; emergency stop at most 3 hours; no stopping to help on a motorway, call for help; cars have at most 9 seats with the driver; 3/10 is rear projection, 30 cm is lateral; motorway towing only by authorised rescue vehicles; unsafe tow link 2 points; vest colours; no vest per seat.
- The other 245 unchanged entries in scope were also read against statement and answer. No Why contradicts its answer.

### Result
| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Fixes wrong or corrected | 0 |
| Unchanged entries checked | 40 recorded (all 286 read) |
| New Class A | 0 |
| New fixes added | 0 |

Class A for part 18 stays at 0. Class B stays at 1, within the limit of 6 in 300 (D-13).
