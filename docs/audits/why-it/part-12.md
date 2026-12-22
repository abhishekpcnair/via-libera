# D-13 audit of the Italian Why, part 12

## Scope

- content/quiz.json "q" rows 3600..3899 (0-based), only rows with checked=1: 298 rows (rows 3622 and 3663 are not checked and were skipped).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.
- Topics: lane-use sign at road works, delineators (figures 289 to 299), temporary traffic-light warning, supplementary panels (distance, extent, hours, holidays, working days, vehicle type, start / continuation / end, markings, accident, shunting tracks, snowplough, flooding, queue, work machines, ice, rain, slow lorries, tow-away).

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 1 |
| B (unclear Italian, or explains another statement) | 0 |
| C (style only, not fixed) | 2 |

Fixes written: 1 (fix-12.json).

## Figure rows checked

298 rows with a figure (every row in scope), 73 figures. For each figure the index.json entry (it/en alt, mustShow) and the SVG source were read and compared with what the Why says about the figure.

| Figures | Content seen in SVG | Result |
|---|---|---|
| 288 | yellow panel, two up arrows, car under each, lorry only under the right arrow | consistent |
| 289, 290 | two edge posts: yellow reflectors (289); white left, red right (290) | consistent |
| 291, 292 | tall yellow tunnel panel by the kerb; tall black pole with three yellow bands | consistent |
| 293, 294, 295 | chevrons pointing left; left and right with centre diamond; single chevron pointing right | consistent (left / right in the Why correct) |
| 297 | red triangle, yellow ground, red / yellow / green discs | consistent |
| 299 | blue disc, white arrow down-right, post with yellow band on a base | consistent |
| 121, 122, 907, 901 | 320 m and 3,8 km without arrows; 380 m and 2,8 km between two up arrows; double bend and uneven road with 380 m between arrows | consistent |
| 123, 943, 924, 966, 935, 934 | panels 0 - 24 and 7,30-19,00; no parking, no entry, no pedestrians, no motorcycles, no horn with 7,30 - 19,00 | consistent |
| 124, 964, 938, 965, 925, 960, 936 | cross and 8,00 - 20,00 alone and under pedestrian path, no parking, cycle path, no entry, parking, no motorcycles | consistent |
| 125, 928, 945, 937, 961 | crossed hammers and 8,00 - 20,00 alone and under no entry, no parking, no lorries, parking | consistent |
| 126 | one lorry: cab and long box body, title "autocarri" | 1 Why named it "autoarticolato": class A, fixed |
| 926, 954, 941 | no entry, no stopping (red X), no parking with long-vehicle panel | consistent with the statements (autoarticolati) |
| 128, 940, 958, 953, 963 | A one up arrow, B one left arrow; up arrow under no parking, parking, no stopping, pedestrian path | consistent |
| 959 | parking with one left arrow | consistent (Why says it is not the end) |
| 129, 939, 930, 933, 951, 914, 956 | up and down arrows (A, no parking, no overtaking, 80, no stopping); left and right arrows (B, slippery road, parking) | consistent ("in su e in giù" / "a sinistra e a destra" correct per figure) |
| 130, 944, 970, 903, 952, 957, 915 | one down arrow (A, no parking, road works, uneven road); one right arrow (B, no stopping, parking, slippery road) | consistent ("verso il basso" / "verso destra" correct per figure) |
| 82 | two grey cars, black diagonal bar | consistent |
| 131, 132 | brush painting a white stripe; two cars colliding on red | consistent |
| 133, 919 | two steam locomotives; same under the exclamation-mark triangle | consistent |
| 134 | snowflake and snowplough | consistent |
| 135, 904 | three blue wavy lines; same under the dip triangle | consistent |
| 136, 137 | two columns of cars from behind with red lights; tracked loader with operator | consistent |
| 138, 916 | blue panel with two white snowflakes; same under slippery road | consistent |
| 139 | grey cloud and slanting rain | consistent |
| 140, 968 | lorry uphill with a car behind; same under the 10% gradient triangle | consistent |
| 141, 942 | tow truck lifting a car; same under no parking | consistent |

## Class A

### 52db4a29ab (figure 126, answer FALSO)

- Statement: Il pannello integrativo raffigurato, posto sotto il segnale PARCHEGGIO, indica che possono parcheggiare tutti i veicoli pesanti
- Old: Perché il pannello vale solo per il veicolo raffigurato, l'autoarticolato. Non vale per tutti i veicoli pesanti.
- New: Perché il pannello vale solo per il tipo di veicolo raffigurato. Non vale per tutti i veicoli pesanti.
- Reason: figure 126 shows a single lorry (index.json: "sagoma nera di un autocarro", SVG title "autocarri"), not an articulated lorry. The Why named the wrong vehicle. The new text keeps the same reasoning without naming a vehicle the figure does not show.

## Class C (not fixed)

- 228dcaf3cd: "Il segnale vale su tutte e due." The referent (strade urbane ed extraurbane) is only implied; still understandable.
- 5e3dfe13de: the Why describes the panel (croce dei festivi, orario 8,00 - 20,00) but does not close with "il divieto vale solo allora" as its siblings do.

## Notes

- Rules checked against the statements: 20 m minimum distance from working snowploughs; yellow reflectors for one-way and white / red for two-way delineators; cross = festivi, crossed hammers = lavorativi; panels without arrows = distance, with two up arrows = extent; up / left arrow = start, double arrows = continuation, down / right arrow = end; vehicles with the disabled badge are not removed or clamped. All Why texts agree.
- No polarity error found: every FALSO Why denies the statement and every VERO Why supports it.

## Verification

Second SME pass on rows 3600..3899.

### How the figures were seen

- All 73 figures in scope were rendered from the SVG source and looked at, next to their index.json entry.
- The first render (ImageMagick) broke the panels of 82, 924 to 958. Those 26 figures, plus 126, 288, 293 and 299, were rendered again in Chromium and re-read. The findings below rest on the Chromium render.

### Fixes re-checked: 1

| qid | Figure | Answer | Result |
|---|---|---|---|
| 52db4a29ab | 126 | FALSO | Fix is correct, kept unchanged |

- The new text denies the statement ("Non vale per tutti i veicoli pesanti") and gives the right rule: the panel limits the sign to the type of vehicle shown.
- Figure 126 shows one lorry: cab and long box body (SVG title "autocarri"). The new text names no vehicle, so it cannot misdescribe the figure.
- Note: the silhouette in 126 is very close to the one in 926, 941 and 954, which the statements themselves call "autoarticolati". The Why texts of those rows follow their statements and were left as they are.

Wrong fixes found: 0. fix-12.json is unchanged.

### Unchanged entries checked for Class A: 40 sampled, 0 misses

All 40 are figure rows, on 40 different figures. Each Why was read against the statement, the answer and the rendered figure.

| Row | qid | Figure | Answer | What was checked |
|---|---|---|---|---|
| 3600 | 8afdf88fa3 | 288 | F | lorry only under the right arrow, car under both |
| 3605 | 8af871c542 | 289 | F | yellow reflectors, one-way |
| 3619 | 80fcd78f03 | 290 | F | white left, red right, two-way |
| 3628 | b9f63c49a7 | 291 | F | yellow tunnel panel |
| 3638 | c8075046c6 | 292 | F | tall pole with yellow bands |
| 3648 | 1a2f9a347f | 293 | F | chevrons point left |
| 3651 | e7b25c59a8 | 294 | V | chevrons left and right, T junction |
| 3665 | f3a8399814 | 295 | F | chevron points right |
| 3673 | 42c92b6804 | 297 | V | yellow ground, centre disc yellow |
| 3683 | 0aca1a4728 | 299 | F | blue disc, oblique arrow, on the carriageway |
| 3695 | b8d76c39db | 121 | F | no arrows = distance |
| 3699 | 287e5fbf18 | 122 | V | B = 2,8 km between two up arrows |
| 3700 | ce834c6b11 | 907 | V | double bend, 380 m between arrows |
| 3704 | 2b78a036f2 | 901 | F | uneven road, 380 m between arrows |
| 3708 | 040e3de774 | 966 | V | A = 7,30 - 19,00, B = no pedestrians |
| 3710 | 3c5c66de59 | 935 | F | no motorcycles, 7,30 - 19,00 |
| 3711 | d684f1aede | 934 | F | no horn, 7,30 - 19,00 |
| 3712 | 59be55d0bc | 964 | F | pedestrian path, cross, 8,00 - 20,00 |
| 3719 | 2f1c14bb2d | 965 | V | cycle path, cross, 8,00 - 20,00 |
| 3724 | ae39bf0d8b | 960 | F | parking, cross |
| 3726 | ec30805f12 | 936 | F | no motorcycles, cross |
| 3732 | 54e0ae8d8b | 937 | V | no lorries, crossed hammers |
| 3736 | 27f3bffde7 | 961 | F | parking, crossed hammers |
| 3740 | 52a064e213 | 954 | V | red X (no stopping), lorry panel |
| 3748 | 0ab923593e | 926 | F | no entry, lorry panel |
| 3758 | 41324eab04 | 128 | F | B = one left arrow |
| 3759 | 0acc88f3ce | 959 | F | parking, one left arrow |
| 3764 | aa4065a8fc | 914 | V | slippery road, left and right arrows |
| 3765 | 8d8d197478 | 951 | V | no stopping, up and down arrows |
| 3768 | 1ef7d8f159 | 956 | F | parking, left and right arrows |
| 3770 | dba020e330 | 129 | F | A = up and down arrows |
| 3774 | a13aacd6f3 | 952 | V | no stopping, one right arrow |
| 3775 | e5d750f67b | 970 | V | road works, one down arrow |
| 3780 | 9b5f1ac99e | 130 | F | B = one right arrow |
| 3783 | 13f7273c4e | 82 | F | two grey cars, black diagonal bar |
| 3805 | f291605c2c | 919 | V | exclamation mark, two locomotives |
| 3822 | 83f04b6ff1 | 134 | F | snowplough, 20 m rule |
| 3827 | b0d54469b8 | 904 | V | dip triangle, blue waves |
| 3862 | d0054887d4 | 916 | V | slippery road, blue snowflake panel |
| 3884 | 93d9e0c8a5 | 968 | V | 10% gradient, lorry uphill with car behind |

Beyond the sample, the other 257 checked rows were also read against statement, answer and figure. No polarity error, wrong rule or wrong figure description was found.

### Counts

| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Wrong fixes corrected | 0 |
| Unchanged entries sampled | 40 |
| New Class A | 0 |
| Fixes in fix-12.json after verification | 1 |

### Notes

- 3600 and 3732: the Why says "oltre 3,5 t". The figures show a lorry without a mass figure. The 3,5 t limit comes from the ministry statements for the same figures (rows 3595, 3596, 3732), so this is the rule, not a misdescription.
- The two Class C notes of the first audit stand. No change needed.
- Rows 3622 and 3663 (checked=0) have no Why and were not audited.
