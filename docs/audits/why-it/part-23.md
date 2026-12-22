# D-13 audit of the Italian Why, part 23

## Scope

- content/quiz.json "q" rows 6900..7138 (0-based, end of the file), only rows with checked=1: 235 rows (rows 6911, 6990, 7014, 7029 are not checked and were skipped).
- Chapter 24: rollover in curves, ABS, tyre pressure and tread, tubeless, studded and winter tyres, snow chains, wheel change, brakes and brake faults, fire after a crash, visibility and glass, suspension, shock absorbers, steering, exhaust, and two-wheeler items (emergency switch, drive chain, fluid levels).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian, or explains another statement) | 1 |
| C (style only, not fixed) | 3 |

Fixes written: 1 (fix-23.json).

## Figure rows checked

None. No row in this scope has a figure, so there was no index.json entry or SVG to compare.

## Class A

None.

## Class B

| qid | Answer | Old | New | Reason |
|---|---|---|---|---|
| 4971fb9720 | FALSO | Perché il freno di stazionamento è un impianto separato. La sua usura non rende squilibrata la frenata di servizio. | Perché il freno di stazionamento ha un comando separato e non si usa per frenare in marcia. La sua usura non rende la frenata di servizio meno efficace o squilibrata. | The statement says "poco efficiente o squilibrata"; the old text answered only "squilibrata". "Impianto separato" is also loose: the control is separate, but it often acts on the same rear brakes. |

## Class C (not fixed)

- 4ddcced5bc: the statement says "sbrinare", the Why says "toglie l'appannamento". The air conditioner dries the air, which is the real mechanism, so the explanation is right.
- 849d0aa146: "si interrompe l'impianto elettrico" is a little odd ("si toglie corrente all'impianto elettrico" would be more natural), but clear.
- d3f24602f0: "non si rompe" is absolute; "si rompe meno facilmente" would be more exact. Harmless.

## Verification

Second SME pass on rows 6900..7138.

### How the figures were seen

No row in the range has a figure (the figure field is 0 on all 239 rows, checked by script), so there was no SVG or index.json entry to open.

### Fixes re-checked

- `fix-23.json` holds 1 fix: 1 re-checked, 0 wrong.
- 4971fb9720 (row 7013, FALSO): the new text agrees with the answer, covers both "poco efficiente" and "squilibrata", and "comando separato" is more exact than "impianto separato". Kept as written.
- The file is unchanged.

### Unchanged entries checked

All 234 unchanged in-scope Why were read once against statement and answer. 42 of them were checked point by point against the rule:

| Topic | Rows (qid) | Point checked |
|---|---|---|
| Rollover, ABS | 6900 (354a71f0ec), 6907 (d6e701bc6a) | tight curve favours rollover; ABS works with worn tyres |
| Pressure | 6917 (fae1102d9c), 6925 (95cae97042), 6986 (28905aaf3e), 6987 (31e99ecb4f) | more load, more pressure; trailer has its own value; low pressure wears the edges; rotation allowed |
| Tubeless | 6929 (9f521469d8), 6931 (16522249c6), 6933 (1f697ac2e5) | slow loss, "solo" trap, nail stays in |
| Studded, winter, chains | 6935 (70ab1b6bcc), 6938 (1a8f6cc274), 6939 (1b37fec1bb), 6941 (0621722932) | fixed period; all wheels; driven wheels and the handbook on 4x4; ordinary limits with winter tyres |
| Spare wheel | 6951 (1d7209966c) | 80 km/h on the space saver |
| Brakes | 6954 (a2474009de), 6959 (d47328e075), 6997 (a0c646b606), 7001 (cd7bb26635) | engine braking highest in first; "tutti" trap; vacuum servo needs the running engine |
| Brake faults | 7006 (a2bd80135b), 7011 (c9086ded2d), 7017 (4b15c99d53), 7019 (8547f28955) | uneven pressure; pull towards the wheel that locks first; rear discs; winter tyres on clear roads |
| Fire, signs | 6966 (4974e07926), 6974 (5837736f66) | inertia switch lowers the risk; variable panels can prescribe |
| Suspension, dampers | 7040 (ffdbe891ac), 7047 (ec05706f3a), 7057 (b58a463601), 7058 (50ef4530dc) | headlamp aim; steering; "in ogni caso" trap; workshop check |
| Steering | 7072 (92fe0aaa7f), 7074 (85e59d4f14), 7079 (90350d7aa7), 7081 (732ecdd647), 7084 (5cded8c0f6) | pull towards the punctured wheel in both polarities; low pressure; power steering after a puncture; hand position |
| Exhaust | 7092 (4e694cd508), 7097 (f403bc88f1), 7100 (0d679d7c6f) | pressure lowered; no exhaust on electric vehicles; workshop and approved part |
| Two-wheelers | 7110 (e760106ab8), 7126 (5b2dcbfaec), 7129 (305355a7d8), 7130 (5bbd674508), 7137 (1e0790b9e7), 7138 (38e06bf9ab) | switch on the handlebar; "mai" trap; ratio change not allowed; oil level with the bike upright; hydraulic brakes; no coolant on air-cooled engines |

### Result

- Class A misses found: 0. No fix added.
- Every Why checked agrees with the answer and states the right rule.
- The three Class C notes of the auditor are confirmed as style only.
- One more Class B-thin note, not fixed: 8547f28955 (row 7019) answers only "squilibrata", as 4971fb9720 did before its fix. Polarity and rule are right.
- Rows 6911, 6990, 7014, 7029 (checked=0) have no Why and stay out of scope.

### Counts

| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Fixes found wrong and corrected | 0 |
| Unchanged entries checked point by point | 42 |
| Figure rows among them | 0 (none in range) |
| New Class A fixes added | 0 |
