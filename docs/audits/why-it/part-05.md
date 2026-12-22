# Why (IT) audit, part 05

Scope: content/quiz.json "q" rows 1500..1799 (0-based), checked=1 only. Text audited: content/lang/it/why.json.

## Counts

- Rows in range: 300; rows with checked=1: 281 (280 distinct qids, ed8d11f6bd appears at rows 1584 and 1599). All 281 read.
- Class A: 1
- Class B: 3
- Class C: not counted (style only, no change)
- Fixes written: 4 (docs/audits/why-it/fix-05.json)

## Figure rows checked

All 281 rows have a figure. 25 figures opened (index.json alt and mustShow, plus the SVG source): 77, 78, 79, 80, 81, 82, 83, 84, 85, 89, 90, 91, 92, 93, 94, 95, 97, 148, 151, 940, 946, 947, 948, 950, 955.
No Why describes its figure wrongly: colours, bars (one bar 84 / cross 85), arrows (up 940, down 955, bent left 97, horizontal 94 and 95), panel symbols (hammers 947, cross 946, eccetto + bus 948, tow truck 950), hours on 92 and 148, and the two vehicles on 151 all match the text.
Polarity checked for every row against the answer: no contradiction found.

## Class A

- 5e8f624fe4 (row 1573, fig 83)
  - old: Perché il segnale chiude un divieto di sorpasso per i mezzi pesanti. Il sorpasso si fa sempre a sinistra.
  - new: Perché il segnale chiude un divieto di sorpasso per i mezzi pesanti. Non cambia il lato del sorpasso: di norma si sorpassa a sinistra.
  - reason: "Il sorpasso si fa sempre a sinistra" is a wrong rule: overtaking on the right is allowed in set cases (vehicle turning left, tram, parallel rows). Changed to "di norma".

## Class B

- 7ac8315c8f (row 1582, fig 84)
  - old: Perché il divieto inizia dal segnale. Prima del segnale la sosta non è vietata da esso.
  - new: Perché il divieto inizia dal segnale. Nel tratto prima del segnale la sosta non è vietata da questo segnale.
  - reason: "da esso" is formal and unclear at A2; reworded.
- dd14bfa693 (row 1690, fig 92)
  - old: Perché dalle 7 alle 9 la sosta è vietata. Quindi non è permessa fino alle 8.
  - new: Perché la sosta è permessa dalle 20 alle 7. Dalle 7 alle 9 è vietata, quindi non si può sostare fino alle 8.
  - reason: Elliptical: did not say when parking is allowed, so the 20-8 claim was not directly answered.
- b93babf800 (row 1699, fig 148)
  - old: Perché il disegno è un'autospazzatrice per pulire la strada, non uno spazzaneve.
  - new: Perché il disegno è un'autospazzatrice che pulisce la strada, non una macchina sgombraneve.
  - reason: Used "spazzaneve" while the statement says "sgombraneve"; aligned the word with the statement.

## Notes

- 0379a213bb (row 1554) says the continuous line can "mai" be crossed; kept, it matches the statement and the exam rule.
- 755b579f6e (row 1580) "deve essere ripetuto" is read as "if the prohibition continues"; kept.

## Verification

Second SME pass. Figures seen as SVG source plus the `content/fig/index.json` entry (alt, mustShow, note) for all 25 figures in the range: 77, 78, 79, 80, 81, 82, 83, 84, 85, 89, 90, 91, 92, 93, 94, 95, 97, 148, 151, 940, 946, 947, 948, 950, 955.

### Fixes re-checked: 4

- 5e8f624fe4 (row 1573, fig 83): accepted. Grey lorry and car with a black bar is the end of no-overtaking for goods vehicles over 3.5 t. The new text agrees with the answer (false) and no longer states "sempre a sinistra".
- 7ac8315c8f (row 1582, fig 84): accepted. Single red bar, no panel; the text agrees with the answer (true).
- dd14bfa693 (row 1690, fig 92): corrected. The auditor's text ended "quindi non si può sostare fino alle 8". In Italian "non ... fino alle 8" reads as "not until 8", which suggests parking is allowed from 8. The figure forbids it from 7,00 to 9,00. The old Why had the same fault.
  - new: Perché la sosta è permessa dalle 20 alle 7, non fino alle 8. Dalle 7 alle 9 la sosta è vietata.
- b93babf800 (row 1699, fig 148): accepted. The symbol is a street sweeper under "Lun - Ven 21,00 - 4,00"; the text agrees with the answer (false).

Wrong or corrected fixes: 1 (dd14bfa693). fix-05.json still holds 4 entries.

### Unchanged entries checked: 46

All 281 Whys in the range were read against the statement and the answer. These 46 were checked with the figure open, at least one per figure:

1503, 1508 (77); 1513, 1514, 1516 (78); 1522, 1528 (79); 1533, 1539 (80); 1542, 1549 (81); 1554, 1560 (82); 1567, 1574, 1576 (83); 1580, 1594, 1604 (84); 1623, 1626 (85); 1658 (89); 1666 (90); 1675, 1679 (91); 1688, 1692 (92); 1742, 1751 (93); 1775, 1778 (94); 1793, 1799 (95); 1717, 1729 (97); 1698, 1700 (148); 1703, 1710 (151); 1601 (940); 1598 (946); 1589 (947); 1597 (948); 1587 (950); 1628, 1629 (955).

Points checked: numbers and units (10 m, 7,00 t, 2,5 t with the axle arrow, 50, 300 m), hours on 92 and 148, one bar against a cross (84, 85, 955), arrow direction (up on 940, down on 955, right on 89 and 95, left on 94, bent left on 97), panel symbols (cross 946, hammers 947, eccetto with buses 948, tow truck 950), the two vehicle types on 151, and the wheelchair panel on 91.

Class A misses found: 0. No fix added.

### Result

- Class A in this part: 1 (fixed, accepted). Class B: 3 (2 accepted, 1 corrected).
- Zero Class A left open on rows 1500..1799, within the D-13 limit.
