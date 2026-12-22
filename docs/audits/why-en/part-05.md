# Why (EN) audit, part 05

Scope: content/quiz.json "q" rows 1500..1799 (0-based), checked=1 only. Text audited: content/lang/en/why.json (read-only).

## Counts

- Rows in range: 300; rows with checked=1: 281 (280 distinct qids, ed8d11f6bd appears at rows 1584 and 1599). All 281 read against statement, answer and figure. No sample.
- Class A: 1
- Class B: 6
- Fixes written: 7 (docs/audits/why-en/fix-05.json, not applied to why.json)
- Missing Why entries: 0

## Figure rows checked

All 281 rows have a figure. 25 figures opened (index.json en, mustShow and note, plus the SVG source): 77, 78, 79, 80, 81, 82, 83, 84, 85, 89, 90, 91, 92, 93, 94, 95, 97, 148, 151, 940, 946, 947, 948, 950, 955.
Colours, bars (one bar 84, cross 85), arrows (up 940, down 955, bent left 97, straight 93, horizontal 94 and 95, bent right 89), panel symbols (hammers 947, cross 946, eccetto and buses 948, tow truck 950), the hours on 92 and 148, the 10 m / 7,00 t / 2,5 t values and the two vehicles on 151 match the texts. No Why states a figure detail that is wrong; one (bb88ab8700, fig 955) names the arrow unclearly and is fixed as Class B.
Polarity checked for every row against the answer: no contradiction found.

## Class A

- cf7ce48761 (row 1512, fig 78, answer VERO)
  - statement: Il segnale raffigurato, integrato con pannello, può vietare il transito contemporaneo di più veicoli
  - old: With a plate it can also ban several vehicle types at once.
  - new: With an added panel it can forbid more than one vehicle crossing at the same time, for example on a weak bridge.
  - reason: Wrong rule. 'Transito contemporaneo di più veicoli' means several vehicles passing at the same moment (one at a time on a weak bridge). The old text said the panel bans several vehicle types, which is another thing and is not what the statement says.

## Class B

- d9813d8c6e (row 1546, fig 81, answer VERO)
  - statement: Il segnale raffigurato indica la fine del relativo divieto
  - old: It ends the earlier speed ban.
  - new: It ends the ban on going faster than 50 km/h.
  - reason: 'Speed ban' is not clear English; named the ban the sign ends.
- 7c7f4f1bc2 (row 1595, fig 84, answer VERO)
  - statement: Il segnale raffigurato vieta l'abbandono prolungato nel tempo del veicolo
  - old: The ban stops vehicles being left abandoned for long periods.
  - new: Parking (sosta) means leaving the vehicle for a longer time, and that is what the sign forbids.
  - reason: 'Stops vehicles being left abandoned' was unclear and read as a purpose, not as what the sign forbids.
- bb88ab8700 (row 1628, fig 955, answer VERO)
  - statement: Il segnale (A), se integrato con il pannello (B), vieta la fermata nel tratto precedente
  - old: With the plate showing the arrow back, the ban covers the preceding stretch.
  - new: The down arrow on panel (B) marks the end of the ban, so the ban covers the stretch before the sign.
  - reason: 'The arrow back' does not match what the learner sees: the panel shows one arrow pointing down.
- ac5cbe7826 (row 1630, fig 85, answer FALSO)
  - statement: Il segnale raffigurato vieta la sosta, ma consente la fermata
  - old: Stopping is banned, which also bans parking; the statement has them the wrong way round.
  - new: It bans stopping (fermata) as well as parking (sosta). Parking banned but stopping allowed is the no-parking sign, which has one red bar.
  - reason: 'The wrong way round' was misleading: the reversed statement (stopping banned, parking allowed) is false too.
- 2f13dd6fdd (row 1734, fig 97, answer FALSO)
  - statement: Il segnale raffigurato obbliga ad andare diritto o a svoltare a sinistra
  - old: Going straight is also not allowed, so 'straight or left' is wrong.
  - new: Only left will be allowed. Going straight is not, so 'straight or left' is wrong.
  - reason: 'Also' pointed to nothing; said plainly what is allowed and what is not.
- 2fb7091260 (row 1735, fig 97, answer FALSO)
  - statement: Il segnale raffigurato preannuncia di andare diritto ma non di svoltare a destra
  - old: Right is not allowed either, so going straight is not permitted.
  - new: Only left will be allowed: you may not go straight, and you may not turn right either.
  - reason: The old sentence did not follow ('right is not allowed, so straight is not permitted').

## Notes

- 0379a213bb (row 1554), 755b579f6e (row 1580), d5209abb02 (row 1578): kept, they match the statement and the exam rule.
- 8c33c011cc (row 1751) and f343781c51 (row 1756) are longer than the others and use '=' as shorthand; clear enough, left as style.
- 5e8f624fe4 (row 1573): the English text does not carry the 'always on the left' fault fixed in the Italian audit.

## Verification

Second SME pass on rows 1500..1799.

### How the figures were seen

- All 25 figures rendered to PNG from `content/fig/<n>.svg` and viewed, with the `index.json` entry (en, mustShow, note) beside them.
- The renderer used here drops clip paths and some transforms, so the red bars on the parking discs (84, 90, 91, 92, 148) and the arrows on panels 940 and 955 were read from the SVG source: one bar on 84, 90, 91, 92, 148, 940, 946, 947, 948, 950; a cross on 85 and 955; arrow up at the top of the panel on 940; arrow rotated 180 degrees (down) at the bottom of the panel on 955.

### Fixes re-checked (7)

All 7 fixes are correct against statement, answer and figure. No fix changed.

- cf7ce48761 (fig 78, VERO): correct. The old text gave another rule (vehicle types); Class A stands. The fix does not state anything the figure lacks.
- d9813d8c6e (fig 81, VERO): correct. The figure shows a grey 50 with a black bar.
- 7c7f4f1bc2 (fig 84, VERO): correct.
- bb88ab8700 (fig 955, VERO): correct. Panel (B) has one arrow, pointing down (end), so the ban is on the stretch before the sign.
- ac5cbe7826 (fig 85, FALSO): correct. Fig 85 has the cross; the one-bar sign is fig 84.
- 2f13dd6fdd, 2fb7091260 (fig 97, FALSO): correct. The arrow rises and bends left: advance notice of compulsory left.

### Unchanged entries checked for missed Class A

All 274 unchanged entries were read against statement and answer. 46 of them were checked closely with the figure open, at least one per figure and every row whose Why names a figure detail:

- fig 77: 1503, 1508, 1509 (10 m)
- fig 78: 1513, 1514, 1516 (7,00 t, no axle symbol)
- fig 79: 1522, 1527, 1528 (2,5 t on one axle; twin wheels drawn, no rule on them)
- fig 80: 1533, 1538
- fig 81: 1543, 1549 (white disc, so a maximum limit)
- fig 82: 1554, 1560
- fig 83: 1567, 1574, 1576 (lorry left, car right)
- fig 84: 1580, 1582, 1594, 1604 (no panel)
- fig 85: 1623, 1637
- fig 89: 1658 (300 m panel, arrow to the right)
- fig 90: 1666, 1667 (authority, number and year present)
- fig 91: 1675, 1679 (no-parking disc with P and wheelchair)
- fig 92: 1688, 1690, 1692 (banned 7-9 and 17-20, allowed 9-17 and 20-7; disc with one bar)
- fig 93: 1751; fig 94: 1763; fig 95: 1788
- fig 97: 1717, 1733
- fig 148: 1700 (Lun - Ven 21,00 - 4,00, sweeper)
- fig 151: 1707, 1710 (road train and articulated lorry)
- fig 940: 1601 (arrow up, start)
- fig 946: 1598 (cross, holidays); fig 947: 1589 (hammers, working days)
- fig 948: 1597 (eccetto, buses); fig 950: 1590 (tow truck); fig 955: 1629 (arrow down, end)

Result: no missed Class A. No Why contradicts its answer or misdescribes its figure. No fix added.

### Final counts

- Checked by the first auditor: 281
- Class A: 1
- Class B: 6
- Entries in fix-05.json: 7
- Wrong fixes: 0
- Missed Class A: 0
