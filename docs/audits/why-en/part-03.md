# Why (EN) audit, part 03

Scope: quiz.json rows 900..1199 (0-based), checked=1 only. Chapter 1 danger signs (subs 17..37) and the first rows of chapter 2.

| | count |
|---|---|
| Entries checked | 298 |
| Rows skipped (checked=0) | 2 |
| Figures opened (index.json + svg) | 30 |
| Class A | 1 |
| Class B | 11 |
| Fixes written to fix-03.json | 12 |

Figures: 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 54 912 913 917 918 920 921 922 923. Left/right details (20, 21, 23, 32, 33), light layout (34, 35) and panel contents (912, 913, 917, 918, 920..923) match the Why texts, except the one Class A below.

## Class A

### b4f57b09e7 (row 1193, fig 54, VERO)

- Statement: Il segnale raffigurato vieta la circolazione nei due sensi
- Old: A round red disc means no entry for traffic in both directions.
- New: The white disc with a red border bans vehicles from using the road in either direction.
- Reason: The figure is an empty white disc with a red border (fig 54), not a 'round red disc'; a red disc with 'no entry' describes senso vietato, which bans one direction only and would contradict 'nei due sensi'.

## Class B

| qid | row | answer | old | new | reason |
|---|---|---|---|---|---|
| 4afb735125 | 937 | F | It does not authorise parallel lanes; it only warns of narrowing. | It does not authorise driving in parallel lines of traffic; it only warns of a narrowing. | 'parallel lanes' mistranslates 'marcia per file parallele' |
| 781d178412 | 941 | V | The drawn bridge in the sign warns of a movable bridge. | The raised bridge deck over water in the sign warns of a movable bridge. | 'drawn bridge' is unclear English |
| d3bdcfc3e8 | 945 | V | If the flashing red lights are working, you must stop. | When the red lights are flashing, you must stop. | 'are working' reads as 'not broken' |
| 639889fee2 | 948 | F | The sign only warns; you must stop only when the flashing red lights work. | The sign only warns; you must stop only when the red lights are flashing. | 'when the lights work' is unclear |
| 5ec9cba603 | 969 | F | It is a real danger sign, not a tyre test track. | It is a danger sign for a slippery road; it does not announce a tyre test track. | old sentence compared a sign with a track |
| 1faee798f4 | 990 | F | No avenue reserved for children is meant; it warns of children. | It does not mark the end of an avenue reserved for children; it warns that children may be near. | awkward, hard to parse |
| 9f69eb1c64 | 1054 | V | Slow down when passing another vehicle so gravel is not thrown. | Slow down when you meet an oncoming vehicle, so that gravel is not thrown at it. | 'passing' can be read as overtaking; 'incrociando' means meeting oncoming traffic |
| 36ce38a452 | 1095 | F | Only the yellow disc can be a flashing light; the red stays steady. | Only the yellow disc may be replaced by a flashing light, never the red one. | 'the red stays steady' suggests a red light on the sign |
| 687626f0a5 | 1121 | V | Tarpaulin vehicles must slow down and stop if necessary. | In strong side wind, vehicles covered with a tarpaulin must slow down and, if necessary, stop. | 'Tarpaulin vehicles' is not plain English; wind condition was missing |
| 0fb6375267 | 1129 | F | It does not mark sheds; it warns of side wind. | It does not announce industrial buildings nearby; it warns of side wind. | 'mark sheds' is unclear |
| 1ef883cb36 | 1130 | F | The sign warns of side wind in general, with the danger greatest for high, light-sided vehicles; it does not specifically mark tunnel entrances. | The danger from side wind is greater at the exit of a tunnel, where gusts hit suddenly, not at the entrance. | old text was vague ('light-sided') and did not say why the statement is false |

## Notes

- No entry contradicts its answer and no entry explains a different statement.
- Several FALSO entries are short ('X has its own sign') but correct and clear; left as they are.
- why.json was not edited; fixes are in fix-03.json only.

## Verification

Second SME pass over rows 900..1199.

| | count |
|---|---|
| Fixes re-checked | 12 |
| Wrong fixes | 0 |
| Unchanged entries re-checked | 49 |
| Figures rendered and compared | 30 |
| Missed Class A | 0 |
| Class A after verification | 1 |
| Class B after verification | 11 |
| Entries in fix-03.json | 12 |

### Fixes

- All 12 new texts were read against the statement, the answer and the rendered figure. Each one agrees with the answer and with what the figure shows. fix-03.json is unchanged.
- b4f57b09e7 (fig 54): the figure is an empty white disc with a red border, so the new text is right and the Class A rating stands.
- 781d178412 (fig 22): the figure shows a raised deck between two abutments over wavy water lines, as the new text says.
- 1ef883cb36: the new text gives the real reason (the danger is greater at the tunnel exit), in line with the VERO statement of row 1112.

### Unchanged entries

All 30 figures were rendered from the svg files and compared with the Why texts that describe them. Rows checked:

- fig 19: 900, 906. fig 913: 902. fig 912: 903.
- fig 20: 915, 926. fig 21: 929, 935.
- fig 22: 944, 952. fig 24: 954, 964. fig 918: 955. fig 917: 956.
- fig 25: 989. fig 26: 1006. fig 27: 1016. fig 28: 1020, 1032.
- fig 30: 1045, 1047, 1048. fig 31: 1052, 1061.
- fig 32: 1068. fig 33: 1076, 1082, 1084.
- fig 34: 1092, 1096, 1098. fig 36: 1106. fig 37: 1111, 1124. fig 38: 1148.
- fig 29: 1150. fig 39: 1163. fig 923: 1157. fig 920: 1159, 1164. fig 921: 1160. fig 922: 1165.
- fig 23: 1171, 1176, 1178. fig 35: 1179, 1190. fig 54: 1194, 1196.

Result: no Why contradicts its answer, explains another statement or misdescribes its figure. Points looked at closely:

- Left and right: fig 20 narrows on the left, fig 21 on the right; the rock face is on the left in fig 32 and on the right in fig 33; the car in fig 23 leans to the right. Rows 915, 926, 929, 935, 1068, 1076, 1082, 1084 and 1171 match.
- Panels: 912 B is the red ring (give way), 913 B the blue square (priority); 917 and 923 show snowflakes, 918 a cloud with rain, 920 two locomotives, 921 a snowflake and a plough lorry, 922 a tracked loader with a bucket. Rows 902, 903, 955, 956, 1157, 1159, 1160, 1164 and 1165 match.
- Light layout: vertical in fig 34, in a row in fig 35. Rows 1092 and 1179 match.

### Notes

- Rows 946 and 1100 are checked=0 and stay out of scope.
- The rest of the unchanged rows were read once more for answer agreement only; nothing found.
