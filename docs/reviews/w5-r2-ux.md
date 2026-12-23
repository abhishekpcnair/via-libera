# w5-r2 UX and HCI review (v0.6, round 2)

Reviewer: UX designer, with the HCI checks. Commit reviewed: `f5a4c68` (main, D-59 fixes; `4111f5f` adds only the SME
review). Checked against `docs/UI-SPEC.md` (5.5 notice slot, 5.12 Help and About, the D-59 additions), `docs/stories/v0.6.md`
(E2, E7, W3, W5), D-54, D-56 and D-59, and round 1 (`w5-r1-ux.md`).

Capture (local, not committed), on `VITE_APP_VERSION=0.6.0 npx vite build`, served in WSL, Chromium 1140:

- `test-results/w5-r2-ux/`: `tests/e2e/windows-app.spec.ts` with `VL_CAPTURE`, 72 images, 6 of 6 passed. Today (day one,
  notice, goal card, after "Not now"), About (idle, checking, latest, could not check, ready, installing, failed), Help
  in the app and Help on the web.
- `test-results/w5-r2-extra/`: my own spec over the same stand-in bridge, for what the spec does not shoot. Today with
  the notice installing and failed, the app Help scrolled to "Updates", the whole web install card, Larger text plus
  Dark on Today and About, and a keyboard log of where focus goes (`log.txt`, `log-about.txt`). The Larger/Dark run
  used a build without a version, because another job rebuilt `dist/` at 17:18; layout is unaffected.
- `test-results/w5-r2-e/`: the round 1 capture of the Track E screens again (same-rule card, Debrief "Changed answers"),
  35 files, with geometry in `notes-*.txt`.

Each screen at 1280x800, 1024x640 and 390x844, in EN and IT. I looked at every screen family at each size.

## Verdict

**Go from UX for `v0.6.0-rc.1`.** Round 1 B1 is closed: the update notice, the About updates card, all of its lines
and the Help steps exist. They are placed as D-54 and UI-SPEC 5.5 ask, and their strings read well in both languages.
UX has no blocker this round.

There are 2 new majors (N1 focus, N2 step numbers) and the 4 round 1 majors (M1 to M4), which are still open and
unchanged. All 6 are needed before `v0.6.0`, not before the rc. M1 to M3 also go away if the PO takes the SME's way
out 2 (same-rule card behind a flag, off).

The SME holds the rc on the same-rule card (`w5-r2-sme.md` B1, B2). That is the SME's veto, not mine. UX agrees with it:
round 1 M2 and M3 are the UX side of the same two faults.

## Round 1 blocker B1: closed

| Asked in round 1 | Seen | Result |
|---|---|---|
| Today: notice at D-29 priority, under the route | `*-today-update` | One notice, under the route, plain card. "Update" is outlined and "Not now" is text, so "Start" is still the only filled button. All of it is in view at 1280x800 and 390x844. At 1024x640 the card's bottom edge is at the fold (as for the backup card) |
| Goal card present | `*-today-goal` | Goal card only, no update notice |
| Day one | `en-*-today-day1` | No notice |
| "Not now" | `it-*-today-notnow` | The slot is empty and the page does not jump. Gone after a reload and for 7 days (spec) |
| About: every line | `*-about-*` | "Updates" is the first card. The button is in view at 1024x640, also at Larger text (button bottom 344 of 640). There is one line per state, never an error card, and dark theme is fine |
| Installing and failed on Today | `it-*-today-installing`, `en-*-today-failed` (extra) | Both buttons are disabled while it installs. After a failure the line shows and "Update" works again |
| Help, numbered steps and the SmartScreen picture | `*-help-web-steps`, `*-help-web-card` (extra) | The headings are numbered "1." and "2.", the button is the installer link, both pictures are there, and the Updates line is last. The three steps carry no numbers, see N2 |
| Help in the app | `*-help-app-updates` (extra) | An "Updates" card and no "Get the Windows app" card |

Strings: UX confirms the S0, W3 and W5 strings in D-59. The SME confirmed them too (`w5-r2-sme.md`), and I agree
with SME m1 (Italian «» quotes) and m2 ("Settings, then About").

## Major issues (new)

### N1. Keyboard focus is lost in the update controls

- **Where**:
  - `src/platform/UpdatePanel.tsx:44`: "Check for updates" takes `disabled` while checking.
  - `src/platform/UpdatePanel.tsx:39-46`: when a version is found, the button is swapped for a new "Update" element.
  - `src/platform/UpdateNotice.tsx:51-56`: both notice buttons take `disabled` while installing. "Not now" unmounts the notice.
- **What** (seen in `test-results/w5-r2-extra/log-about.txt` and `log.txt`, keyboard only):
  - About: Tab to "Check for updates" and press Enter. In all four outcomes (checking, latest, could not check, ready),
    `document.activeElement` becomes `BODY`.
  - In the "ready" case the next Tab lands on "Source code on GitHub", past the new "Update" button. The learner has to
    Shift+Tab back to find the one action the line just offered.
  - Today: Enter on "Update" (install then fails) and Enter on "Not now" both leave focus on `BODY`.
- **Why**:
  - The update flow is meant to work for every Windows learner (US-15, W3). Keyboard and screen reader users lose
    their place at its main step.
  - UI-SPEC 11 makes focus "always visible" and moves it to the next action after an answer. Here the next action has
    no focus at all (WCAG 2.4.3, focus order).
  - The status line is announced, but the learner cannot act on it from where they are.
- **Proposal**:
  - About: keep one button element across states and change only its label and handler. Use `aria-disabled="true"`
    (not `disabled`) while checking, and ignore clicks in that state. Focus then stays on the button, which reads
    "Update" once a version is found.
  - Today: the same approach while installing. After "Not now", move focus to the Today heading (`tabindex="-1"`), as
    D-51 does for "Your goal".
  - Test, in `windows-app.spec.ts`: after Enter on "Check for updates" with `check: 'ready'`, the focused element is
    the "Update" button. After "Not now", focus is on the Today heading.
- The About card is not part of what D-54 freezes, so a patch can fix it. It is still needed before `v0.6.0`: that
  is the first build most learners install.

### N2. The three install steps are an `<ol>` without numbers

- **Where**: `src/ui/screens/Help.module.css:97-101`. `.step { display: flex }` on each `<li>` drops its list marker,
  so `.steps { list-style: decimal }` (line 94) and `.step::marker` (line 103) have no effect. Computed style:
  `flex/decimal` for all three items, at every size and in both languages (`markers-*.txt`). Shots:
  `en-1024x640-help-web-steps`, `*-help-web-card`.
- **What**: the learner sees "1. Use it like an app", "2. Or download the installer", then three unnumbered,
  indented paragraphs with two drawings.
- **Why**:
  - UI-SPEC 5.12 (D-59): "The three steps under it are a numbered list." W5 and D-28 ask for numbered steps.
  - A numbered sequence is what tells a low-confidence learner (P1, P3) the order to follow: first "Keep anyway",
    then "Run anyway".
  - `windows-app.spec.ts:297` counts `ol > li` but cannot see that there are no numbers, so the check passes.
- **Proposal**:
  - Give `.step` `display: list-item` and put the paragraph and the picture in an inner `div` that has the flex
    column.
  - Add to the spec: `getComputedStyle(li).display === 'list-item'` for the three steps.
  - This is web only, so it can ship with any Pages build. It is needed before `v0.6.0`, the first release that
    links to the installer.

## Major issues carried from round 1 (open, code unchanged)

Track E code is unchanged since `6fc217b` (`Session.tsx`, `Debrief.tsx`, `SameRule`, `sameRuleFor`, the
`sameRule.title` and `mock.changed` strings). The round 1 findings hold, and the new capture shows them again.

- **M1. At 1024x640 in EN the card lands behind the pinned Next.** `src/ui/screens/Session.tsx:439`. In
  `w5-r2-e/notes-en.txt` the card is at 479–650 and Next at 584–628, the same as round 1. In
  `en-1024x640-01-practice-wrong` only the heading and the first line of the card show above the fade. This is E7
  acceptance 3, which is still untested (`fit.spec.ts`). The round 1 proposal stands.
- **M2. "True, on the same rule" promises more than the selection gives.** `src/i18n/en.json:66`, `it.json:66`,
  `src/app/api.ts:1032-1045`. New example in `en-1024x640-01`: missed "throwing objects from the window onto the
  verge", card "muddy road, administrative sanction". The SME now holds this as `w5-r2-sme.md` B1, and the SME's fix
  (shared words, else no card) takes priority. If that fix cannot land, the round 1 heading change ("True, on the same
  topic") is the minimum UX would accept for `v0.6.0`, and only if the SME agrees.
- **M3. The same card comes back for the next miss.** `src/app/api.ts:1043` (`from = unseen.length ? unseen : pool`).
  The SME's B2 fix (leave out open mistakes and readings shown recently, else null) also closes M3.
- **M4. "Changed answers: 8, 5 from right to wrong." is hard to read.** `src/ui/screens/Debrief.tsx:207`,
  `src/i18n/en.json:158-159`, `it.json:158-159`. Seen in `it-1280x800-05-debrief`: "Risposte cambiate: 8, 5 da giusta
  a sbagliata." The round 1 copy proposal, with a plural on `m`, is still with the SME. It is a string change only.

Round 1 minors 1 to 7 are also unchanged. Minor 6 (UI-SPEC 5.6 and 5.8 lack the card and the changed line) is still
owed. D-59 updated 5.5 and 5.12 only.

## Minor (new)

1. **The failure line on Today is in the smallest type.** `src/platform/UpdateNotice.tsx:58` uses `.meta`
   (`--fs-meta`, `--ink-2`). "Your progress is safe" is the sentence a worried learner needs, and About shows it at
   body size (`.line`). Use `.line` on Today as well.
2. **There is an empty status line under the notice buttons.** `UpdateNotice.tsx:58` always renders the
   `role="status"` paragraph, which is right for the live region. But the card's gap adds about 12px of blank space
   under the buttons (`*-today-update`). The backup card has none. Collapse the gap when the line is empty, but keep
   the element in the DOM.
3. **The Updates card in the app Help sits below the fold at every size.** It is the sixth card (`Help.tsx:213`), and
   its line says "About, then …" with no link. The "About Via Libera" link is at the top of the page. Make "About" in
   the line a link, or move the card up in the app.
4. **There are two version lines in About when an update is found**: "Version 0.6.0" and then "Version 0.6.1 is
   ready." (`en-1024x640-about-ready`). They scan fine at all sizes. Optional: "You have version 0.6.0." The SME
   rules on the wording.
5. **The capture spec misses states.** `windows-app.spec.ts` does not shoot Today installing or failed, the app
   Help's Updates card (its shot is the top of the page), Larger text or Dark. The `w5-r2-extra` spec covers them.
   Fold those shots into the spec for the rc round.

## Not seen

- A real WebView2 window, real SmartScreen and download prompts, and the relaunch after an install. These are for
  the `v0.6.0-rc.1` Windows run (W2, W4a). The Tester should screenshot the SmartScreen title against Help step 2
  (SME M1).
- A screen reader on the new controls. I checked roles and live regions in the DOM only.
- 200% zoom on About and the notice. At Larger text nothing overflows at 390px.

## Before `v0.6.0` (UX)

- [ ] N1: focus stays on the update button, and moves to the Today heading after "Not now", with the spec assertion.
- [ ] N2: the three steps show numbers, with the spec assertion.
- [ ] M1 to M4 fixed, or M1 to M3 removed by the SME's way out 2 (card behind a flag, off).

## Backward compatibility and template impact

- N1 is a component change (focus and `aria-disabled`). N2 and minors 1 and 2 are CSS only. Minor 3 is markup or
  order only. Nothing changes storage, the kv keys (`updateFound`, `updateNotNow`, `updateCheckedOn`), the updater
  endpoint, the CSP, the identifier, the origin, gates or `LIMITS`.
- D-54 freezes the notice's place, its "Not now" behaviour and the Help steps. None of these fixes moves the notice
  or changes "Not now". N2 makes the Help steps match their spec.
- No client template applies to this repo.
