# w5-r3 UX and HCI review (v0.6, round 3)

Reviewer: UX designer, with the HCI checks. Commit reviewed: `dde0ce2` (main, D-60 fixes). Checked against
`docs/UI-SPEC.md` (5.5 notice slot, 5.6 the same-rule card as amended by D-60, 5.12 Help and About), `docs/stories/v0.6.md`
(E2, E7, W3, W5), D-54, D-56, D-59 and D-60, and rounds 1 and 2 (`w5-r1-ux.md`, `w5-r2-ux.md`).

Capture (local, not committed). Built in a separate worktree at `dde0ce2` with `VITE_APP_VERSION=0.6.0 npx vite build`,
served in WSL on its own port, so no other job could rebuild `dist/` during the run. Chromium 1140, `PW_LOCAL=1`.

- `test-results/w5-r3/win/`: `tests/e2e/windows-app.spec.ts` with `VL_CAPTURE`, 72 images, 8 of 8 passed (now with the
  2 D-60 tests). Today (day one, notice, goal card, after "Not now"), About (idle, checking, latest, could not check,
  ready, installing, failed), Help in the app and Help on the web.
- `test-results/w5-r3/extra/`: the round 2 extra spec, all 4 tests on. Today installing and failed, the app Help at
  "Updates", the whole web install card, Larger text plus Dark, the list markers, and a keyboard log of where focus
  goes (`log.txt`, `log-about.txt`).
- `test-results/w5-r3/e/`: the Track E screens (same-rule card after a wrong practice answer, Debrief "Changed
  answers"), 34 files, with geometry and tab order in `notes-*.txt`.
- `test-results/w5-r3/stat/pairs.txt`: every FALSO statement of the bank run through `pickSameRule` with no history,
  with the number of shared content words behind each card and 38 sampled one-word pairs.

Each screen at 1280x800, 1024x640 and 390x844, in EN and IT. I looked at every screen family at each size.

## Verdict

**Go from UX for `v0.6.0-rc.1`.** There is no UX blocker this round. D-60 changed three things a learner sees: the
same-rule card's selection, two Italian Help strings and the "Update" retry. All three read well at every size and in
both languages. Nothing on the update screens moved or regressed.

Six majors remain open, all needed before `v0.6.0` and not before the rc:

- N1 and N2 from round 2. The code is unchanged, and D-60's report lists them under "Not done here".
- M1 and M4 from round 1. The code is also unchanged.
- M2 and M3 from round 1, now narrower. M3 is closed. M2 is mostly closed, but about 2% of cards still pair unrelated
  rules (R1 below). Whether that is acceptable is the SME's call.

## What D-60 changed, as seen

| Change | Seen | Result |
|---|---|---|
| Card only on the same rule (sme B1) | `e/*-02-practice-samerule`, `stat/pairs.txt` | The round 2 example is fixed. "Throwing objects onto the verge" now gets "Throwing lit cigarette butts from the window" (`en-1280x800`) or "cigarette ends near woods" (`en-1024x640`). The corsia statements get corsia cards (`it-1024x640`, `it-390x844`). The card with a figure shows the same rear-panel figure (`en-1024x640-04`) |
| No open mistakes or recent readings, no fallback (sme B2) | `src/model/sameRule.ts:85-102`, `tests/model/sameRule.test.ts:112-132`, `tests/ui/sameRule.test.ts` | A card shown in the last 14 days is never picked again, and nothing falls back in, so round 1 M3 (the same card coming back for the next miss) cannot recur. The six cards in this capture were all different. **M3 closed** |
| When nothing qualifies, no card | UI-SPEC 5.6 | The panel ends as it does without the card. There is no gap and no placeholder. Cards still appear for 3,320 of 3,485 misses, so the card stays common |
| IT Help step 2 «Windows ha protetto il PC», «Cerca aggiornamenti» | `extra/it-*-help-web-card`, `win/it-*-help-app` | Both read correctly and wrap cleanly at 390px. The quotes now match the rest of the Italian copy |
| "Update" after a failure asks GitHub again | `win/*-about-failed`; `src/platform/updater.ts:118-131` | The same button and line as round 2. A retry while offline ends on "The update did not finish …" again, which is right. A retry that finds nothing ends on "You have the latest version." in About. On Today the notice then closes with no line (minor 6) |
| An older stored version is not offered | `windows-app.spec.ts:319` | No screen changes. No stale "Version X is ready." appears |

## Major issues

### R1 (was M2). About 1 card in 50 still shows a different rule under "True, on the same rule"

- **Where**:
  - `src/model/sameRule.ts:15-26`: `SAME_RULE_STOP`.
  - `src/model/sameRule.ts:62-66`: one shared content stem is enough to qualify.
  - `src/i18n/en.json:66`, `src/i18n/it.json:66`: the heading.
- **What** (`stat/pairs.txt`, the whole bank, no history):
  - 3,320 cards. 1,980 share the figure. Of the 1,340 without a figure, 368 rest on a single shared stem.
  - I sampled 38 of the 368. About 7 are clearly a different rule, and a few more are weak. For example:
    - "a motorcycle may weave between stopped cars" gets "check the mirror for a cyclist or motorcyclist". The shared
      stem is `motoc`. I saw this one in the live run too (`e/en-390x844-02-practice-samerule`).
    - "horns are banned on all roads" gets "it is forbidden to throw objects from moving vehicles". The shared stem is
      `vieta`. This is the round 1 horn example again, in another subtopic.
    - "a towed car needs fourth gear" gets "with a trailer, mind the kerb when turning right" (`marci`).
    - "a liqueur improves attention" gets "assess other road users attentively" (`atten`).
    - "keep main beams on in town by day" gets "keep right when turning right" (`tener`).
    - "operating machines need an A licence" gets "operating machines can be snowploughs" (`opera`).
  - That is about a fifth of the one-stem cards, so roughly 70 to 80 of 3,320, or about 2%.
- **Why**:
  - The heading tells the learner that this sentence carries the rule they just missed. When it does not, the card
    teaches a different rule at the moment the learner is most attentive. A careful learner (P3) reads it as a
    contradiction or a riddle.
  - Most of the faulty stems are legal verbs or generic nouns that cross rules: vietato, consentito, obbligatorio,
    circolare, tenere, marcia, attenzione.
- **Proposal** (the SME rules, under the content veto):
  - Either add the cross-rule stems to `SAME_RULE_STOP` (`vieta`, `conse`, `obbli`, `circo`, `tener`, `marci`,
    `atten`, `opera`, `motoc`), with the six pairs above as negative cases in `tests/model/sameRule.test.ts`,
  - or ask for 2 shared stems when there is no shared figure. That drops the 368 one-stem cards and leaves about
    2,950 cards; the `> 3000` assertion at `tests/model/sameRule.test.ts:103` would move with it.
  - Re-run the SME's pairing check on the result. If neither lands for `v0.6.0`, round 1's fallback still stands:
    "True, on the same topic" / "Vera, sullo stesso argomento", if the SME agrees.

### N1 (round 2, open). Keyboard focus is lost in the update controls

- **Where**:
  - `src/platform/UpdatePanel.tsx:39-46`: "Check for updates" is swapped for a new "Update" element.
  - `src/platform/UpdatePanel.tsx:44`: `disabled` while checking.
  - `src/platform/UpdateNotice.tsx:51-56`: `disabled` on both buttons while installing; "Not now" unmounts the card.
- **What** (`extra/log-about.txt`, `extra/log.txt`, the same as round 2):
  - In all four About outcomes, `document.activeElement` is `BODY` after Enter on "Check for updates".
  - In the "ready" case the next Tab goes to "Source code on GitHub", past the new "Update".
  - On Today, after "Update" (installing or failed) and after "Not now", focus is on `BODY`.
- **Why**: keyboard and screen reader users lose their place at the main step of the update (WCAG 2.4.3, UI-SPEC 11).
- **Proposal**: the round 2 proposal stands. Keep one button element and use `aria-disabled`. After "Not now", move
  focus to the Today heading. Add both assertions to `windows-app.spec.ts`.

### N2 (round 2, open). The three install steps show no numbers

- **Where**: `src/ui/screens/Help.module.css:97-101`. `.step { display: flex }` removes the `<li>` marker.
- **What**: `extra/markers-*.txt` reads `flex/decimal` for all three steps, at every size and in both languages. In
  `extra/*-help-web-card` the steps are three unnumbered, indented paragraphs.
- **Why**: UI-SPEC 5.12 (D-59) and W5 ask for a numbered list. The order of "Keep anyway" and then "Run anyway" is the
  point of the steps for P1 and P3.
- **Proposal**: the round 2 proposal stands. Use `display: list-item` on `.step` with an inner flex `div`, and assert
  the computed `display` in the spec.

### M1 (round 1, open). At 1024x640 in EN the card lands behind the pinned Next

- **Where**: `src/ui/screens/Session.tsx:439`.
- **What**: `e/notes-en.txt`. The card is at 479–624 and Next at 584–628. The card with a figure starts at 576, which
  is entirely under Next and the fade. In `e/en-1024x640-01-practice-wrong` only the heading and two lines show. In IT
  at the same size the card fits (395–510), because the Italian panel has no English meaning block.
- **Why**: E7 acceptance 3 (the card is readable without hunting) is still untested in `fit.spec.ts`.
- **Proposal**: as in round 1.

### M4 (round 1, open). "Changed answers: 8, 2 from right to wrong." is hard to read

- **Where**: `src/ui/screens/Debrief.tsx:207`, `src/i18n/en.json:158-159`, `src/i18n/it.json:158-159`.
- **What**: seen again in `e/*-05-debrief` ("Risposte cambiate: 8, 4 da giusta a sbagliata.").
- **Proposal**: the round 1 copy, with a plural on `m`, is still with the SME. It is a string change only.

## Minor

Round 1 minors 1 to 7 and round 2 minors 1 to 5 are unchanged. Round 1 minor 6 (UI-SPEC 5.6 and 5.8) is half done:
D-60 added the card to 5.6, and the "Changed answers" line is still missing from 5.8. New this round:

6. **On Today, a retry that finds no update closes the notice silently.** `src/platform/updater.ts:127-130` sets
   `none`, and the notice unmounts, taking its status line with it. Focus goes to `BODY` (as in N1), and nothing says
   the app is up to date. This is rare: it needs a release pulled between the failure and the retry. Fold it into
   N1: move focus to the Today heading, and announce "You have the latest version." through the page's live region.
7. **Some same-rule cards share only the subtopic's head noun.** For example, `it-390x844`: "La corsia è una strada a
   scorrimento veloce" gets "su una corsia … una velocità minima obbligatoria". Both are about the corsia but test
   different points (what it is, and what can be imposed on it). This is acceptable for "same rule" if the SME
   agrees. It is listed so the SME's pairing check covers this kind as well.

## Not seen

- A real WebView2 window, real SmartScreen and the relaunch after an install. These are for the `v0.6.0-rc.1` Windows
  run (W2, W4a). The Tester should screenshot the SmartScreen title against the new Italian step 2 («Windows ha
  protetto il PC»).
- A screen reader on the new controls. I checked roles and live regions in the DOM only.
- An Italian same-rule card with a figure. None came up in 60 tries; the English one was seen.

## Before `v0.6.0` (UX)

- [ ] R1: the cross-rule stems are out, or 2 stems are needed, and the SME's pairing check is re-run. Or the heading
      changes, with the SME's agreement.
- [ ] N1: focus stays on the update button and moves to the Today heading after "Not now" (and after minor 6), with
      the spec assertions.
- [ ] N2: the three steps show numbers, with the spec assertion.
- [ ] M1: the card is readable at 1024x640 in EN, with a `fit.spec.ts` row.
- [ ] M4: the "Changed answers" copy, after the SME rules.

## Backward compatibility and template impact

- R1 changes only which sibling is picked (a stop list or a threshold in `src/model/sameRule.ts`). It changes no
  stored data: `sameRuleShown` keeps its shape and its 14-day pruning. N1 and minor 6 are component changes. N2 is
  CSS only. M1 is layout. M4 is strings.
- Nothing here touches the updater endpoint, the kv keys (`updateFound`, `updateNotNow`, `updateCheckedOn`), the CSP,
  the identifier, the origin, gates or `LIMITS`. D-54 freezes the notice's place, "Not now" and the Help steps, and
  none of these fixes moves them.
- No client template applies to this repo.
