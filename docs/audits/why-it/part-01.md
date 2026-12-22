# Italian Why audit (D-13) - part 01

## Scope
- content/quiz.json "q" rows 300..599 (0-based), only rows with checked=1: 295 rows (5 rows in range are unchecked and were skipped: 306, 358, 359, 442, 513).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer.

## Counts
| Class | Count |
|---|---|
| Checked | 295 |
| A (polarity, wrong rule, wrong figure description) | 2 |
| B (unclear / not simple Italian / other statement) | 0 |
| C (style only, not fixed) | 2 |
| Fixes written (fix-01.json) | 2 |

No polarity error found: every Why agrees with the stored answer.

## Figure rows checked
69 rows with a figure (rows 531..599). Index entry (it/en alt, mustShow) and SVG opened for each figure.
| Figure | Rows | SVG shows | Why text matches |
|---|---|---|---|
| 1 | 531,532,534..553,555..559 (27) | danger triangle, black profile with two bumps | yes ("profilo a due gobbe") |
| 901 | 533 | figure 1 plus panel "380 m" with an up arrow on each side | yes (arrows = length of the stretch) |
| 902 | 554 | figure 1 plus panel "320 m", no arrows | yes (no arrows = distance) |
| 2 | 560..583 (24) | danger triangle, single convex hump | yes ("una sola gobba") |
| 3 | 584..599 (16) | danger triangle, single concave dip | yes ("scende e poi risale") |

## Class A
### ef6531e7d9
- Old: Il veicolo blindato per il trasporto di valori è un veicolo per uso speciale. Non è un'autovettura.
- New: L'autovettura serve a trasportare persone, fino a nove posti. Il veicolo blindato per il trasporto di valori trasporta cose con attrezzature speciali: è un'altra categoria di autoveicolo.
- Reason: Row 339. The old text names the category "veicolo per uso speciale". Armoured vans for valuables are listed among the autoveicoli per trasporti specifici (Reg. art. 203), not uso speciale, so the stated category is most likely wrong. I could not open the regulation text here, so the fix does not name the category and explains only why it is not an autovettura.

### aef57c4ef6
- Old: Il semirimorchio appoggia in parte sul trattore stradale. Come ogni rimorchio, ha un suo impianto frenante.
- New: Il semirimorchio appoggia in parte sul trattore stradale. È un rimorchio pesante e ha un suo impianto frenante.
- Reason: Row 349. "Come ogni rimorchio" states a wrong general rule: light trailers (up to 750 kg) may have no braking system. The fix keeps the claim to semitrailers.

## Class B
None.

## Class C (not fixed)
- dc602d1445 (row 414): "insistere crea un incidente" would read better as "può causare un incidente".
- 80ac7dfbd9 (row 555): "Non c'è mai l'obbligo" is stronger than needed; the conclusion is right.

## Notes
- 8b2d41a02c (row 516) and 95a18e75b1 (row 519): the Why says the rule asks for an adequate side distance and fixes no 2 m / 30 km/h value. This agrees with the stored answers. The 2024 code reform added a 1.5 m side distance for overtaking cyclists where the road allows it; the Why does not contradict it, but the SME may want to mention it in a later pass.

## Verification
Second SME pass over rows 300..599.

### Fixes re-checked (2)
| qid | Row | Statement / answer | Result |
|---|---|---|---|
| ef6531e7d9 | 339 | "Si definisce autovettura il veicolo blindato ... per il trasporto di valori" / F | Fix kept. It agrees with the answer, and it no longer names "uso speciale". Naming no category is the safe choice: the new text says only that the vehicle carries goods with special equipment and is another category of autoveicolo. |
| aef57c4ef6 | 349 | "I semirimorchi sono rimorchi privi di impianto frenante" / F | Fix kept. It agrees with the answer and drops the wrong general rule "come ogni rimorchio". "È un rimorchio pesante" is a simplification (true for semitrailers on the road), not an error. |

Wrong fixes: 0. fix-01.json is unchanged.

### Unchanged entries checked
All 293 unchanged entries were read against statement and answer, not only a sample of 40. The recorded sample is:
- All 69 figure rows (531..599), with the SVG source opened for figures 1, 2, 3, 901 and 902.
- 40 rows without a figure, spread across the range: 300, 301, 304, 311, 312, 315, 317, 326, 331, 342, 345, 347, 356, 364, 374, 375, 384, 386, 397, 402, 419, 431, 443, 456, 459, 464, 465, 478, 486, 502, 506, 508, 510, 516, 517, 519, 523, 527, 529, 530.

How the figures were seen: the SVG path data was read. Figure 1 has a black profile with two humps; figure 2 has one hump that rises in the middle; figure 3 has a profile that is lower in the middle; 901 adds a panel "380 m" with one up arrow on each side; 902 adds a panel "320 m" with no arrow. The Why texts describe these correctly ("due gobbe", "una sola gobba", "scende e poi risale", arrows = length, no arrows = distance).

Rules checked on the rows most likely to hide an error:
- 300, 301, 304, 305: reflective strips and panels apply to goods vehicles and trailers above 3.5 t. Agrees.
- 311, 342: first revisione after four years, then every two. Agrees.
- 317: light quadricycles are treated as ciclomotori. Agrees.
- 384..386: racing and betting on unauthorised races are punished with reclusione. Agrees.
- 443, 459, 465, 478: white cane = blind, white-red cane = deaf-blind, both have precedence off the crossing. Agrees.
- 567, 568, 569, 580, 582: on a dosso, U-turn, stopping and parking are forbidden; overtaking is forbidden on the uphill side of a two-lane two-way road. Agrees with the stored answers.
- 537, 562: danger signs normally 150 m before the danger outside built-up areas. Agrees.

### Result
| Item | Count |
|---|---|
| Fixes re-checked | 2 |
| Wrong fixes corrected | 0 |
| Unchanged entries checked | 293 (109 recorded: 69 figure rows + 40 others) |
| New Class A | 0 |
| Polarity errors | 0 |

Class A after fixes in rows 300..599: 0. Class A on figure rows: 0.

Notes for a later pass (not Class A):
- 516, 519: the Why is right for the stored answers. The 2024 reform asks for at least 1.5 m when overtaking a cyclist where the road allows it; a short mention would help the learner.
- 555: agree with the Class C note; "mai" is stronger than needed.
