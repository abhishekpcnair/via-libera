# D-13 audit of the Italian Why, part 13

## Scope

- content/quiz.json "q" rows 3900..4199 (0-based), only rows with checked=1: 292 rows. Rows 3913, 3914, 3942, 3963, 4002, 4068, 4075 and 4168 are not checked and were skipped.
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.
- Topics: supplementary panels (end of chapter 9), speed regulation and speed limits, level crossings, long descents in neutral, ball on the carriageway, parked cars.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 1 |
| C (style only, not fixed) | 1 |

Fixes written: 1 (fix-13.json).

## Figure rows checked

53 rows with a figure, 11 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figure | Content seen in SVG | Result |
|---|---|---|
| 141 | white panel, tow truck with boom lifting a car, no text or hours | consistent ("nessun tempo" correct) |
| 142 | white panel, one large black arrow pointing down | consistent |
| 143 | A "tornante", B "3 tornanti", both labelled | consistent |
| 145 | "lun - ven", "21,00 - 4,00", street sweeper with brush | consistent (days and hours quoted correctly) |
| 146 | A straight thick road with thin side roads; B and C thick road curving right with thin side roads | consistent ("tratto spesso" / "tratti sottili" correct) |
| 967 | no-entry disc, panel "eccetto" with bus | consistent |
| 962 | blue P sign, panel "eccetto" with bus | consistent |
| 127 | white panel "eccetto" with bus | consistent |
| 929 | no-entry disc, panel "eccetto" with bus | consistent |
| 927 | no-entry disc, panel "eccetto" with bus | consistent |
| 301 | three red-ringed discs 60, 80, 100 | consistent |

## Class A

None.

## Class B

| qid | Old | New | Reason |
|---|---|---|---|
| e04e1dba97 | Perché un'autovettura con caravan, cioè con rimorchio, fuori dall'autostrada ha il limite di 70 km/h. | Perché un'autovettura con caravan, cioè con rimorchio, sulle strade extraurbane secondarie ha il limite di 70 km/h. Il peso del caravan non cambia questo limite. | "Fuori dall'autostrada" also covers built-up areas, where the limit is 50 km/h; the statement is about extraurban secondary roads and a 900 kg caravan. Answer stays VERO. |

## Class C (not fixed)

- 1f737241a4: "Da solo non ha senso e non si trova mai da solo" repeats "da solo"; meaning is correct.

## Notes

- All numeric limits quoted in the Why were checked against the rule: 130/110/90/50, 150 and 70 with signs, 110/90 with precipitation, 100/90 for new licence holders, 80/70 with trailer, 45 mopeds, 80 non-light quadricycles, 40 agricultural and operating machines, 50 max in thick fog. No mismatch.
- No polarity errors: every Why on a FALSO row denies the statement, every Why on a VERO row supports it.

## Verification

Second SME pass on rows 3900..4199.

### Fix re-checked (1)

| qid | Result |
|---|---|
| e04e1dba97 (row 4054) | Correct. Statement: 70 km/h on extraurban secondary roads for a car towing a 900 kg caravan, answer VERO. The new text names the same road type and the same limit, and the added sentence on weight is right: a caravan is a trailer at any mass, so 70 km/h applies. No change to fix-13.json. |

Wrong fixes: 0.

### Unchanged entries checked

How the figures were seen: the SVG source of each figure was read (shapes, colours, text nodes) together with its index.json entry. No renderer was available in the shell.

- Figure rows: all 53 checked figure rows (figures 141, 142, 143, 145, 146, 967, 962, 127, 929, 927, 301). The 3 unchecked figure rows (3913, 3914, 3942) have no Why.
  - 141: tow truck with boom, car raised at one end, no text. "Nessun tempo" in 1d2c828562 holds.
  - 142: one black arrow pointing down. All seven Why say "freccia rivolta in basso".
  - 143: text nodes "tornante" (A) and "3 tornanti" (B). The Why quote both correctly.
  - 145: text nodes "lun - ven" and "21,00 - 4,00", sweeper with brush. Quoted correctly in 46009fae8a.
  - 146: A straight thick line with two thin stubs; B and C thick line curving right with thin stubs. "Tratto spesso curvo" for B and C holds.
  - 967, 929, 927: red disc with white bar, panel "eccetto" with bus. "Senso vietato" in 4a1a5e2e7a matches.
  - 962: blue square with white P, panel "eccetto" with bus.
  - 127: panel "eccetto" with bus, no other sign.
  - 301: three white discs with red ring, 60, 80, 100. "Dischi con bordo rosso e numeri" holds.
- Non-figure rows, 40 chosen across the range, weighted to FALSO rows and numeric limits: 3962, 3964, 3984, 3989, 3990, 3994, 4001, 4003, 4015, 4016, 4020, 4023, 4024, 4027, 4028, 4029, 4036, 4042, 4045, 4046, 4052, 4059, 4065, 4086, 4088, 4090, 4094, 4102, 4103, 4104, 4107, 4125, 4133, 4135, 4141, 4148, 4151, 4166, 4170, 4195.
- The remaining checked rows were also read once against statement and answer.

### Result

- Class A misses found: 0. No Why contradicts its answer, states a wrong limit, or misdescribes a figure.
- Fixes added: 0. fix-13.json is unchanged (1 entry).
- Limits confirmed in the sampled rows: 130/110/90/50; 150 and 70 with signs; 110/90 with precipitation; 100/90 in the first 3 years; 80 motorway and 70 elsewhere with trailer and for autotreni; 45 mopeds; 80 non-light quadricycles; 40 agricultural and operating machines; 50 maximum temporary limit in thick fog.
