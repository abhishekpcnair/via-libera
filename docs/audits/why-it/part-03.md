# D-13 audit of the Italian Why, part 03

## Scope

- `content/quiz.json` rows 900..1199 (0-based), only rows with `checked=1`: 298 rows (rows 946 and 1100 are not checked and were skipped).
- Text audited: `content/lang/it/why.json[qid]`, every entry, not a sample.
- Each Why was read against the statement, the answer (VERO/FALSO), the figure entry in `content/fig/index.json` (it/en alt, mustShow, note) and the rendered SVG.

## Counts

| Class | Count | Action |
|---|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 | none |
| B (unclear, or side claim not reliable) | 2 | fixed in `fix-03.json` |
| C (style only) | 4 noted | not changed |
| Clean | 292 | none |

## Figure rows checked

All 298 rows have a figure. 30 figures were rendered and compared with the Why text:
19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 54, 912, 913, 917, 918, 920, 921, 922, 923.

Points checked on the drawings, all consistent with the Why:

- 20 / 21: the bent line is on the left / on the right (rows 915, 926, 929).
- 32 / 33: rock face on the left / on the right (rows 1068, 1076, 1081).
- 34 / 35: discs vertical / horizontal, red-yellow-green (rows 1092, 1179).
- 23: car leaning, edge crumbling on the right, no water (rows 1166, 1171, 1178).
- 22 / 30: raised bridge deck over water vs car falling from a quay, no bridge (rows 941, 1045).
- 31: stones thrown by the wheel, no rock face (rows 1053, 1064).
- 36 / 37: powered aeroplane vs windsock (rows 1106, 1124).
- 912 / 913: round give-way sign vs blue square priority sign (rows 902, 903).
- 917, 918, 923: snowflake panel, cloud and rain panel (rows 955, 956, 1157).
- 920, 921, 922: locomotives without barriers, snowflake with plough lorry, tracked loader with bucket (rows 1159, 1160, 1164, 1165).

## Class A

None.

## Class B (fixed)

| Row | qid | Answer | Old | New | Reason |
|---|---|---|---|---|---|
| 1061 | 71f77e07c2 | FALSO | Perché il segnale mostra sassi lanciati dalla ruota, senza una parete rocciosa. La frana ha un altro segnale. | Perché il disegno mostra sassi lanciati in alto dalla ruota di un'auto. Il segnale avvisa di pietrisco sulla strada, non di una frana. | "La frana ha un altro segnale" is not reliable: there is no dedicated landslide sign. The new text says what this sign means instead. |
| 1136 | f3fd92c817 | FALSO | Perché il disegno mostra una manica a vento. Il pericolo di ghiaccio ha un altro segnale. | Perché il disegno mostra una manica a vento, che indica vento laterale. Il ghiaccio si segnala con altri segnali e con il pannello dei fiocchi di neve. | Ice has no sign of its own; it is shown with another danger sign plus the snowflake panel (figures 917, 923 in this same scope). The old text could teach a sign that does not exist. |

Both are borderline A (an unreliable side claim about another sign); the answer polarity and the figure description were correct in both.

## Class C (noted, not changed)

- 1016 (1c0948aa93): says where to drive but not what the sign means.
- 1040 (5eab903b08): "si vede meno dietro" is a little clumsy.
- 1089 (f1f6cbd6e0) and 1181 (d428e3423f): first sentence mostly repeats the statement.

## Verification

Second SME pass on rows 900..1199.

How the figures were seen: all 30 SVG files used in this range were rendered to pixels in a browser (contact sheets) and compared with the statement, the answer and the Why. Figures: 19 to 39, 54, 912, 913, 917, 918, 920, 921, 922, 923.

### Fixes re-checked (2)

| Row | qid | Answer | Figure | Result |
|---|---|---|---|---|
| 1061 | 71f77e07c2 | FALSO | 31: car at lower left, stones flung up to the right from the wheel, no rock face | Fix holds. The drawing is described correctly, "pietrisco, non una frana" agrees with the answer, and the unreliable "la frana ha un altro segnale" is gone. |
| 1136 | f3fd92c817 | FALSO | 37: striped windsock on a pole, no aeroplane | Fix holds. Windsock means side wind; ice is shown by another danger sign with the snowflake panel, as in figures 917 and 923. Agrees with the answer. |

Wrong fixes: 0. `fix-03.json` is unchanged.

### Unchanged entries checked (46)

At least one row for each of the 30 figures, with the rendered figure open:

900, 902, 903, 906, 915, 926, 929, 936, 941, 952, 954, 955, 956, 968, 989, 991, 998, 1006, 1008, 1020, 1027, 1034, 1045, 1053, 1064, 1068, 1076, 1081, 1092, 1095, 1106, 1127, 1137, 1150, 1157, 1158, 1159, 1160, 1164, 1165, 1166, 1171, 1178, 1179, 1193, 1199.

The other checked rows in the range were also read against statement and answer; none contradicts its answer.

Points confirmed on the rendered drawings:

- 20 / 21: left line bent, right straight / right line bent, left straight (915, 926, 929).
- 912 / 913: B is a round red-ring sign with black down and red up arrow / a blue square with red down and white up arrow (903, 902).
- 917 / 923: blue panel with two white snowflakes; 918: white panel with cloud and rain (956, 1157, 955).
- 25: two children with bags, no zebra stripes (989). 26: cow alone, no cart (1006). 27: leaping deer with antlers (1008).
- 28: down arrow left, up arrow right, same colour (1020, 1027). 29: three arrows in a circle (1150).
- 30: car tipping off a quay into water, no bridge (1034, 1045). 22: raised deck between two abutments over water (941, 952).
- 32 / 33: rock face left / right (1068, 1076, 1081).
- 34 / 35: discs vertical / horizontal, red, yellow, green (1092, 1179).
- 23: car leaning, solid edge on the left, crumbling bits on the right, no water (1166, 1171, 1178).
- 920: two locomotives, no barrier; 921: snowflake and lorry with plough blade; 922: tracked loader with bucket and operator, not a military vehicle (1159, 1164, 1160, 1165).
- 54: empty white disc with red border (1193, 1199).

### Result

| Item | Count |
|---|---|
| Fixes re-checked | 2 |
| Wrong fixes corrected | 0 |
| Unchanged entries checked with figure open | 46 |
| New Class A | 0 |

Note, not Class A and not changed: 1186 (21084ed6ab) ends with "L'imbarco sui traghetti ha un altro segnale". It is the same kind of side claim as the two Class B fixes. It is acceptable because a ferry symbol exists among the indication signs, but it could be reworded if the Class B budget allows.
