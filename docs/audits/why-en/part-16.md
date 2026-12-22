# DEF-28 English Why audit, part 16

Scope: quiz.json rows 4800..5099 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 299 |
| Unchecked, skipped | 1 (row 4950) |
| Figure rows | 299 (32 figures, each opened: index.json entry and SVG) |
| Class A | 12 |
| Class B | 11 |
| Fixes written to fix-16.json | 23 |

All rows are right-of-way junction figures (604 to 669). No figure defects found: vehicle positions, paths, give-way signs and tram tracks in every SVG match the index.json entry and the statements.

Pattern behind most Class A entries: the text said "free right" or "on its right" where the figure shows otherwise, and the real reason is tram priority, a give-way sign, a right turn that crosses no path, or a left turn that waits for the oncoming vehicle.

Not changed: many entries repeat a stock clause ("each vehicle yields to the one on its right", "vehicles on the main road go first, then the right-hand rule"). Where the order it supports is right and the clause is not the opposite of the real reason, it was left as is.

## Class A

### 31fc4c7d14 (row 5054, figure 607, answer VERO)

- Statement: Nell'intersezione in figura il veicolo T transita per primo
- Old: T has a free right side and is not blocked by M, so it goes first.
- New: T is a tram, and with no signs vehicles on rails go first. Its right is not free (M comes from there), but M must still wait.
- Reason: Old text said T has a free right side. In figure 607 the bus M comes from the side road on T's right; T goes first because it is a tram.

### f95d52f623 (row 5055, figure 607, answer VERO)

- Statement: Nell'intersezione in figura i veicoli transitano nel seguente ordine: T, P, M
- Old: The right-hand rule gives T, then P, then M.
- New: Tram T goes first because vehicles on rails have priority. P comes from M's right, so P goes before M.
- Reason: Old text gave the right-hand rule as the reason for the whole order. That rule alone would not put T first, since M is on T's right; T is first as a tram.

### c5c8695051 (row 5080, figure 620, answer FALSO)

- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura il veicolo P impegna l'incrocio per primo ma si deve fermare al centro di esso
- Old: Never stop in the middle of a junction; P has priority and crosses and clears it without stopping.
- New: P has a free right and its left turn crosses no vehicle it must wait for, so it goes through without stopping in the centre.
- Reason: Old text said never to stop in the middle of a junction. That is the wrong rule: a vehicle turning left does stop in the centre when it must wait (figures 617, 638). Here P simply has no one to wait for.

### 68567e7f48 (row 5065, figure 636, answer VERO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura il veicolo T transita per primo
- Old: T has a free right side, so it goes first.
- New: T is a tram, and with no signs vehicles on rails go first, even though A comes from its right.
- Reason: Old text said T has a free right side. In figure 636 the tram heads down and car A comes from the left arm, which is the tram's right.

### 8bce690da4 (row 5067, figure 636, answer VERO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura il veicolo S deve attendere il transito dei veicoli T e A
- Old: S has T and A on its right side and must wait for both.
- New: S gives way to tram T, which also comes from its right. As S turns left, it must also wait for A coming from the opposite side.
- Reason: Old text put both T and A on S's right. In figure 636 A comes from the arm opposite S; S waits for it because S turns left.

### 03543522f3 (row 4943, figure 648, answer VERO)

- Statement: Nella situazione rappresentata in figura il veicolo P deve dare la precedenza ai veicoli T e G
- Old: P gives way to T and G, as trams have priority, then the right-hand rule applies.
- New: P has a give-way sign, so it yields to the tram T and to G, which has no sign.
- Reason: Old text gave the right-hand rule as the reason. G comes from P's left, so that rule would put P ahead of G; P waits because of its give-way sign.

### acec699254 (row 4944, figure 648, answer VERO)

- Statement: Nella situazione rappresentata in figura i veicoli transitano nell'ordine: T, G, P, B
- Old: Order T, G, P, B: trams have priority, then the right-hand rule applies.
- New: Tram T goes first, then G, which has no give-way sign. P and B have signs; B turns left, so it lets oncoming P go first.
- Reason: Old text explained the order by tram priority and the right-hand rule only. G goes before P because of the give-way signs in figure 648, not the right-hand rule (G is on P's left).

### 0e60de126d (row 4954, figure 648, answer FALSO)

- Statement: Nella situazione rappresentata in figura il veicolo P transita subito dopo il veicolo T
- Old: G goes between T and P, as trams have priority, then the right-hand rule applies.
- New: G goes between T and P: P has a give-way sign and G does not.
- Reason: Old text gave the right-hand rule as the reason. P is on G's right, so that rule would give the opposite result; the give-way sign decides.

### f17773c11f (row 4973, figure 650, answer FALSO)

- Statement: Nell'incrocio rappresentato nella figura il conducente del veicolo E deve dare la precedenza all'autocarro perché prosegue diritto
- Old: E gives way to L because L comes from its right, not because it goes straight.
- New: The lorry N comes from E's left, so E does not give way to it. E waits only for L, which comes from its right.
- Reason: Old text answered about L, which is a car. The lorry in figure 650 is N, from the top arm on E's left, and E passes before it.

### 8741f3a187 (row 5018, figure 651, answer VERO)

- Statement: Nell'incrocio rappresentato nella figura il conducente del veicolo D non ha l'obbligo di dare la precedenza al veicolo A
- Old: A is on the left of D, so D has the right-hand priority over A.
- New: A comes from the opposite side and both turn left, so their paths do not cross. D has a free right and gives way to nobody.
- Reason: Old text said A is on D's left. In figure 651 A comes from the right arm and D from the left arm, so A is opposite D.

### 1bb2b1e87b (row 5097, figure 660, answer VERO)

- Statement: Nell'incrocio rappresentato in figura il veicolo B deve passare per ultimo
- Old: B has the others on its right and goes last.
- New: B turns left, so it must let D, coming from the opposite side, pass first. D itself waits for H, so B is last.
- Reason: Old text said B has the others on its right. In figure 660 D is opposite B and H comes from B's left; B waits because it turns left.

### 797221e2db (row 5098, figure 660, answer VERO)

- Statement: Nell'incrocio rappresentato in figura il veicolo H non deve dare la precedenza ad alcun veicolo
- Old: H has a free right side, so it gives way to nobody.
- New: H turns right and crosses no one's path, so it gives way to nobody. D, who enters the same road, has H on its right.
- Reason: Old text said H has a free right side. In figure 660 B comes from the left arm, which is H's right; H goes first because its right turn crosses no path.

## Class B

### 06eeea8157 (row 5068, figure 636, answer VERO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura i veicoli devono transitare nel seguente ordine: T, A, S
- Old: The right-hand rule gives T, A, S, as trams have priority, then the right-hand rule applies.
- New: Tram T goes first. A has a free right and goes next. S turns left and waits for the oncoming A.
- Reason: Old text named the right-hand rule twice and did not say why A is before S.

### 191cb21244 (row 4820, figure 637, answer FALSO)

- Statement: Nell'attraversare l'incrocio in figura il veicolo A passa per ultimo
- Old: A is third (with C), D is last.
- New: A passes second, together with C, after L. D is last.
- Reason: 'A is third' was misleading: A and C pass together straight after L.

### 6f9b272c0b (row 4827, figure 643, answer VERO)

- Statement: Giungendo all'incrocio rappresentato in figura il veicolo H passa per primo
- Old: H goes first, as each vehicle yields to the one on its right (right-hand rule).
- New: H turns right and crosses no one's path, so it goes first. D, who enters the same road, has H on its right.
- Reason: The right-hand rule alone does not explain why H is first, since L comes from H's right.

### 03f96f45e8 (row 4957, figure 648, answer FALSO)

- Statement: Nell'incrocio rappresentato nella figura il conducente del veicolo P deve dare la precedenza solo al veicolo proveniente dalla sua destra
- Old: P must give way to T and G, not only to one vehicle.
- New: P has a give-way sign, so it also yields to G, which comes from its left, not only to the tram from its right.
- Reason: Old text did not say which vehicle comes from which side, which is the point of the statement.

### 653cf26ceb (row 4980, figure 652, answer VERO)

- Statement: Secondo le norme di precedenza nell'incrocio in figura il veicolo H transita per primo
- Old: H goes first, as each vehicle yields to the one on its right (right-hand rule).
- New: H turns right and crosses no one's path, so it goes first. A, who enters the same road, has H on its right.
- Reason: The right-hand rule alone does not explain why H is first, since L comes from H's right.

### bcc7e97860 (row 5092, figure 657, answer FALSO)

- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura il veicolo C non deve dare la precedenza ad alcun veicolo
- Old: C must give way to A (and R), so it does not go unchecked.
- New: A comes from C's right, so C must give way to A and passes last.
- Reason: 'It does not go unchecked' was unclear.

### 364564ffb8 (row 5046, figure 663, answer VERO)

- Statement: Nell'intersezione di figura il veicolo T passa per ultimo
- Old: T has the others on its right in turn, so it passes last.
- New: T has D on its right, and D passes only after R and B, so T is last.
- Reason: 'Has the others on its right in turn' was unclear.

### 089eefea6e (row 5040, figure 664, answer FALSO)

- Statement: Nell'intersezione di figura l'ordine di transito dei veicoli è: S, B, D e L contemporaneamente
- Old: B, D and L do not pass together; they go one at a time (B, L, D) after S.
- New: D and L do not pass together: L comes from D's right, so L goes before D. The order is S, B, L, D.
- Reason: Old text read the statement as B, D and L passing together; the statement only puts D and L together.

### 05084effa8 (row 4889, figure 665, answer VERO)

- Statement: Nell'incrocio rappresentato in figura il veicolo A passa per primo
- Old: A goes first, as each vehicle yields to the one on its right (right-hand rule).
- New: A's left turn crosses only E's path, and E has A on its right, so A goes first.
- Reason: The right-hand rule alone does not explain why A is first, since C comes from A's right; their paths do not cross.

### 88ab4fb8f2 (row 4873, figure 669, answer VERO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura il veicolo C transita per primo
- Old: C goes first, as each vehicle yields to the one on its right (right-hand rule).
- New: C's path crosses only A's path, and A has C on its right, so C goes first.
- Reason: The right-hand rule alone does not explain why C is first, since E comes from C's right; their paths do not cross.

### 62e8481ce5 (row 4879, figure 669, answer FALSO)

- Statement: Dovendo attraversare l'incrocio rappresentato in figura il veicolo E deve dare la precedenza al veicolo A
- Old: E goes last (order C, A, L, R, E); who must yield is set by the vehicle on your right, not by this pairing.
- New: E passes after A, but not because it gives way to A: their paths do not cross. E waits for R and L.
- Reason: 'Not by this pairing' was unclear.

## Verification
Second SME pass on rows 4800..5099.

How the figures were seen: all 32 SVGs were rendered to pixels with Chromium and viewed, with the entry in `content/fig/index.json` beside them. For 620, 639, 643, 650, 651, 652, 660, 665 and 669 the dashed paths were also read from the SVG source and tested pair by pair for crossings.

### Fixes re-checked: 23, wrong: 2
Each new text was read against the statement, the answer and the rendered figure.

Corrected in `fix-16.json`:
- `8741f3a187` (row 5018, figure 651, VERO): the fix said the paths of D and A do not cross. In figure 651 the two left-turn paths are drawn crossing at the centre (about x 205 to 224, y 189 to 205). The rest of the fix was right: A is opposite D, not on its left. New text: "A comes from the opposite side, not from D's right. D has a free right and gives way to nobody." Class A stands.
- `05084effa8` (row 4889, figure 665, VERO): the fix said A's left turn crosses only E's path. In figure 665 it also crosses V's path (about x 167 to 198, y 132 to 152). What is true, and what the reason line already said, is that A's path does not cross C's. New text: "C comes from A's right, but their paths do not cross, so A does not wait for C. E has A on its right and waits for A, and the others wait in turn behind E. So A goes first." Class B stands.

Correct as written (21):
- 607 `31fc4c7d14`, `f95d52f623`: the tram heads east, the side road with bus M is on its right; P is on M's right.
- 620 `c5c8695051`: P's right (south arm) is empty; C, opposite, also turns left.
- 636 `68567e7f48`, `8bce690da4`, `06eeea8157`: the tram heads south, A on its right; A is opposite S; A's right is empty.
- 648 `03543522f3`, `acec699254`, `0e60de126d`, `03f96f45e8`: give-way signs on B and P only; G on P's left, tram on P's right; B turns left against oncoming P.
- 650 `f17773c11f`: the lorry is N, from the top arm, on E's left.
- 660 `1bb2b1e87b`, `797221e2db`: B's left turn crosses D's path; H's right turn crosses no path and ends in the arm D enters.
- 637 `191cb21244`, 657 `bcc7e97860`, 663 `364564ffb8`, 664 `089eefea6e`: agree with figure and order.
- 643 `6f9b272c0b`, 652 `653cf26ceb`: the right turn of H crosses no path before it joins the arm that D (643) or A (652) enters.
- 669 `88ab4fb8f2`, `62e8481ce5`: C's path crosses only A's; E's path and A's do not cross; R and L are the ones E waits for.

### Unchanged entries checked for Class A: 40, misses: 1
All 40 are figure statements, read with the rendered figure open: rows 5060, 5061, 5064 (604); 5056 (607); 5029, 5030, 5031 (614); 5081, 5083 (616); 4989, 4993, 4994 (617); 5075, 5076 (620); 5043 (631); 5049, 5050 (633); 5066, 5071 (636); 4815, 4816 (637); 4846, 4852, 4857 (638); 5006, 5007, 5009, 5010, 5011 (639); 4802, 4806 (646); 4947, 4955 (648); 4960, 4968 (650); 5019, 5024 (651); 4922 (654); 4910 (655); 5089, 5090 (657); 4863 (667).

New Class A (1), fix added:

#### 2ca652678e (row 5011, figure 639, answer FALSO)
- Statement: Nell'incrocio rappresentato nella figura i veicoli T e C transitano contemporaneamente
- Old: T has priority over C and their paths conflict, so they cannot go together; C waits for the others.
- New: T and C run side by side, but C has A on its right and must wait for A, which itself waits for the tram. So C cannot pass with T.
- Reason: Old text said the paths of T and C conflict. In figure 639 the lorry C and the tram T both come from the right and run parallel towards the left; C waits because of A.

New Class B (2), fixes added:

#### 1497fc60f4 (row 5029, figure 614, answer VERO)
- Statement: Nell'incrocio rappresentato nella figura il veicolo T passa per ultimo
- Old: T has vehicles on its right and must wait for R and A, so it is last.
- New: A comes from T's right, and T turns left, so it must also wait for R coming from the opposite side. T is last.
- Reason: Old text reads as if R were on T's right. R is opposite T; T waits for it because T turns left.

#### 5e1fa2aa5a (row 4910, figure 655, answer VERO)
- Statement: Secondo le norme di precedenza nell'incrocio rappresentato in figura il veicolo A deve dare la precedenza al veicolo S
- Old: A gives way to S, as vehicles on the main road (no give-way sign) go first, then the right-hand rule.
- New: A and S are both on the main road. A turns left, so it lets S, coming straight on from the opposite side, go first.
- Reason: Neither clause explains the answer: both vehicles are on the main road and S is opposite A, not on its right.

The other 37 agree with figure, answer and rule. The remaining unchanged entries in scope were also read against statement and answer; none contradicts its answer.

Left as they are, for the record:
- Rows 4955 (648), 4960 (650) and 4977 (652) keep a stock right-hand clause where one of the two vehicles is opposite and the real reason is the left turn. The order they support is right and the clause is not the opposite of the reason.
- Figures 610, 613 and 617 have many Whys that only restate the order ("T goes first."). They are correct but thin; they were not counted as Class B by the first auditor and are not counted here.

### Result
| Item | Count |
|---|---|
| Entries checked by the first auditor | 299 |
| Fixes re-checked | 23 |
| Fixes wrong, corrected | 2 |
| Unchanged entries checked | 40 recorded |
| New Class A | 1 |
| New Class B | 2 |
| New fixes added | 3 |
| Class A, final | 13 |
| Class B, final | 13 |
| Entries in `fix-16.json`, final | 26 |
