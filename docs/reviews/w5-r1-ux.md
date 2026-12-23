# w5-r1 UX and HCI review (v0.6, round 1)

Reviewer: UX designer, with the HCI checks. Commit reviewed: `6fc217b` (main: Track W to `74fd76a`, Track E to `6fc217b`).
Capture: `test-results/w5-r1/` (local, not committed), made by `test-results/w5-r1/capture.spec.ts` on the `vite build` of `6fc217b`,
served in WSL. Fresh profile, full check, then practice until a wrong answer with a "same rule" card, then a 30-statement mock
with 8 answers changed before hand-in. Each screen at 1280x800, 1024x640 and 390x844, in EN and IT. Geometry (card, Next, verdict,
focus, live region) is logged per shot in `notes-en.txt` and `notes-it.txt` next to the images.
Checked against `docs/UI-SPEC.md`, `docs/stories/v0.6.md` (E2, E6, E7, W3, W5) and DECISIONS up to D-58.

## Verdict

**No-go for the v0.6.0 tag.** There is one blocker: the v0.6 screens of Track W do not exist yet, so UX and HCI cannot pass
them. The Track E screens that do ship have no blocker. They have 4 major issues.

## Scope seen

New or changed screens on main, all seen by eye:

| Screen | Story | Shots |
|---|---|---|
| Practice, wrong answer, "True, on the same rule" / "Vera, sulla stessa regola" card | E7, D-56 | `{en,it}-{1280x800,1024x640,390x844}-01` (as the D-45 scroll lands), `-02` (card scrolled into view), `-03` (full page); `it-1024x640-04` (card with a figure) |
| Debrief, "Changed answers" / "Risposte cambiate" line | E2, D-55 | `{en,it}-{1280x800,1024x640,390x844}-05` (top), `-06` (full page) |

Not seen, and why:

- **Update notice on Today, About "Check for updates" and "Update", Help numbered install steps.** They are not on main (W3, W5, S0 not merged; `src/platform/` does not exist). See B1.
- **Error review rule card, "Practise the rules you missed" on the Debrief and on the practice end card** (E6). They are behind `TUNE.errSiblings`, which is off (D-58), so no learner sees them in v0.6. I read the code only (`Session.tsx` `RuleCard`, `Session.module.css` `.rule`). They need a capture before the flag is ever turned on.
- Larger text sizes, dark theme, 200% zoom and a screen reader on the new card. Not captured this round.

## In line with the spec

- The card is a reading, not a question: there are no buttons and no Tab stop in it (except the figure's enlarge button). The Tab order after a wrong answer stays Pause, word, Why, report link, Next, in both languages and all three sizes. Focus stays on Next, and the live region says only the verdict line.
- The statement is Italian (`p lang="it"`), VERO is in ink (`--ink`), and the help rule on the left is blue. EN users get the meaning under it; IT users do not. This is as E7 and D-56 ask.
- The card stays inside the verdict panel at every size. Nothing overflows sideways at 390px.
- In IT at 1280x800 and 1024x640, short statements show the whole card with no scroll (`it-1024x640-01`).
- Debrief: the line shows only when there were changes. It sits under the verdict, and "Practise these 14" / "Esercitati su queste 14" stays in view at 1024x640 (button bottom about 328 of 640) and at 390x844.
- There is still one filled button on each screen.

## Blockers

### B1. The v0.6 Windows screens are missing, so the v0.6 UX review cannot pass

- **Where**:
  - `src/app/api.ts:1589`: `INSTALLER_URL` still points at `/releases/latest`, a Release page, not the installer (D-54).
  - `src/ui/screens/Help.tsx:112`: there are no numbered steps (D-28, D-54, W5).
  - `src/platform/updater.ts` and `UpdateNotice.tsx` do not exist (S0, W3).
  - About has no "Check for updates" (D-54).
  - `src/i18n/en.json` and `it.json` have no updater strings, apart from the Privacy line (`settings.about.privacyUpdate`, line 297).
- **What**: US-15 and US-21 have no screen yet. These are the only v0.6 screens most Windows learners will meet: the notice, the update flow and its failure line ("The update did not finish"), and the install steps.
- **Why it blocks**: D-53 makes UX and the SME confirm the S0 wording. D-54 freezes the notice's place in the D-29 slot, its "Not now" behaviour and the Help steps from 0.6.0. A learner on 0.6.0 sees whatever wording ships, and an update cannot take that wording back on a machine whose updater has failed. W's own notes say a tag before W3 merges fails `windows-smoke` on purpose. This blocker is the UX side of the same gap.
- **Done when**: S0, W3 and W5 are merged. Then a round-2 capture covers these screens, at 1280x800, 1024x640 and 390x844 in IT and EN:
  - Today with the notice at D-29 priority, with the goal card present and absent, and on day 1 (where it must not show);
  - "Not now";
  - About: checking, "latest version", "Could not check", "A new version is ready", installing, "The update did not finish";
  - Help with the numbered steps and the SmartScreen picture.

## Major issues

### M1. At 1024x640 in EN the card lands behind the pinned Next

- **Where**: `src/ui/screens/Session.tsx:439` (card under `WhyLine`). Shot: `en-1024x640-01`. In `notes-en.txt` the card is at 504–675 and the pinned Next is at 584–628 (viewport 640). At 390x844 the card ends at 738, under the "Tap a word" line, which the Next band cuts.
- **What**: the D-45 scroll stops when the Why ends above the fade. It does not take the new card into account. In EN, the Why, the English meaning and the "written for this app" line fill the panel. The learner then sees the card's heading and half a line, faded, and the next control is "Next".
- **Why**:
  - E7 acceptance 3 asks that "the card is reached by the D-45 scroll". It is not reached at 1024x640 in EN.
  - `tests/e2e/fit.spec.ts:99` checks only that the card is inside the panel and that VERO is in ink. It does not check that the card is in view, so the acceptance is untested.
  - A learner who presses Next at once never reads the card. The card is the whole point of ruling #6.
- **Proposal**:
  - Extend the D-45 scroll so the card's last line ends above the fade, when that still keeps the verdict line on screen. If it cannot fit, keep the current stop and leave the card's top 2 lines clear of the fade, so the learner sees there is more.
  - Add a `fit.spec.ts` assertion in EN at 1024x640, Normal text: the card's bottom is at or above the fade top, or the verdict line and the card heading are both in view.

### M2. "True, on the same rule" promises more than the selection gives

- **Where**: `src/i18n/en.json:66`, `src/i18n/it.json:66`; the selection is in `src/app/api.ts:1025-1037` (`sameRuleFor`, a random VERO item of the same subtopic).
- **What**: the sibling is any true statement of the subtopic, not one on the rule that was missed. Seen in `en-1024x640-01`:
  - missed: "Le macchine operatrici possono circolare ad una velocità superiore a 50 km/h" (a speed limit);
  - card: "Le macchine agricole operatrici possono essere dotate di speciali attrezzature…" (fitted equipment).

  Other pairs fit well, for example level crossing → St Andrew's cross (`en-390x844-01`), and rear panels over 3.5 t (`it-1024x640-04`).
- **Why**: the heading tells the learner that this sentence explains their mistake. When it does not, a careful learner looks for a link that is not there. That costs trust in the Why next to it (HCI: the heading's claim must match what the card shows). The wording is the SME's to confirm (D-56, E7 acceptance 4).
- **Proposal**: either
  - (a) change the heading to "True, on the same topic" / "Vera, sullo stesso argomento", which is what the code does; or
  - (b) keep "rule" and have the SME tag rule groups inside a subtopic, so the card is drawn from the group. That is ruling #8 (rule names), which is out of v0.6.

  UX recommends (a) for v0.6.0 and (b) with #8. SME to rule. This is a string change only; no data changes.

### M3. The same card comes back for the next miss in the same block

- **Where**: `src/app/api.ts:1034-1036`. When no unseen VERO item is left, `from = pool`, which includes the readings shown today.
- **What**: in one EN block, statement 5 (passengers on agricultural machines, `en-1280x800-01`) and statement 6 (speed of working machines, `en-1024x640-01`) both showed the same card, "Le macchine agricole operatrici possono essere dotate di speciali attrezzature…".
- **Why**: when the same "true" sentence comes back for a different mistake, two minutes after the first, it reads as filler and teaches the learner to skip the card. D-56 says "unseen first". The fallback should not pick a sentence already shown today.
- **Proposal**: in the fallback, drop the qids shown today (`shownToday()` is already there, line 1007). Show no card rather than a repeat. Unit test: two misses in one subtopic with one VERO sibling give one card and then null.

### M4. The Debrief "Changed answers" line is hard to read, and the learner cannot act on it

- **Where**: `src/ui/screens/Debrief.tsx:207`; `src/i18n/en.json:158-159`, `src/i18n/it.json:158-159`. Shots `*-05`.
- **What**:
  - "Changed answers: 8, 4 from right to wrong." / "Risposte cambiate: 8, 2 da giusta a sbagliata." reads as a list, "8, 4". A learner with low reading confidence (P1, P3) has to work out that the second number is part of the first.
  - With no right-to-wrong change it reads "Changed answers: 3, 0 from right to wrong.", which is noise.
  - The review list below does not mark which statements were changed, so the learner cannot find them.
- **Why**: UI-SPEC section 7 asks for no codes or jargon, and for plain sentences in place of figures. Each Debrief line should help with the one next step. This line also pushes the primary button down by one line on every Debrief with changes.
- **Proposal**:
  - Copy for the SME to confirm (D-55, E2):
    - `m > 0`: "You changed 8 answers. 4 of the changes made a right answer wrong." / "Hai cambiato 8 risposte. 4 volte una risposta giusta è diventata sbagliata."
    - `m = 0`: "You changed 3 answers. None of the changes made a right answer wrong." / "Hai cambiato 3 risposte. Nessuna risposta giusta è diventata sbagliata."
    - For `m = 1` the IT string needs "1 volta"; the key must take a plural on `m`, not only on `count`.
  - Later (v0.9, not blocking): mark changed rows in the review list ("You changed this answer").

  The SME decides whether a hint such as "Your first answer was often right" belongs here (pedagogy).

## Minor

1. **"Tap a word in the statement…" is now ambiguous.** `Session.tsx:440` puts the hint under the card, so the nearest statement is the card's, and its words cannot be tapped. Proposal: move the hint above the card, or say "Tap a word in the question above…" / "Tocca una parola della domanda in alto…".
2. **A true statement inside the red "wrong" panel.** The card reads as part of the error. VERO in ink and the blue rule help. Proposal: a hairline above the card, or the card outside the tinted panel. Check with the learners in the v0.9 usability round.
3. **The "written for this app" line now sits between the help and the card** in EN (`en-1280x800-01`). The card's English meaning is also written for this app, but it comes after the disclaimer. Proposal: put `why.fixed` last in the panel, after the card.
4. **A figure in the card is an 88px thumbnail** (`it-1024x640-04`, rear panel stripes). It is readable for this figure, but intersection figures would not be. Tap to enlarge works. Same as w4-r3 minor 9.
5. **At 1024x640 in EN, the M1 scroll would hide the missed statement.** When the learner scrolls to read the card, the statement they got wrong moves above the bar (`en-1024x640-02`). This is acceptable, but take it into account when fixing M1.
6. **UI-SPEC 5.6 and 5.8 do not describe the card or the changed line.** This is a UX doc task. It goes in the PO's v0.6 docs PR with the other UI-SPEC updates (D-43 to D-52 still owed).
7. **E6 screens** (rule card in blue, "The rule" label, end-card pair of buttons) were not captured, because the flag is off. Before `errSiblings` is ever turned on, capture them at all sizes and text sizes. Also check that the end card's outlined "Back to today" next to the filled "Practise the rules you missed" keeps one filled button (it does in code, `Session.tsx` end card).

## Backward compatibility and template impact

- M1 and minors 1 to 3 are layout and CSS only. M2 and M4 are string changes; M4 adds one plural key per language and needs `check-i18n` to pass. M3 is a selection change in `api.ts`. It writes nothing new, `sameRuleShown` keeps its shape, and replay is unchanged.
- No data, storage, backup or gate change is asked. No `LIMITS` value is touched.
- No client template applies to this repo.
